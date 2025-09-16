import React, { useEffect, useCallback, useMemo } from 'react';
import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useBikes } from '@/store/useBikes';
import { useSettings } from '@/store/useSettings';
import { useStats } from '@/store/useStats';
import { useBadges } from '@/store/useBadges';
import { useLevel } from '@/store/useLevel';
import { SOSProvider } from '@/store/useSOS';
import { WidgetStateProvider } from '@/store/useWidgetState';
import { initializeLanguage, setLanguage as setI18nLanguage } from '@/i18n';

interface AppContextType {
  isInitialized: boolean;
  hasCompletedOnboarding: boolean;
  hasSafetyAccepted: boolean;
  currentLanguage: 'de' | 'en';
  setHasCompletedOnboarding: (completed: boolean) => void;
  setSafetyAccepted: (accepted: boolean) => void;
  setLanguage: (lang: 'de' | 'en') => Promise<void>;
  clearAllData: () => Promise<void>;
}

export const [AppContextProvider, useApp] = createContextHook<AppContextType>(() => {
  const { initializeSettings } = useSettings();
  const { loadFromStorage } = useBikes();
  const { initializeStats } = useStats();
  const { initializeBadges } = useBadges();
  const { initializeLevel } = useLevel();
  const [isInitialized, setIsInitialized] = React.useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = React.useState(false);
  const [hasSafetyAccepted, setHasSafetyAccepted] = React.useState(false);
  const [currentLanguage, setCurrentLanguage] = React.useState<'de' | 'en'>('de');

  useEffect(() => {
    const initialize = async () => {
      try {
        console.log('Initializing app...');
        
        // Initialize all stores
        await Promise.all([
          initializeSettings(),
          loadFromStorage(),
          initializeStats(),
          initializeBadges(),
          initializeLevel()
        ]);
        
        // Check onboarding status
        const onboardingCompleted = await AsyncStorage.getItem('MRWC@onboardingCompleted');
        setHasCompletedOnboarding(onboardingCompleted === 'true');
        
        // Check safety acceptance status
        const safetyAccepted = await AsyncStorage.getItem('MOTO@safetyAccepted');
        setHasSafetyAccepted(safetyAccepted === 'true');
        
        // Load language preference
        const savedLanguage = await AsyncStorage.getItem('MOTO@language');
        const language = (savedLanguage === 'en' ? 'en' : 'de') as 'de' | 'en';
        setCurrentLanguage(language);
        initializeLanguage(language);
        
        console.log('App initialized successfully');
      } catch (error) {
        console.error('App initialization error:', error);
      } finally {
        setIsInitialized(true);
      }
    };
    
    initialize();
  }, []);

  const handleSetOnboardingCompleted = useCallback(async (completed: boolean) => {
    if (typeof completed !== 'boolean') return;
    setHasCompletedOnboarding(completed);
    await AsyncStorage.setItem('MRWC@onboardingCompleted', completed.toString());
  }, []);
  
  const handleSetSafetyAccepted = useCallback(async (accepted: boolean) => {
    if (typeof accepted !== 'boolean') return;
    setHasSafetyAccepted(accepted);
    await AsyncStorage.setItem('MOTO@safetyAccepted', accepted.toString());
  }, []);
  
  const handleSetLanguage = useCallback(async (lang: 'de' | 'en') => {
    if (lang !== 'de' && lang !== 'en') return;
    setCurrentLanguage(lang);
    setI18nLanguage(lang);
    await AsyncStorage.setItem('MOTO@language', lang);
  }, []);

  const clearAllData = useCallback(async () => {
    try {
      // Get all keys and remove MRWC and MOTO prefixed ones
      const keys = await AsyncStorage.getAllKeys();
      const appKeys = keys.filter(key => key.startsWith('MRWC@') || key.startsWith('MOTO@'));
      await AsyncStorage.multiRemove(appKeys);
      
      // Reset onboarding and safety status
      setHasCompletedOnboarding(false);
      setHasSafetyAccepted(false);
      setCurrentLanguage('de');
      initializeLanguage('de');
      
      console.log('All app data cleared');
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  }, []);

  return useMemo(() => ({
    isInitialized,
    hasCompletedOnboarding,
    hasSafetyAccepted,
    currentLanguage,
    setHasCompletedOnboarding: handleSetOnboardingCompleted,
    setSafetyAccepted: handleSetSafetyAccepted,
    setLanguage: handleSetLanguage,
    clearAllData
  }), [isInitialized, hasCompletedOnboarding, hasSafetyAccepted, currentLanguage, handleSetOnboardingCompleted, handleSetSafetyAccepted, handleSetLanguage, clearAllData]);
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  return (
    <AppContextProvider>
      <SOSProvider>
        <WidgetStateProvider>
          {children}
        </WidgetStateProvider>
      </SOSProvider>
    </AppContextProvider>
  );
}

