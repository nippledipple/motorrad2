import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/constants/theme';
import { WeatherSlice, EnhancedWeatherSlice, WeatherConfidence } from '@/services/weatherService';
import { DaySummary } from '@/utils/dayForecast';

interface GoodMorningBannerProps {
  userName?: string;
  todayForecast?: DaySummary;
  currentWeather?: WeatherSlice | EnhancedWeatherSlice | null;
  confidence?: WeatherConfidence;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Guten Morgen';
  if (hour < 18) return 'Guten Tag';
  return 'Guten Abend';
}

function getWeatherIcon(forecast?: DaySummary): string {
  if (!forecast) return '☀️';
  
  switch (forecast.label) {
    case 'Schnee':
    case 'Frost':
      return '❄️';
    case 'Regen':
      return '🌧️';
    case 'Schauer':
      return '🌦️';
    case 'Trocken':
    default:
      return '☀️';
  }
}

function getGradientColors(forecast?: DaySummary): [string, string] {
  if (!forecast) return ['#1565C0', '#0D47A1'];
  
  switch (forecast.label) {
    case 'Schnee':
    case 'Frost':
      return ['#37474F', '#263238']; // Cool gray
    case 'Regen':
      return ['#455A64', '#37474F']; // Dark blue-gray
    case 'Schauer':
      return ['#546E7A', '#455A64']; // Medium blue-gray
    case 'Trocken':
    default:
      return ['#1565C0', '#0D47A1']; // Blue
  }
}

function generateSummaryText(
  forecast?: DaySummary,
  currentWeather?: WeatherSlice | EnhancedWeatherSlice | null,
  confidence?: WeatherConfidence
): string {
  if (!forecast || !currentWeather) {
    return 'Wetterdaten werden geladen...';
  }
  
  const tempRange = `${forecast.tempMin}–${forecast.tempMax} °C`;
  const windInfo = currentWeather.wind10m > 8 
    ? `, starker Wind` 
    : currentWeather.wind10m > 4 
    ? `, leichter Wind` 
    : '';
  
  let weatherInfo = '';
  if (forecast.precipHours > 6) {
    weatherInfo = `, ${forecast.precipHours}h Regen`;
  } else if (forecast.precipHours > 2) {
    weatherInfo = `, ${forecast.precipHours}h Schauer`;
  } else if (forecast.precipHours > 0) {
    weatherInfo = `, kurze Schauer`;
  }
  
  const confidenceNote = confidence === 'low' ? ' (Datenlage unsicher)' : '';
  
  return `Heute ${tempRange}${windInfo}${weatherInfo}.${confidenceNote}`;
}

export function GoodMorningBanner({ 
  userName = 'Fahrer', 
  todayForecast, 
  currentWeather,
  confidence 
}: GoodMorningBannerProps) {
  const greeting = getGreeting();
  const icon = getWeatherIcon(todayForecast);
  const gradientColors = getGradientColors(todayForecast);
  const summaryText = generateSummaryText(todayForecast, currentWeather, confidence);
  
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.icon}>{icon}</Text>
            <View style={styles.textContainer}>
              <Text style={styles.greeting}>
                {greeting}, {userName}!
              </Text>
              <Text style={styles.summary}>
                {summaryText}
              </Text>
            </View>
          </View>
          
          {confidence === 'low' && (
            <View style={styles.confidenceBadge}>
              <Text style={styles.confidenceText}>Datenlage: unsicher</Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderRadius: 16,
    overflow: 'hidden',
    ...theme.shadows.medium,
  },
  gradient: {
    padding: theme.spacing.md,
  },
  content: {
    gap: theme.spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  icon: {
    fontSize: 32,
  },
  textContainer: {
    flex: 1,
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  summary: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    lineHeight: 18,
  },
  confidenceBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 193, 7, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.4)',
  },
  confidenceText: {
    color: '#FFD54F',
    fontSize: 11,
    fontWeight: '600',
  },
});