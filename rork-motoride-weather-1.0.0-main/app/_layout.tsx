import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useState } from "react";
import { StyleSheet, View, Text } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSequence,
  withDelay,
  Easing,
  runOnJS
} from "react-native-reanimated";
import { Bike } from "lucide-react-native";

import { AppProvider } from "@/providers/AppProvider";
import { theme } from "@/constants/theme";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Zurück" }}>
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="disclaimer" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="detail-check" options={{ 
        title: "Detail-Check",
        presentation: "modal"
      }} />
      <Stack.Screen name="legal/impressum" options={{ 
        title: "Impressum",
        presentation: "modal"
      }} />
      <Stack.Screen name="legal/privacy" options={{ 
        title: "Datenschutzerklärung",
        presentation: "modal"
      }} />
      <Stack.Screen name="tutorial" options={{ 
        title: "Tutorial",
        presentation: "modal"
      }} />
      <Stack.Screen name="sos" options={{ 
        title: "SOS & Sicherheit",
        presentation: "modal"
      }} />
      <Stack.Screen name="bikes" options={{ 
        title: "Motorräder"
      }} />
      <Stack.Screen name="settings" options={{ 
        title: "Einstellungen"
      }} />
    </Stack>
  );
}

function LogoSplash({ onComplete }: { onComplete: () => void }) {
  const logoScale = useSharedValue(0.5);
  const logoOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const backgroundOpacity = useSharedValue(1);
  const logoRotation = useSharedValue(0);
  const logoTranslateY = useSharedValue(50);

  const logoAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: logoScale.value },
        { rotate: `${logoRotation.value}deg` },
        { translateY: logoTranslateY.value }
      ],
      opacity: logoOpacity.value,
    };
  });

  const textAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: textOpacity.value,
    };
  });

  const backgroundAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: backgroundOpacity.value,
    };
  });

  useEffect(() => {
    // Logo animation sequence
    logoOpacity.value = withTiming(1, { duration: 300 });
    logoScale.value = withSequence(
      withTiming(1.2, { duration: 600, easing: Easing.out(Easing.back(1.2)) }),
      withTiming(1, { duration: 200 })
    );
    logoTranslateY.value = withTiming(0, { duration: 600, easing: Easing.out(Easing.quad) });
    
    // Text appears after logo
    textOpacity.value = withDelay(400, withTiming(1, { duration: 400 }));
    
    // Small rotation for dynamic effect
    logoRotation.value = withSequence(
      withDelay(200, withTiming(-5, { duration: 300 })),
      withTiming(0, { duration: 300 })
    );
    
    // Fade out after showing
    const timer = setTimeout(() => {
      backgroundOpacity.value = withTiming(0, { duration: 500 }, () => {
        runOnJS(onComplete)();
      });
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View style={[styles.splashContainer, backgroundAnimatedStyle]}>
      <LinearGradient
        colors={[theme.colors.backgroundGradientStart, theme.colors.backgroundGradientEnd]}
        style={StyleSheet.absoluteFillObject}
      />
      
      <View style={styles.logoContent}>
        <Animated.View style={[styles.logoWrapper, logoAnimatedStyle]}>
          <View style={styles.logoCircle}>
            <Bike color={theme.colors.primary} size={60} />
          </View>
        </Animated.View>
        
        <Animated.View style={textAnimatedStyle}>
          <Text style={styles.appName}>MotoRide</Text>
          <Text style={styles.appTagline}>Sicher unterwegs</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      try {
        // App initialization will be handled by AppProvider
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error('Initialization error:', error);
      } finally {
        setIsReady(true);
        await SplashScreen.hideAsync();
      }
    };
    initialize();
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  if (!isReady) {
    return null;
  }

  if (showSplash) {
    return <LogoSplash onComplete={handleSplashComplete} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={styles.container}>
        <AppProvider>
          <RootLayoutNav />
        </AppProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  logoContent: {
    alignItems: 'center',
  },
  logoWrapper: {
    marginBottom: theme.spacing.xl,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.large,
    borderWidth: 2,
    borderColor: theme.colors.primary + '20',
  },
  appName: {
    color: theme.colors.text,
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
    letterSpacing: 1,
  },
  appTagline: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
});