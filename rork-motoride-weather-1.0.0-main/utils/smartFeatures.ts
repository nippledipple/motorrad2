import { WeatherSlice, EnhancedWeatherSlice } from '@/services/weatherService';
import { DaySummary } from '@/utils/dayForecast';

export interface ClothingRecommendation {
  category: 'winter' | 'mid' | 'summer';
  items: string[];
  note?: string;
}

export interface BestRideTime {
  time: string;
  score: number;
  reason: string;
  conditions: string;
}

export function getClothingRecommendation(
  currentWeather?: WeatherSlice | EnhancedWeatherSlice | null,
  todayForecast?: DaySummary
): ClothingRecommendation {
  if (!currentWeather || !todayForecast) {
    return {
      category: 'mid',
      items: ['Motorradjacke', 'Handschuhe'],
      note: 'Wetterdaten nicht verfügbar'
    };
  }

  // Remove unused temp variable
  const tempMin = todayForecast.tempMin;
  const tempMax = todayForecast.tempMax;
  const hasRain = todayForecast.precipHours > 2;
  const isWindy = currentWeather.wind10m > 8;

  if (tempMax < 5) {
    return {
      category: 'winter',
      items: [
        'Thermo-Unterwäsche',
        'Winterjacke mit Futter',
        'Thermo-Handschuhe',
        'Winterstiefel',
        'Nierengurt'
      ],
      note: hasRain ? 'Zusätzlich: Regenkombi empfohlen' : undefined
    };
  }

  if (tempMin < 5 || tempMax < 15) {
    return {
      category: 'mid',
      items: [
        'Jacke mit Futter',
        'Warme Handschuhe',
        'Lange Hose',
        isWindy ? 'Windschutz-Unterjacke' : 'Fleece-Unterjacke'
      ],
      note: hasRain ? 'Bei Regen: Regenkombi nicht vergessen' : undefined
    };
  }

  if (tempMin >= 15 && tempMax >= 20) {
    return {
      category: 'summer',
      items: [
        'Sommerjacke (belüftet)',
        'Leichte Handschuhe',
        'Kurze oder lange Hose',
        'Belüftete Stiefel'
      ],
      note: hasRain ? 'Regenkombi für Schauer mitnehmen' : 'Sonnenschutz nicht vergessen'
    };
  }

  // Default mid-season
  return {
    category: 'mid',
    items: [
      'Motorradjacke',
      'Handschuhe',
      'Motorradhose',
      'Stiefel'
    ],
    note: hasRain ? 'Regenkombi empfohlen' : undefined
  };
}

export function getBestRideTime(weatherSeries: WeatherSlice[]): BestRideTime | null {
  const now = new Date();
  const next24h = weatherSeries.filter(slice => {
    const sliceTime = new Date(slice.ts);
    const timeDiff = sliceTime.getTime() - now.getTime();
    return timeDiff > 0 && timeDiff <= 24 * 60 * 60 * 1000;
  });

  if (next24h.length === 0) {
    return null;
  }

  // Score each hour (0-100, higher is better)
  const scoredTimes = next24h.map(slice => {
    let score = 100;
    const sliceTime = new Date(slice.ts);
    
    // Temperature penalties
    if (slice.temp2m < 3) {
      score -= 30; // Very cold
    } else if (slice.temp2m < 7) {
      score -= 15; // Cold
    } else if (slice.temp2m > 35) {
      score -= 20; // Very hot
    }
    
    // Precipitation penalties
    if (slice.precip > 2) {
      score -= 50; // Heavy rain
    } else if (slice.precip > 0.5) {
      score -= 25; // Light rain
    } else if (slice.precip > 0.1) {
      score -= 10; // Drizzle
    }
    
    // Wind penalties
    const gustKmh = slice.gust10m * 3.6;
    if (gustKmh > 60) {
      score -= 40; // Very windy
    } else if (gustKmh > 45) {
      score -= 20; // Windy
    } else if (gustKmh > 30) {
      score -= 10; // Breezy
    }
    
    // Visibility penalties
    if (slice.visibility && slice.visibility < 500) {
      score -= 30; // Poor visibility
    } else if (slice.visibility && slice.visibility < 1000) {
      score -= 15; // Reduced visibility
    }
    
    // Time of day bonuses/penalties
    const hour = sliceTime.getHours();
    if (hour >= 6 && hour <= 8) {
      score += 5; // Morning bonus
    } else if (hour >= 17 && hour <= 19) {
      score += 5; // Evening bonus
    } else if (hour >= 22 || hour <= 5) {
      score -= 15; // Night penalty
    }
    
    // Generate conditions description
    const conditions = [];
    if (slice.precip > 0.1) {
      conditions.push(slice.precip > 1 ? 'Regen' : 'leichter Regen');
    } else {
      conditions.push('trocken');
    }
    
    if (gustKmh > 30) {
      conditions.push(`Wind ${gustKmh.toFixed(0)} km/h`);
    } else {
      conditions.push('schwacher Wind');
    }
    
    conditions.push(`${slice.temp2m.toFixed(0)}°C`);
    
    // Generate reason
    let reason = 'gute Bedingungen';
    if (score < 40) {
      reason = slice.precip > 1 ? 'starker Regen' : 
               gustKmh > 50 ? 'starker Wind' : 
               slice.temp2m < 3 ? 'sehr kalt' : 'ungünstige Bedingungen';
    } else if (score < 70) {
      reason = slice.precip > 0.1 ? 'leichter Regen' :
               gustKmh > 30 ? 'windig' :
               slice.temp2m < 7 ? 'kühl' : 'mäßige Bedingungen';
    }
    
    return {
      time: sliceTime.toLocaleTimeString('de-DE', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      score: Math.max(0, Math.min(100, score)),
      reason,
      conditions: conditions.join(', '),
      timestamp: sliceTime.getTime()
    };
  });

  // Sort by score (best first) and return the best time
  const sorted = scoredTimes.sort((a, b) => b.score - a.score);
  
  if (sorted.length === 0) return null;
  
  // Find the best continuous 2-3 hour window
  let bestWindow = sorted[0];
  let bestWindowScore = sorted[0].score;
  
  // Check for continuous good conditions
  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i];
    const next = sorted[i + 1];
    const timeDiff = Math.abs(next.timestamp - current.timestamp);
    
    // If next hour is within 2 hours and has good score
    if (timeDiff <= 2 * 60 * 60 * 1000 && next.score >= 60) {
      const avgScore = (current.score + next.score) / 2;
      if (avgScore > bestWindowScore) {
        bestWindowScore = avgScore;
        bestWindow = {
          ...current,
          time: `${current.time} - ${next.time}`,
          score: avgScore,
          conditions: `${current.conditions} bis ${next.conditions}`
        };
      }
    }
  }
  
  return bestWindow;
}

export function getParkingReminder(): {
  hasParkedBike: boolean;
  location?: { lat: number; lon: number; address?: string; timestamp: number };
} {
  // This would integrate with AsyncStorage in a real implementation
  // For now, return a mock response
  return {
    hasParkedBike: false
  };
}

export function getFrostWarning(
  tomorrowForecast?: DaySummary,
  currentWeather?: WeatherSlice | EnhancedWeatherSlice | null
): string | null {
  if (!tomorrowForecast || !currentWeather) return null;
  
  if (tomorrowForecast.tempMin < 3 && tomorrowForecast.precipHours > 0) {
    return 'Achtung: morgen früh Frostgefahr!';
  }
  
  if (tomorrowForecast.tempMin < 1) {
    return 'Warnung: morgen Frost möglich!';
  }
  
  return null;
}

export function getQuickEmojiSummary(
  todayForecast?: DaySummary,
  currentWeather?: WeatherSlice | EnhancedWeatherSlice | null,
  routeAdvice?: any[]
): string {
  if (!todayForecast || !currentWeather) {
    return '❓ Daten laden...';
  }
  
  // Weather emoji
  let weatherEmoji = '☀️';
  if (todayForecast.label === 'Regen') weatherEmoji = '🌧️';
  else if (todayForecast.label === 'Schauer') weatherEmoji = '🌦️';
  else if (todayForecast.label === 'Schnee' || todayForecast.label === 'Frost') weatherEmoji = '❄️';
  
  // Wind emoji
  let windEmoji = '';
  const gustKmh = currentWeather.gust10m * 3.6;
  if (gustKmh > 45) windEmoji = ' 💨';
  
  // Wildlife/time emoji
  let timeEmoji = '';
  const hour = new Date().getHours();
  if ((hour >= 19 || hour <= 7)) timeEmoji = ' 🦌';
  
  // Overall recommendation
  let statusEmoji = '✅';
  if (routeAdvice && routeAdvice.length > 0) {
    const hasNotRecommended = routeAdvice.some(advice => advice.label === 'Nicht empfohlen');
    const hasCaution = routeAdvice.some(advice => advice.label === 'Mit Vorsicht');
    
    if (hasNotRecommended) statusEmoji = '❌';
    else if (hasCaution) statusEmoji = '⚠️';
  }
  
  return `${weatherEmoji}${windEmoji}${timeEmoji} ${statusEmoji}`;
}