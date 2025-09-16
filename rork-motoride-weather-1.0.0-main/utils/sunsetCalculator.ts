// Simple sunset calculation utility
// Based on sunrise-sunset-js library logic but simplified

export function calculateSunsetTime(lat: number, lon: number, date: Date = new Date()): string {
  // This is a simplified calculation. In production, you'd use a proper astronomy library
  // or API like sunrise-sunset.org
  
  const dayOfYear = getDayOfYear(date);
  const P = Math.asin(0.39795 * Math.cos(0.98563 * (dayOfYear - 173) * Math.PI / 180));
  
  // Calculate sunset hour angle
  const argument = -Math.tan(lat * Math.PI / 180) * Math.tan(P);
  
  // Check for polar day/night
  if (argument < -1) {
    return 'Polartag'; // Sun never sets
  }
  if (argument > 1) {
    return 'Polarnacht'; // Sun never rises
  }
  
  const hourAngle = Math.acos(argument);
  const sunsetHour = 12 + (hourAngle * 180 / Math.PI) / 15;
  
  // Adjust for longitude and timezone
  const timeZoneOffset = date.getTimezoneOffset() / 60;
  const adjustedHour = sunsetHour - (lon / 15) + timeZoneOffset;
  
  // Convert to local time
  const hours = Math.floor(adjustedHour) % 24;
  const minutes = Math.floor((adjustedHour - Math.floor(adjustedHour)) * 60);
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

// Fallback sunset times for major German cities (approximate)
const FALLBACK_SUNSET_TIMES: Record<string, string> = {
  'München': '17:30',
  'Berlin': '17:15',
  'Hamburg': '17:00',
  'Köln': '17:20',
  'Frankfurt': '17:25',
  'Stuttgart': '17:35',
  'Düsseldorf': '17:15',
  'Dortmund': '17:10',
  'Essen': '17:10',
  'Leipzig': '17:05',
  'Bremen': '17:00',
  'Dresden': '17:00',
  'Hannover': '17:05',
  'Nürnberg': '17:25',
  'Duisburg': '17:15'
};

export function getSunsetTime(lat?: number, lon?: number, cityName?: string): string | undefined {
  if (lat && lon) {
    try {
      return calculateSunsetTime(lat, lon);
    } catch (error) {
      console.warn('Sunset calculation failed:', error);
    }
  }
  
  // Fallback to city-based lookup
  if (cityName) {
    for (const [city, time] of Object.entries(FALLBACK_SUNSET_TIMES)) {
      if (cityName.toLowerCase().includes(city.toLowerCase())) {
        return time;
      }
    }
  }
  
  // Default fallback for Central Europe in winter
  const hour = new Date().getHours();
  if (hour < 12) {
    return '17:20'; // Approximate winter sunset
  }
  
  return undefined; // Don't show if we can't calculate
}