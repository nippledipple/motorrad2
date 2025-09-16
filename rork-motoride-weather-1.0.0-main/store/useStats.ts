import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stats } from "@/utils/badgeEngine";

interface StatsState {
  stats: Stats;
  updateStats: (totalDistance: number) => Promise<void>;
  loadFromStorage: () => Promise<void>;
  initializeStats: () => Promise<void>;
}

const STORAGE_KEY = "MRWC@stats";

export const useStats = create<StatsState>((set, get) => ({
  stats: {
    totalKm: 0,
    totalRoutes: 0,
    routesLast30Days: []
  },

  updateStats: async (totalDistance: number) => {
    const { stats } = get();
    const now = new Date();
    
    const updatedStats: Stats = {
      totalKm: Math.round((stats.totalKm + totalDistance) * 10) / 10, // Round to 1 decimal
      totalRoutes: stats.totalRoutes + 1,
      routesLast30Days: [...stats.routesLast30Days, now]
    };
    
    // Clean up old routes (keep only last 30 days + some buffer)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 35);
    updatedStats.routesLast30Days = updatedStats.routesLast30Days.filter(
      date => date >= thirtyDaysAgo
    );
    
    set({ stats: updatedStats });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
      ...updatedStats,
      routesLast30Days: updatedStats.routesLast30Days.map(d => d.toISOString())
    }));
  },

  loadFromStorage: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      
      if (stored) {
        const storedStats = JSON.parse(stored);
        const stats: Stats = {
          totalKm: storedStats.totalKm || 0,
          totalRoutes: storedStats.totalRoutes || 0,
          routesLast30Days: (storedStats.routesLast30Days || []).map((dateStr: string) => new Date(dateStr))
        };
        
        set({ stats });
      }
    } catch (error) {
      console.error("Failed to load stats from storage:", error);
    }
  },

  initializeStats: async () => {
    const { loadFromStorage } = get();
    await loadFromStorage();
  },
}));

// Initialize on app start
useStats.getState().loadFromStorage();