import { WeatherSlice } from "@/services/weatherService";

export interface DaySummary {
  date: string;
  tempMin: number;
  tempMax: number;
  precipSum: number;
  precipHours: number;
  label: "Trocken" | "Schauer" | "Regen" | "Schnee" | "Frost";
  description: string;
}

export function getDayForecasts(weatherSeries: WeatherSlice[]): DaySummary[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const dayAfterTomorrow = new Date(today.getTime() + 48 * 60 * 60 * 1000);

  const days = [
    { date: "Heute", start: today, end: new Date(today.getTime() + 24 * 60 * 60 * 1000) },
    { date: "Morgen", start: tomorrow, end: new Date(tomorrow.getTime() + 24 * 60 * 60 * 1000) },
    { date: "Übermorgen", start: dayAfterTomorrow, end: new Date(dayAfterTomorrow.getTime() + 24 * 60 * 60 * 1000) }
  ];

  return days.map(day => {
    const daySlices = weatherSeries.filter(slice => {
      const sliceTime = new Date(slice.ts);
      return sliceTime >= day.start && sliceTime < day.end;
    });

    if (daySlices.length === 0) {
      return {
        date: day.date,
        tempMin: 15,
        tempMax: 20,
        precipSum: 0,
        precipHours: 0,
        label: "Trocken" as const,
        description: "Keine Daten verfügbar"
      };
    }

    // Aggregiere Tageswerte
    const tempMin = Math.min(...daySlices.map(s => s.temp2m));
    const tempMax = Math.max(...daySlices.map(s => s.temp2m));
    const precipSum = daySlices.reduce((sum, s) => sum + s.precip, 0);
    const precipHours = daySlices.filter(s => s.precip >= 0.1).length;

    // Bestimme Label basierend auf Aggregation
    let label: DaySummary['label'];
    let description: string;

    if (tempMin < 1 && precipHours > 0) {
      label = "Schnee";
      description = `${precipHours}h Schnee/Frost`;
    } else if (tempMin < 3 && precipHours > 0) {
      label = "Frost";
      description = `${precipHours}h Niederschlag bei Frost`;
    } else if (precipHours >= 8 || precipSum >= 5) {
      label = "Regen";
      description = `${precipHours}h Regen (${precipSum.toFixed(1)} mm)`;
    } else if (precipHours >= 2) {
      label = "Schauer";
      description = `${precipHours}h Schauer`;
    } else {
      label = "Trocken";
      description = precipHours > 0 ? `${precipHours}h leichter Regen` : "Kein Regen";
    }

    return {
      date: day.date,
      tempMin,
      tempMax,
      precipSum,
      precipHours,
      label,
      description
    };
  });
}

export function getDayForecastChips(dayForecasts: DaySummary[]): {
  label: string;
  temperature: string;
  status: string;
  color: string;
}[] {
  return dayForecasts.map(day => {
    let color: string;
    switch (day.label) {
      case "Trocken":
        color = "#4CAF50"; // Green
        break;
      case "Schauer":
        color = "#FF9800"; // Orange
        break;
      case "Regen":
        color = "#F44336"; // Red
        break;
      case "Schnee":
      case "Frost":
        color = "#2196F3"; // Blue
        break;
      default:
        color = "#9E9E9E"; // Gray
    }

    return {
      label: day.date,
      temperature: `${Math.round(day.tempMin)}°-${Math.round(day.tempMax)}°C`,
      status: day.label,
      color
    };
  });
}