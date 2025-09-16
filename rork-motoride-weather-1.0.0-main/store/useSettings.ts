import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface SettingsState {
  ridingStyleOffset: number; // -10 to +10
  windWarning: boolean;
  stormWarning: boolean;
  coldWarning: boolean;
  locale: string;
  setRidingStyleOffset: (offset: number) => void;
  setWindWarning: (enabled: boolean) => void;
  setStormWarning: (enabled: boolean) => void;
  setColdWarning: (enabled: boolean) => void;
  setLocale: (locale: string) => void;
  initializeSettings: () => Promise<void>;
}

const STORAGE_KEY = "@motoride_settings";

export const useSettings = create<SettingsState>((set, get) => ({
  ridingStyleOffset: 0,
  windWarning: true,
  stormWarning: true,
  coldWarning: true,
  locale: 'de',

  setRidingStyleOffset: async (offset: number) => {
    set({ ridingStyleOffset: offset });
    const state = get();
    await saveSettings({
      ridingStyleOffset: state.ridingStyleOffset,
      windWarning: state.windWarning,
      stormWarning: state.stormWarning,
      coldWarning: state.coldWarning,
      locale: state.locale,
    });
  },

  setWindWarning: async (enabled: boolean) => {
    set({ windWarning: enabled });
    const state = get();
    await saveSettings({
      ridingStyleOffset: state.ridingStyleOffset,
      windWarning: state.windWarning,
      stormWarning: state.stormWarning,
      coldWarning: state.coldWarning,
      locale: state.locale,
    });
  },

  setStormWarning: async (enabled: boolean) => {
    set({ stormWarning: enabled });
    const state = get();
    await saveSettings({
      ridingStyleOffset: state.ridingStyleOffset,
      windWarning: state.windWarning,
      stormWarning: state.stormWarning,
      coldWarning: state.coldWarning,
      locale: state.locale,
    });
  },

  setColdWarning: async (enabled: boolean) => {
    set({ coldWarning: enabled });
    const state = get();
    await saveSettings({
      ridingStyleOffset: state.ridingStyleOffset,
      windWarning: state.windWarning,
      stormWarning: state.stormWarning,
      coldWarning: state.coldWarning,
      locale: state.locale,
    });
  },

  setLocale: async (locale: string) => {
    set({ locale });
    const state = get();
    await saveSettings({
      ridingStyleOffset: state.ridingStyleOffset,
      windWarning: state.windWarning,
      stormWarning: state.stormWarning,
      coldWarning: state.coldWarning,
      locale: state.locale,
    });
  },

  initializeSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const settings = JSON.parse(stored);
        set(settings);
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    }
  },
}));

interface SettingsData {
  ridingStyleOffset: number;
  windWarning: boolean;
  stormWarning: boolean;
  coldWarning: boolean;
  locale: string;
}

const saveSettings = async (settings: SettingsData) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error("Failed to save settings:", error);
  }
};

