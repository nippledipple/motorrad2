import { WeatherSlice } from "@/services/weatherService";
import { RoadStatusResult } from "./roadStatus";
import { BikeProfile } from "./riskEngine";

export type RouteType = "city" | "rural" | "highway";
export type RouteAdviceLabel = "OK" | "Mit Vorsicht" | "Nicht empfohlen";
export type TrendDirection = "besser" | "schlechter" | "ähnlich";

export interface RouteTypeAdvice {
  type: RouteType;
  label: RouteAdviceLabel;
  reason: string;
  next2h?: TrendDirection;
}

export interface RouteTypeAdvisorInput {
  now: WeatherSlice;
  last6h: WeatherSlice[];
  next3h: WeatherSlice[];
  roadStatus: RoadStatusResult;
  bike?: BikeProfile;
}

const ROUTE_TYPE_CONFIGS = {
  city: {
    label: "Stadt",
    icon: "🏢",
    windThreshold: { low: 35, medium: 45, high: 50 },
    visibilityThreshold: 300,
    wetRoadTolerance: "medium", // better tolerance for wet roads
  },
  rural: {
    label: "Landstraße",
    icon: "🌳",
    windThreshold: { low: 30, medium: 40, high: 45 },
    visibilityThreshold: 500,
    wetRoadTolerance: "low", // sensitive to wet roads due to curves
  },
  highway: {
    label: "Autobahn",
    icon: "🛣️",
    windThreshold: { low: 35, medium: 45, high: 55 },
    visibilityThreshold: 800,
    wetRoadTolerance: "medium", // moderate tolerance
  },
} as const;

function getWindSensitivity(bike?: BikeProfile): "low" | "medium" | "high" {
  if (!bike) return "medium";
  
  // Use the bike's own windSensitivity property if available
  if (bike.windSensitivity) {
    return bike.windSensitivity;
  }
  
  // Fallback: determine wind sensitivity based on bike type
  if (bike.type === "sportler") {
    return "high"; // Sport bikes are more sensitive to crosswinds
  }
  if (bike.type === "tourer" || bike.type === "cruiser") {
    return "low"; // Heavier bikes are more stable
  }
  return "medium";
}

function calculateRouteScore(
  routeType: RouteType,
  input: RouteTypeAdvisorInput
): { score: number; reasons: string[] } {
  const { now, roadStatus, bike } = input;
  const config = ROUTE_TYPE_CONFIGS[routeType];
  const windSens = getWindSensitivity(bike);
  
  let score = 100; // Start with perfect score
  const reasons: string[] = [];
  
  // Wind/Gust penalties
  const gustKmh = now.gust10m * 3.6;
  const windThreshold = config.windThreshold[windSens];
  
  if (gustKmh >= windThreshold + 10) {
    score -= 60;
    reasons.push(`starker Seitenwind (${gustKmh.toFixed(0)} km/h)`);
  } else if (gustKmh >= windThreshold) {
    score -= 30;
    reasons.push(`Seitenwind (${gustKmh.toFixed(0)} km/h)`);
  }
  
  // Visibility penalties
  const visibility = now.visibility || 10000;
  if (visibility < config.visibilityThreshold) {
    if (visibility < 200) {
      score -= 50;
      reasons.push(`sehr schlechte Sicht (${visibility}m)`);
    } else if (visibility < config.visibilityThreshold) {
      score -= routeType === "city" ? 20 : 35;
      reasons.push(`eingeschränkte Sicht (${visibility}m)`);
    }
  }
  
  // Road status penalties
  const wetTolerance = config.wetRoadTolerance;
  switch (roadStatus.status) {
    case "frost":
      score -= routeType === "rural" ? 70 : 50;
      reasons.push("Frostgefahr");
      break;
    case "nass":
      if (wetTolerance === "low") {
        score -= routeType === "rural" ? 60 : 40;
      } else {
        score -= routeType === "city" ? 20 : 35;
      }
      reasons.push("nasse Fahrbahn");
      break;
    case "teilweise_nass":
      if (wetTolerance === "low") {
        score -= 30;
      } else {
        score -= 15;
      }
      reasons.push("teilweise nass");
      break;
    case "antrocknend":
      score -= 10;
      reasons.push("Fahrbahn trocknet ab");
      break;
  }
  
  // Temperature penalties
  if (now.temp2m < 3) {
    score -= 25;
    reasons.push(`sehr kalt (${now.temp2m.toFixed(0)}°C)`);
  } else if (now.temp2m < 7) {
    score -= 10;
    reasons.push(`kalt (${now.temp2m.toFixed(0)}°C)`);
  }
  
  return { score: Math.max(0, score), reasons };
}

function scoreToLabel(score: number): RouteAdviceLabel {
  if (score >= 70) return "OK";
  if (score >= 40) return "Mit Vorsicht";
  return "Nicht empfohlen";
}

function calculateTrend(
  currentScore: number,
  input: RouteTypeAdvisorInput,
  routeType: RouteType
): TrendDirection {
  const { next3h } = input;
  
  if (next3h.length < 2) return "ähnlich";
  
  // Validate routeType
  if (!routeType || !ROUTE_TYPE_CONFIGS[routeType]) {
    return "ähnlich";
  }
  
  // Calculate score for +2h
  const future2h = next3h[Math.min(1, next3h.length - 1)];
  const futureInput = {
    ...input,
    now: future2h,
  };
  
  const futureResult = calculateRouteScore(routeType, futureInput);
  const scoreDiff = futureResult.score - currentScore;
  
  if (scoreDiff >= 15) return "besser";
  if (scoreDiff <= -15) return "schlechter";
  return "ähnlich";
}

export function getRouteTypeAdvice(input: RouteTypeAdvisorInput): RouteTypeAdvice[] {
  const routeTypes: RouteType[] = ["city", "rural", "highway"];
  
  return routeTypes.map(routeType => {
    const result = calculateRouteScore(routeType, input);
    const label = scoreToLabel(result.score);
    const trend = calculateTrend(result.score, input, routeType);
    
    let reason = "gute Bedingungen";
    if (result.reasons.length > 0) {
      reason = result.reasons.slice(0, 2).join(", "); // Max 2 reasons
    }
    
    return {
      type: routeType,
      label,
      reason,
      next2h: trend,
    };
  });
}

export function getRouteTypeLabel(type: RouteType): string {
  if (!type || !ROUTE_TYPE_CONFIGS[type]) {
    return "Unbekannt";
  }
  return ROUTE_TYPE_CONFIGS[type].label;
}

export function getRouteTypeIcon(type: RouteType): string {
  if (!type || !ROUTE_TYPE_CONFIGS[type]) {
    return "🚗";
  }
  return ROUTE_TYPE_CONFIGS[type].icon;
}