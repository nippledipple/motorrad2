import { WeatherSlice } from '@/services/weatherService';

export type TireType = "sport" | "touring" | "allweather";
export type Experience = "novice" | "experienced";
export type WindSens = "low" | "medium" | "high";

export type BikeProfile = {
  id: string;
  name: string;
  type: "sportler" | "tourer" | "naked" | "enduro_gs" | "cruiser" | "125";
  tire: TireType;
  experience: Experience;
  hasRainGear: boolean;
  comfortTempMin: number;
  comfortTempMax: number;
  windSensitivity: WindSens;
};

export type Decision = {
  score: number;            // 0..100 (0 gut)
  label: "NO" | "CAUTION" | "YES";
  roadStatus: "wet" | "drying" | "dry";
  reasons: string[];        // max 3
};

// Constants
const YES_MAX = 30;
const CAUTION_MAX = 60;

// Wind sensitivity thresholds (km/h)
const WIND_THRESHOLDS = {
  low: 55,
  medium: 45,
  high: 35
};

export function classifyRoadStatus(last3h: WeatherSlice[], now: WeatherSlice): "wet" | "drying" | "dry" {
  const recentPrecip = last3h.reduce((sum, slice) => sum + slice.precip, 0);
  
  if (recentPrecip < 0.6) {
    return "dry";
  }
  
  // Check for drying conditions
  let dryingFactors = 0;
  
  if (now.shortwaveRadiation && now.shortwaveRadiation >= 200) dryingFactors++;
  if (now.wind10m >= 5) dryingFactors++;
  if (now.relHumidity && now.relHumidity <= 70) dryingFactors++;
  
  return dryingFactors >= 2 ? "drying" : "wet";
}

export function decide(
  bike: BikeProfile, 
  now: WeatherSlice, 
  last3h: WeatherSlice[], 
  offset: number = 0
): Decision {
  const reasons: string[] = [];
  let totalScore = 0;
  
  // 1. ROAD WETNESS (0..35)
  const recentPrecip = last3h.reduce((sum, slice) => sum + slice.precip, 0);
  let wetnessScore = 0;
  
  if (recentPrecip >= 0.6) {
    wetnessScore = 20;
    reasons.push("Regen in letzter Stunde");
    
    // Drying reductions
    if (now.shortwaveRadiation && now.shortwaveRadiation >= 200) wetnessScore -= 8;
    if (now.wind10m >= 5) wetnessScore -= 5;
    if (now.relHumidity && now.relHumidity <= 70) wetnessScore -= 4;
  }
  
  wetnessScore = Math.max(0, Math.min(35, wetnessScore));
  totalScore += wetnessScore;
  
  // 2. TRACTION / TEMP (0..20)
  let tempScore = 0;
  let asphaltProxy = now.temp2m;
  
  // Night and low sun adjustment
  if (now.isDay === 0 && (!now.shortwaveRadiation || now.shortwaveRadiation < 100)) {
    asphaltProxy -= 2;
  }
  
  if (asphaltProxy < bike.comfortTempMin) {
    const tempDiff = bike.comfortTempMin - asphaltProxy;
    tempScore = Math.min(12, tempDiff * 2);
    if (asphaltProxy < 10) {
      reasons.push(`Asphalt < 10 °C`);
    }
  } else if (asphaltProxy > 30) {
    const tempDiff = asphaltProxy - 30;
    tempScore = Math.min(8, tempDiff * 0.5);
  }
  
  totalScore += tempScore;
  
  // 3. WIND / BÖEN (0..25)
  const gustKmh = now.gust10m * 3.6;
  const windThreshold = WIND_THRESHOLDS[bike.windSensitivity];
  let windScore = 0;
  
  if (gustKmh > windThreshold) {
    const windExcess = gustKmh - windThreshold;
    windScore = Math.min(25, windExcess * 0.8);
    reasons.push(`Böen > ${windThreshold} km/h (Seitenwind)`);
  }
  
  totalScore += windScore;
  
  // 4. SICHT (0..10)
  let visibilityScore = 0;
  
  if (now.visibility && now.visibility < 2000) {
    const visReduction = (2000 - now.visibility) / 2000;
    visibilityScore = Math.min(10, visReduction * 10);
    if (now.visibility < 1000) {
      reasons.push("Schlechte Sicht");
    }
  }
  
  // Dusk/dawn with high clouds
  if (now.cloudCover && now.cloudCover > 80 && 
      (now.isDay === 0 || (now.shortwaveRadiation && now.shortwaveRadiation < 50))) {
    visibilityScore += 2;
  }
  
  totalScore += visibilityScore;
  
  // 5. STURM/GEWITTER (0..10)
  let stormScore = 0;
  
  if (gustKmh > 50 && now.precip > 2) {
    stormScore = Math.min(10, (gustKmh - 50) * 0.2 + now.precip);
    reasons.push("Gewitter/Sturm");
  }
  
  totalScore += stormScore;
  
  // 6. BONUS/MALUS (-5..+5)
  let bonusScore = 0;
  
  const roadStatus = classifyRoadStatus(last3h, now);
  
  if (bike.hasRainGear && roadStatus === "drying") {
    bonusScore -= 3;
  }
  
  if (bike.experience === "novice" && roadStatus === "wet") {
    bonusScore += 3;
  }
  
  totalScore += bonusScore;
  
  // HARD NO-GO CONDITIONS
  let isHardNoGo = false;
  
  // Extreme wind
  if (gustKmh >= (windThreshold + 10)) {
    isHardNoGo = true;
    reasons.unshift("Extrem starker Seitenwind");
  }
  
  // Ice/Snow
  if (now.snowfall && now.snowfall > 0) {
    isHardNoGo = true;
    reasons.unshift("Schneefall");
  } else if (now.temp2m <= 0 && recentPrecip > 0) {
    isHardNoGo = true;
    reasons.unshift("Eisgefahr");
  }
  
  // Very poor visibility
  if (now.visibility && now.visibility < 500) {
    isHardNoGo = true;
    reasons.unshift("Sehr schlechte Sicht");
  }
  
  // Extreme storm
  if (gustKmh > 70 && now.precip > 5) {
    isHardNoGo = true;
    reasons.unshift("Extremsturm");
  }
  
  if (isHardNoGo) {
    totalScore = Math.max(80, totalScore);
  }
  
  // Apply riding style offset
  const adjustedYesMax = YES_MAX + offset;
  const adjustedCautionMax = CAUTION_MAX + offset;
  
  let label: "NO" | "CAUTION" | "YES";
  
  if (totalScore <= adjustedYesMax) {
    label = "YES";
  } else if (totalScore <= adjustedCautionMax) {
    label = "CAUTION";
  } else {
    label = "NO";
  }
  
  // Limit reasons to max 3
  const limitedReasons = reasons.slice(0, 3);
  
  return {
    score: Math.round(totalScore),
    label,
    roadStatus,
    reasons: limitedReasons
  };
}

export async function assessRoute(
  bike: BikeProfile,
  samples: Array<{ lat: number; lon: number; etaTs: string }>,
  offset: number = 0
): Promise<{
  overall: Decision;
  perPoint: Array<{ lat: number; lon: number; ts: string; decision: Decision }>;
}> {
  const { weatherService } = await import('@/services/weatherService');
  
  const perPoint: Array<{ lat: number; lon: number; ts: string; decision: Decision }> = [];
  const allScores: number[] = [];
  const allLabels: ("NO" | "CAUTION" | "YES")[] = [];
  const allReasons: string[] = [];
  
  for (const sample of samples) {
    try {
      const series = await weatherService.getSeries(sample.lat, sample.lon);
      const currentSlice = weatherService.getSliceAt(series, sample.etaTs);
      const last3h = weatherService.getLast3h(series, sample.etaTs);
      
      if (currentSlice) {
        const decision = decide(bike, currentSlice, last3h, offset);
        
        perPoint.push({
          lat: sample.lat,
          lon: sample.lon,
          ts: sample.etaTs,
          decision
        });
        
        allScores.push(decision.score);
        allLabels.push(decision.label);
        allReasons.push(...decision.reasons);
      }
    } catch (error) {
      console.error(`Error assessing point ${sample.lat},${sample.lon}:`, error);
      
      // Fallback decision
      const fallbackDecision: Decision = {
        score: 50,
        label: "CAUTION",
        roadStatus: "dry",
        reasons: ["Wetterdaten nicht verfügbar"]
      };
      
      perPoint.push({
        lat: sample.lat,
        lon: sample.lon,
        ts: sample.etaTs,
        decision: fallbackDecision
      });
      
      allScores.push(50);
      allLabels.push("CAUTION");
    }
  }
  
  // Calculate overall assessment
  let overallScore = 0;
  let overallLabel: "NO" | "CAUTION" | "YES" = "YES";
  
  if (allScores.length > 0) {
    // Use 90th percentile for overall score
    const sortedScores = [...allScores].sort((a, b) => b - a);
    const percentile90Index = Math.floor(sortedScores.length * 0.1);
    overallScore = sortedScores[percentile90Index] || Math.max(...allScores);
    
    // Overall label is the worst encountered
    if (allLabels.includes("NO")) {
      overallLabel = "NO";
    } else if (allLabels.includes("CAUTION")) {
      overallLabel = "CAUTION";
    }
  }
  
  // Get top 3 most common reasons
  const reasonCounts = new Map<string, number>();
  allReasons.forEach(reason => {
    reasonCounts.set(reason, (reasonCounts.get(reason) || 0) + 1);
  });
  
  const topReasons = Array.from(reasonCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([reason]) => reason);
  
  // Determine overall road status (worst case)
  const roadStatuses = perPoint.map(p => p.decision.roadStatus);
  let overallRoadStatus: "wet" | "drying" | "dry" = "dry";
  
  if (roadStatuses.includes("wet")) {
    overallRoadStatus = "wet";
  } else if (roadStatuses.includes("drying")) {
    overallRoadStatus = "drying";
  }
  
  const overall: Decision = {
    score: overallScore,
    label: overallLabel,
    roadStatus: overallRoadStatus,
    reasons: topReasons
  };
  
  return { overall, perPoint };
}