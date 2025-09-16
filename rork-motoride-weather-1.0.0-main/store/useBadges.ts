import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Badge, ALL_BADGES, BadgeUpdate } from "@/utils/badgeEngine";

interface BadgesState {
  badges: Badge[];
  unlockBadge: (badgeId: string) => Promise<void>;
  unlockBadges: (updates: BadgeUpdate[]) => Promise<Badge[]>;
  loadFromStorage: () => Promise<void>;
  initializeBadges: () => Promise<void>;
}

const STORAGE_KEY = "MRWC@badges";

export const useBadges = create<BadgesState>((set, get) => ({
  badges: [],

  unlockBadge: async (badgeId: string) => {
    const { badges } = get();
    const updatedBadges = badges.map(badge => 
      badge.id === badgeId && !badge.unlockedAt
        ? { ...badge, unlockedAt: new Date() }
        : badge
    );
    
    set({ badges: updatedBadges });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBadges));
  },

  unlockBadges: async (updates: BadgeUpdate[]) => {
    const { badges } = get();
    const newlyUnlocked: Badge[] = [];
    
    const updatedBadges = badges.map(badge => {
      const update = updates.find(u => u.badgeId === badge.id);
      if (update && update.newlyUnlocked && !badge.unlockedAt) {
        const unlockedBadge = { ...badge, unlockedAt: new Date() };
        newlyUnlocked.push(unlockedBadge);
        return unlockedBadge;
      }
      return badge;
    });
    
    set({ badges: updatedBadges });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBadges));
    
    return newlyUnlocked;
  },

  loadFromStorage: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      let badges: Badge[];
      
      if (stored) {
        const storedBadges = JSON.parse(stored);
        // Convert date strings back to Date objects
        badges = storedBadges.map((badge: any) => ({
          ...badge,
          unlockedAt: badge.unlockedAt ? new Date(badge.unlockedAt) : null
        }));
      } else {
        // Initialize with all badges locked
        badges = ALL_BADGES.map(badge => ({
          ...badge,
          unlockedAt: null
        }));
      }
      
      // Ensure all badges exist (in case new badges were added)
      const existingIds = new Set(badges.map(b => b.id));
      const missingBadges = ALL_BADGES.filter(b => !existingIds.has(b.id));
      
      if (missingBadges.length > 0) {
        badges = [
          ...badges,
          ...missingBadges.map(badge => ({ ...badge, unlockedAt: null }))
        ];
      }
      
      set({ badges });
      
      // Save updated badges if any were missing
      if (missingBadges.length > 0) {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(badges));
      }
    } catch (error) {
      console.error("Failed to load badges from storage:", error);
      // Initialize with default badges on error
      const defaultBadges = ALL_BADGES.map(badge => ({
        ...badge,
        unlockedAt: null
      }));
      set({ badges: defaultBadges });
    }
  },

  initializeBadges: async () => {
    const { loadFromStorage } = get();
    await loadFromStorage();
  },
}));

// Initialize on app start
useBadges.getState().loadFromStorage();