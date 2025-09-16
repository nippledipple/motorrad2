export type Badge = {
  id: string;
  title: string;
  description: string;
  iconName: string;
  emoji: string;
  unlockedAt: Date | null;
};

export type BadgeUpdate = {
  badgeId: string;
  newlyUnlocked: boolean;
};

export type RouteContext = {
  totalDistance: number;
  startTime: Date;
  roadStatus: "wet" | "drying" | "dry";
  overallRisk: "low" | "medium" | "high";
};

export type Stats = {
  totalKm: number;
  totalRoutes: number;
  routesLast30Days: Date[];
};

// All available badges
export const ALL_BADGES: Omit<Badge, 'unlockedAt'>[] = [
  {
    id: "first_tour",
    title: "Erste Tour geprüft",
    description: "Du hast deine erste Route überprüft!",
    iconName: "medal",
    emoji: "🏅"
  },
  {
    id: "100km_checked",
    title: "100 km überprüft",
    description: "Insgesamt 100 km Strecke analysiert",
    iconName: "road",
    emoji: "🛣️"
  },
  {
    id: "rain_rider",
    title: "Regenfahrer",
    description: "Route bei nassen Bedingungen geprüft",
    iconName: "cloud-rain",
    emoji: "🌧️"
  },
  {
    id: "sun_tourer",
    title: "Sonnen-Tourer",
    description: "Route bei trockenen Bedingungen geprüft",
    iconName: "sun",
    emoji: "☀️"
  },
  {
    id: "long_distance",
    title: "Weitblicker",
    description: "Route über 200 km geprüft",
    iconName: "map",
    emoji: "🗺️"
  },
  {
    id: "early_bird",
    title: "Frühaufsteher",
    description: "Route mit Start vor 6 Uhr geprüft",
    iconName: "sunrise",
    emoji: "🌅"
  },
  {
    id: "night_owl",
    title: "Nachtschwärmer",
    description: "Route mit Start nach 22 Uhr geprüft",
    iconName: "moon",
    emoji: "🌙"
  },
  {
    id: "weekend_warrior",
    title: "Wochenend-Tourer",
    description: "Tour an Samstag oder Sonntag geprüft",
    iconName: "calendar",
    emoji: "📅"
  },
  {
    id: "regular_rider",
    title: "Stammfahrer",
    description: "10 Routen innerhalb von 30 Tagen geprüft",
    iconName: "repeat",
    emoji: "🔄"
  }
];

export function evaluateBadges(
  currentBadges: Badge[],
  stats: Stats,
  routeContext: RouteContext
): BadgeUpdate[] {
  const updates: BadgeUpdate[] = [];
  const unlockedIds = new Set(currentBadges.filter(b => b.unlockedAt).map(b => b.id));
  
  // First tour
  if (!unlockedIds.has("first_tour") && stats.totalRoutes >= 1) {
    updates.push({ badgeId: "first_tour", newlyUnlocked: true });
  }
  
  // 100km checked
  if (!unlockedIds.has("100km_checked") && stats.totalKm >= 100) {
    updates.push({ badgeId: "100km_checked", newlyUnlocked: true });
  }
  
  // Rain rider
  if (!unlockedIds.has("rain_rider") && routeContext.roadStatus === "wet") {
    updates.push({ badgeId: "rain_rider", newlyUnlocked: true });
  }
  
  // Sun tourer
  if (!unlockedIds.has("sun_tourer") && routeContext.roadStatus === "dry") {
    updates.push({ badgeId: "sun_tourer", newlyUnlocked: true });
  }
  
  // Long distance
  if (!unlockedIds.has("long_distance") && routeContext.totalDistance >= 200) {
    updates.push({ badgeId: "long_distance", newlyUnlocked: true });
  }
  
  // Early bird (before 6 AM)
  if (!unlockedIds.has("early_bird") && routeContext.startTime.getHours() < 6) {
    updates.push({ badgeId: "early_bird", newlyUnlocked: true });
  }
  
  // Night owl (after 10 PM)
  if (!unlockedIds.has("night_owl") && routeContext.startTime.getHours() >= 22) {
    updates.push({ badgeId: "night_owl", newlyUnlocked: true });
  }
  
  // Weekend warrior (Saturday = 6, Sunday = 0)
  const dayOfWeek = routeContext.startTime.getDay();
  if (!unlockedIds.has("weekend_warrior") && (dayOfWeek === 0 || dayOfWeek === 6)) {
    updates.push({ badgeId: "weekend_warrior", newlyUnlocked: true });
  }
  
  // Regular rider (10 routes in last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentRoutes = stats.routesLast30Days.filter(date => date >= thirtyDaysAgo);
  
  if (!unlockedIds.has("regular_rider") && recentRoutes.length >= 10) {
    updates.push({ badgeId: "regular_rider", newlyUnlocked: true });
  }
  
  return updates;
}

export function getBadgeProgress(badgeId: string, stats: Stats): { current: number; target: number; unit: string } | null {
  switch (badgeId) {
    case "100km_checked":
      return { current: stats.totalKm, target: 100, unit: "km" };
    case "regular_rider":
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const recentRoutes = stats.routesLast30Days.filter(date => date >= thirtyDaysAgo);
      return { current: recentRoutes.length, target: 10, unit: "Routen" };
    default:
      return null;
  }
}