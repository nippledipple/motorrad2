import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import createContextHook from '@nkzw/create-context-hook';

export type WidgetState = {
  score: number;
  label: "Empfohlen" | "Mit Vorsicht" | "Nicht empfohlen";
  roadStatus: "Trocken" | "Antrocknend" | "Nass" | "Frost";
  nextSlot?: string;
  ts: number;
};

const STORAGE_KEY = 'MRWC@widgetState';

export const [WidgetStateProvider, useWidgetState] = createContextHook(() => {
  const [widgetState, setWidgetState] = useState<WidgetState | null>(null);

  const updateWidgetState = useCallback(async (newState: WidgetState) => {
    try {
      // Save to AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      
      // Save to platform-specific shared storage
      if (Platform.OS === 'android') {
        // For Android: Save to SharedPreferences
        // This would require a native module or react-native-android-widget
        console.log('Android widget state updated:', newState);
      } else if (Platform.OS === 'ios') {
        // For iOS: Save to App Group UserDefaults
        // This would require a native module or config plugin
        console.log('iOS widget state updated:', newState);
      }
      
      setWidgetState(newState);
      
      // Trigger widget refresh
      if (Platform.OS === 'android') {
        // Send broadcast to update Android widget
        console.log('Triggering Android widget refresh');
      } else if (Platform.OS === 'ios') {
        // Reload iOS widget timelines
        console.log('Triggering iOS widget refresh');
      }
    } catch (error) {
      console.error('Failed to update widget state:', error);
    }
  }, []);

  const loadWidgetState = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const state = JSON.parse(stored);
        setWidgetState(state);
        return state;
      }
    } catch (error) {
      console.error('Failed to load widget state:', error);
    }
    return null;
  }, []);

  return {
    widgetState,
    updateWidgetState,
    loadWidgetState,
  };
});