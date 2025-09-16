import { useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';

export interface SOSSettings {
  iceName: string;
  icePhone: string;
  iceEmail?: string;
  defaultCheckin: number; // in minutes
  rideMode: boolean;
}

export interface LastKnownLocation {
  lat: number;
  lon: number;
  ts: number;
}

interface SOSContextType {
  settings: SOSSettings;
  lastLocation: LastKnownLocation | null;
  isLoading: boolean;
  updateSettings: (settings: Partial<SOSSettings>) => Promise<void>;
  updateLocation: (location: LastKnownLocation) => Promise<void>;
  initializeSOS: () => Promise<void>;
}

const DEFAULT_SETTINGS: SOSSettings = {
  iceName: '',
  icePhone: '',
  iceEmail: '',
  defaultCheckin: 30,
  rideMode: false
};

export const [SOSProvider, useSOS] = createContextHook<SOSContextType>(() => {
  const [settings, setSettings] = useState<SOSSettings>(DEFAULT_SETTINGS);
  const [lastLocation, setLastLocation] = useState<LastKnownLocation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const initializeSOS = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Load settings
      const storedSettings = await AsyncStorage.getItem('MRWC@sosSettings');
      if (storedSettings) {
        const parsed = JSON.parse(storedSettings);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      }
      
      // Load last location
      const storedLocation = await AsyncStorage.getItem('MRWC@lastKnownLocation');
      if (storedLocation) {
        setLastLocation(JSON.parse(storedLocation));
      }
      
      console.log('SOS initialized');
    } catch (error) {
      console.error('Error initializing SOS:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateSettings = useCallback(async (newSettings: Partial<SOSSettings>) => {
    try {
      const updated = { ...settings, ...newSettings };
      setSettings(updated);
      await AsyncStorage.setItem('MRWC@sosSettings', JSON.stringify(updated));
      console.log('SOS settings updated:', updated);
    } catch (error) {
      console.error('Error updating SOS settings:', error);
      throw error;
    }
  }, [settings]);

  const updateLocation = useCallback(async (location: LastKnownLocation) => {
    try {
      setLastLocation(location);
      await AsyncStorage.setItem('MRWC@lastKnownLocation', JSON.stringify(location));
      console.log('Location updated:', location);
    } catch (error) {
      console.error('Error updating location:', error);
    }
  }, []);

  useEffect(() => {
    initializeSOS();
  }, []);

  return {
    settings,
    lastLocation,
    isLoading,
    updateSettings,
    updateLocation,
    initializeSOS
  };
});