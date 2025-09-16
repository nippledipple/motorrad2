import { WeatherSlice } from "@/services/weatherService";

export type RoadStatusType = "trocken" | "antrocknend" | "nass" | "teilweise_nass" | "frost";

export interface RoadStatusResult {
  status: RoadStatusType;
  reason: string;
}

export function getRoadStatus(
  weatherHistory: WeatherSlice[],
  current: WeatherSlice
): RoadStatusResult {
  const now = new Date();
  const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  const sixHoursAgo = new Date(now.getTime() - 6 * 60 * 60 * 1000);

  // Berechne Niederschlag in verschiedenen Zeiträumen
  const rainLast3h = weatherHistory
    .filter(slice => new Date(slice.ts) >= threeHoursAgo)
    .reduce((sum, slice) => sum + slice.precip, 0);

  const rainLast6h = weatherHistory
    .filter(slice => new Date(slice.ts) >= sixHoursAgo)
    .reduce((sum, slice) => sum + slice.precip, 0);

  // Aktuelle Bedingungen
  const temp = current.temp2m;
  const windSpeed = current.wind10m * 3.6; // m/s zu km/h
  const humidity = current.relHumidity || 70;
  const radiation = current.shortwaveRadiation || 0;

  // Frostgefahr: Temperatur < 3°C UND (Regen in letzten 3h oder hohe Luftfeuchtigkeit)
  if (temp < 3 && (rainLast3h >= 0.2 || humidity > 95)) {
    return {
      status: "frost",
      reason: `Frostgefahr bei ${temp.toFixed(1)}°C${rainLast3h >= 0.2 ? ' nach Regen' : ' bei hoher Luftfeuchtigkeit'}`,
    };
  }

  // Nass: Regen letzte 3h ≥ 0.2 mm, oder Regen letzte 6h ≥ 0.6 mm bei ungünstigen Bedingungen
  if (rainLast3h >= 0.2) {
    return {
      status: "nass",
      reason: `Regen in den letzten 3h (${rainLast3h.toFixed(1)} mm)`,
    };
  }

  if (rainLast6h >= 0.6 && temp <= 5 && radiation < 200 && windSpeed < 18) {
    return {
      status: "nass",
      reason: `Straße noch nass (${temp.toFixed(1)}°C, wenig Sonne/Wind)`,
    };
  }

  // Teilweise nass: Regen letzte 6h ≥ 0.2 mm, Temp > 5°C, Sonne oder Wind vorhanden
  if (rainLast6h >= 0.2 && temp > 5 && (radiation >= 200 || windSpeed >= 18)) {
    return {
      status: "teilweise_nass",
      reason: `Teilweise nass (${temp.toFixed(1)}°C, ${radiation >= 200 ? 'Sonne' : 'Wind'} hilft beim Trocknen)`,
    };
  }

  // Antrocknend: Regen letzte 6h > 0, Temp ≥ 8°C, gute Trocknungsbedingungen
  if (rainLast6h > 0 && temp >= 8 && (radiation >= 200 || windSpeed >= 18)) {
    return {
      status: "antrocknend",
      reason: `Straße trocknet ab (${temp.toFixed(1)}°C, ${radiation >= 200 ? 'Sonne' : 'Wind'})`,
    };
  }

  // Noch etwas feucht nach Regen
  if (rainLast6h > 0) {
    return {
      status: "teilweise_nass",
      reason: `Noch etwas feucht nach Regen vor ${Math.round((now.getTime() - getLastRainTime(weatherHistory)) / (1000 * 60 * 60))}h`,
    };
  }

  // Trocken: Standardfall
  return {
    status: "trocken",
    reason: "Kein Niederschlag in den letzten 6 Stunden",
  };
}

function getLastRainTime(weatherHistory: WeatherSlice[]): number {
  const sortedHistory = [...weatherHistory]
    .filter(slice => slice.precip > 0.1)
    .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());
  
  return sortedHistory.length > 0 ? new Date(sortedHistory[0].ts).getTime() : 0;
}

export function getRainInfo(weatherHistory: WeatherSlice[], current: WeatherSlice): string {
  const now = new Date();
  
  // Aktueller Regen
  if (current.precip > 0.1) {
    return `Jetzt (${current.precip.toFixed(1)} mm/h)`;
  }

  // Finde letzten Regen
  const sortedHistory = [...weatherHistory].sort(
    (a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime()
  );

  for (const slice of sortedHistory) {
    if (slice.precip > 0.1) {
      const rainTime = new Date(slice.ts);
      const hoursAgo = Math.round((now.getTime() - rainTime.getTime()) / (1000 * 60 * 60));
      
      if (hoursAgo === 0) {
        return "Vor wenigen Minuten";
      } else if (hoursAgo === 1) {
        return "Vor 1 Stunde";
      } else if (hoursAgo < 24) {
        return `Vor ${hoursAgo} Stunden`;
      } else {
        return "Kein Regen (>24h)";
      }
    }
  }

  return "Kein Regen";
}

export function getWeatherSummary(
  temp: number,
  windSpeed: number,
  roadStatus: RoadStatusType
): string {
  const warnings: string[] = [];

  // Temperatur-Warnung
  if (temp < 5) {
    warnings.push(`${temp.toFixed(0)}°C`);
  }

  // Wind-Warnung
  if (windSpeed > 30) {
    warnings.push("starker Wind");
  } else if (windSpeed > 20) {
    warnings.push("windiger");
  }

  // Straßenzustand
  switch (roadStatus) {
    case "nass":
      warnings.push("Straße nass");
      break;
    case "teilweise_nass":
      warnings.push("Straße teilweise nass");
      break;
    case "antrocknend":
      warnings.push("Straße trocknet ab");
      break;
    case "frost":
      warnings.push("Frostgefahr!");
      break;
  }

  if (warnings.length === 0) {
    return "Gute Bedingungen für die Fahrt";
  }

  return warnings.join(", ") + " - bitte vorsichtig fahren";
}