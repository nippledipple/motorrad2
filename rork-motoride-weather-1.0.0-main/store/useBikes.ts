import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BikeProfile } from '@/utils/riskEngine';

// Extended BikeProfile for UI with tireType instead of tire
export interface UIBikeProfile extends Omit<BikeProfile, 'tire'> {
  tireType: BikeProfile['tire'];
}

interface BikesState {
  bikes: BikeProfile[];
  currentBike: BikeProfile | null;
  defaultBike: BikeProfile | null;
  hasCompletedOnboarding: boolean;
  addBike: (bike: Omit<UIBikeProfile, "id">) => Promise<BikeProfile>;
  deleteBike: (id: string) => void;
  setCurrentBike: (id: string) => void;
  completeOnboarding: () => void;
  loadFromStorage: () => Promise<void>;
}

const STORAGE_KEYS = {
  BIKES: "@motoride_bikes",
  CURRENT_BIKE: "@motoride_current_bike",
  ONBOARDING: "@motoride_onboarding",
};

export const useBikes = create<BikesState>((set, get) => ({
  bikes: [],
  currentBike: null,
  defaultBike: null,
  hasCompletedOnboarding: false,

  addBike: async (bikeData) => {
    const { tireType, ...rest } = bikeData;
    const newBike: BikeProfile = {
      ...rest,
      tire: tireType,
      id: Date.now().toString(),
    };

    const updatedBikes = [...get().bikes, newBike];
    set({ bikes: updatedBikes });

    await AsyncStorage.setItem(STORAGE_KEYS.BIKES, JSON.stringify(updatedBikes));
    
    if (updatedBikes.length === 1) {
      set({ currentBike: newBike, defaultBike: newBike });
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_BIKE, newBike.id);
    }

    return newBike;
  },

  deleteBike: async (id) => {
    const { bikes, currentBike } = get();
    const updatedBikes = bikes.filter((bike) => bike.id !== id);
    
    let newCurrentBike = currentBike;
    if (currentBike?.id === id) {
      newCurrentBike = updatedBikes[0] || null;
    }

    set({ bikes: updatedBikes, currentBike: newCurrentBike, defaultBike: newCurrentBike });

    await AsyncStorage.setItem(STORAGE_KEYS.BIKES, JSON.stringify(updatedBikes));
    if (newCurrentBike) {
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_BIKE, newCurrentBike.id);
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_BIKE);
    }
  },

  setCurrentBike: async (id) => {
    const bike = get().bikes.find((b) => b.id === id);
    if (bike) {
      set({ currentBike: bike, defaultBike: bike });
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_BIKE, id);
    }
  },

  completeOnboarding: async () => {
    set({ hasCompletedOnboarding: true });
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING, "true");
  },

  loadFromStorage: async () => {
    try {
      const [bikesData, currentBikeId, onboardingData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.BIKES),
        AsyncStorage.getItem(STORAGE_KEYS.CURRENT_BIKE),
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING),
      ]);

      const bikes = bikesData ? JSON.parse(bikesData) : [];
      const currentBike = currentBikeId 
        ? bikes.find((bike: BikeProfile) => bike.id === currentBikeId) || null
        : null;
      const hasCompletedOnboarding = onboardingData === "true";

      set({ bikes, currentBike, defaultBike: currentBike, hasCompletedOnboarding });
    } catch (error) {
      console.error("Failed to load bikes from storage:", error);
    }
  },
}));

