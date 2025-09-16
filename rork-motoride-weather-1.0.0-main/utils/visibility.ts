import { WeatherSlice } from '@/services/weatherService';

export type VisibilityStatus = {
  type: 'fog' | 'fog_risk' | 'sun_glare' | 'clear';
  message: string;
  severity: 'low' | 'medium' | 'high';
};

export function getVisibilityStatus(
  current: WeatherSlice,
  departureTime?: string
): VisibilityStatus {
  // 1. Fog conditions
  if (current.visibility && current.visibility < 500) {
    return {
      type: 'fog',
      message: `🌫️ Nebel – Sicht ${current.visibility}m`,
      severity: 'high'
    };
  }

  // 2. Fog formation risk
  if (current.relHumidity && current.relHumidity > 95 && current.wind10m < 2) {
    return {
      type: 'fog_risk',
      message: '🌫️ Gefahr Nebelbildung',
      severity: 'medium'
    };
  }

  // 3. Sun glare (low sun angle)
  const time = departureTime ? new Date(departureTime) : new Date();
  const sunAngle = calculateSunAngle(time);
  
  if (current.isDay === 1 && sunAngle < 15 && current.shortwaveRadiation && current.shortwaveRadiation > 200) {
    return {
      type: 'sun_glare',
      message: '☀️ Tiefstehende Sonne – Blendgefahr',
      severity: 'medium'
    };
  }

  return {
    type: 'clear',
    message: '',
    severity: 'low'
  };
}

// Simplified sun angle calculation
function calculateSunAngle(time: Date): number {
  const hour = time.getHours();
  const minute = time.getMinutes();
  const timeDecimal = hour + minute / 60;
  
  // Rough approximation: sun is lowest at sunrise/sunset
  // Assume sunrise ~6:00, sunset ~18:00, noon ~12:00
  const noon = 12;
  const distanceFromNoon = Math.abs(timeDecimal - noon);
  
  // Maximum angle at noon (60°), minimum at sunrise/sunset (0°)
  const maxAngle = 60;
  const angle = maxAngle * (1 - distanceFromNoon / 6);
  
  return Math.max(0, angle);
}

export function getWildlifeRisk(departureTime: string): {
  hasRisk: boolean;
  message: string;
} {
  const time = new Date(departureTime);
  const hour = time.getHours();
  
  // Wildlife risk during dawn/dusk hours
  // Dawn: 5:00-8:00, Dusk: 17:00-21:00
  const isDawn = hour >= 5 && hour <= 8;
  const isDusk = hour >= 17 && hour <= 21;
  
  if (isDawn || isDusk) {
    return {
      hasRisk: true,
      message: '🦌 Dämmerung → Wildwechsel beachten'
    };
  }
  
  return {
    hasRisk: false,
    message: ''
  };
}