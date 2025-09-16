import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LevelState {
  level: number;
  xp: number;
  riskScore: number; // 0-100, lower is better (more cautious)
  addXP: (amount: number) => void;
  adjustRiskScore: (delta: number) => void;
  initializeLevel: () => Promise<void>;
}

const STORAGE_KEY = 'MRWC@level';

// XP required for each level (exponential growth)
const getXPForLevel = (level: number): number => {
  return Math.floor(100 * Math.pow(1.2, level - 1));
};

// Calculate level from total XP
const getLevelFromXP = (totalXP: number): number => {
  let level = 1;
  let xpNeeded = 0;
  
  while (xpNeeded <= totalXP) {
    xpNeeded += getXPForLevel(level);
    if (xpNeeded <= totalXP) {
      level++;
    }
  }
  
  return level;
};

export const useLevel = create<LevelState>((set, get) => ({
  level: 1,
  xp: 0,
  riskScore: 50, // Start neutral

  addXP: (amount: number) => {
    const state = get();
    const newXP = state.xp + amount;
    const newLevel = getLevelFromXP(newXP);
    
    set({ 
      xp: newXP, 
      level: newLevel 
    });
    
    saveLevel(get());
    
    // Log level up
    if (newLevel > state.level) {
      console.log(`Level up! Now level ${newLevel}`);
    }
  },

  adjustRiskScore: (delta: number) => {
    const state = get();
    // Clamp between 0-100
    const newRiskScore = Math.max(0, Math.min(100, state.riskScore + delta));
    
    set({ riskScore: newRiskScore });
    saveLevel(get());
  },

  initializeLevel: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const levelData = JSON.parse(stored);
        set({
          level: levelData.level || 1,
          xp: levelData.xp || 0,
          riskScore: levelData.riskScore || 50
        });
      }
    } catch (error) {
      console.error('Failed to load level data:', error);
    }
  },
}));

const saveLevel = async (state: LevelState) => {
  try {
    const { addXP, adjustRiskScore, initializeLevel, ...dataToSave } = state;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (error) {
    console.error('Failed to save level data:', error);
  }
};

// Helper functions
export const getXPForNextLevel = (currentLevel: number): number => {
  return getXPForLevel(currentLevel + 1);
};

export const getProgressToNextLevel = (currentXP: number, currentLevel: number): number => {
  const xpForCurrentLevel = currentLevel === 1 ? 0 : 
    Array.from({ length: currentLevel - 1 }, (_, i) => getXPForLevel(i + 1))
      .reduce((sum, xp) => sum + xp, 0);
  
  const xpInCurrentLevel = currentXP - xpForCurrentLevel;
  const xpNeededForNext = getXPForLevel(currentLevel + 1);
  
  return Math.max(0, Math.min(1, xpInCurrentLevel / xpNeededForNext));
};