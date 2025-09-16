import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { theme } from '@/constants/theme';

interface HomeRadarProps {
  latitude: number;
  longitude: number;
}

type WeatherLayer = 'precipitation' | 'clouds' | 'temperature';

interface LayerConfig {
  key: WeatherLayer;
  label: string;
  urlTemplate: string;
  opacity: number;
}

const WEATHER_LAYERS: LayerConfig[] = [
  {
    key: 'precipitation',
    label: 'Regen',
    urlTemplate: 'https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=demo',
    opacity: 0.7,
  },
  {
    key: 'clouds',
    label: 'Bewölkt',
    urlTemplate: 'https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=demo',
    opacity: 0.6,
  },
  {
    key: 'temperature',
    label: 'Temperatur',
    urlTemplate: 'https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=demo',
    opacity: 0.5,
  },
];

export function HomeRadar({ latitude, longitude }: HomeRadarProps) {
  // DISABLED: HomeRadar component is disabled to prevent web compatibility issues
  // This component was causing "Importing native-only module" errors on web
  // Replaced with RouteTypeAdvisor and TransparencyPanel in home screen
  
  console.log('HomeRadar disabled - lat:', latitude, 'lon:', longitude);
  
  return (
    <View style={styles.container}>
      <View style={styles.webFallback}>
        <View style={styles.webRadarPreview}>
          <Text style={styles.webRadarIcon}>🚫</Text>
          <Text style={styles.webFallbackText}>
            Radar deaktiviert
          </Text>
          <Text style={styles.webFallbackSubtext}>
            Ersetzt durch Strecken-Empfehlung
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.medium,
  },

  webFallback: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  webRadarPreview: {
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  webRadarIcon: {
    fontSize: 32,
    marginBottom: theme.spacing.sm,
  },
  webFallbackText: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  webFallbackSubtext: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },

  animationText: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '500',
    marginTop: theme.spacing.xs,
  },
  layerSelector: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  layerChip: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  layerChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  layerText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  layerTextActive: {
    color: theme.colors.background,
  },
  attribution: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
    fontSize: 11,
    paddingBottom: theme.spacing.sm,
  },
});