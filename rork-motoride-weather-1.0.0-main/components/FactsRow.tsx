import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { theme } from '@/constants/theme';

interface FactsRowProps {
  temp: number;
  wind: number;
  gust: number;
  roadStatusLabel: string;
  rainInfo: string;
  visibility?: number;
  lowSun?: boolean;
  sunsetTime?: string;
  clothingHint?: string;
}

export function FactsRow({ 
  temp, 
  wind, 
  gust, 
  roadStatusLabel, 
  rainInfo, 
  visibility,
  lowSun,
  sunsetTime,
  clothingHint
}: FactsRowProps) {
  const formatRoadStatus = (status: string) => {
    switch (status) {
      case 'nass':
        return 'Nass';
      case 'teilweise_nass':
        return 'Teilweise nass';
      case 'antrocknend':
        return 'Antrocknend';
      case 'trocken':
        return 'Trocken';
      case 'frost':
        return 'Frostgefahr';
      default:
        return status;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.factsRow}>
        <View style={styles.factChip}>
          <Text style={styles.factIcon}>🌡</Text>
          <Text style={styles.factText}>{temp.toFixed(0)}°C</Text>
        </View>
        
        <View style={styles.factChip}>
          <Text style={styles.factIcon}>💨</Text>
          <Text style={styles.factText}>
            {wind.toFixed(0)} km/h{gust > wind ? ` (Böen ${gust.toFixed(0)})` : ''}
          </Text>
        </View>
        
        <View style={styles.factChip}>
          <Text style={styles.factIcon}>🛣</Text>
          <Text style={styles.factText}>{formatRoadStatus(roadStatusLabel)}</Text>
        </View>
        
        <View style={styles.factChip}>
          <Text style={styles.factIcon}>☔</Text>
          <Text style={styles.factText}>{rainInfo}</Text>
        </View>
        
        {sunsetTime && (
          <View style={styles.factChip}>
            <Text style={styles.factIcon}>🌅</Text>
            <Text style={styles.factText}>Sonnenuntergang {sunsetTime}</Text>
          </View>
        )}
      </View>
      
      {(visibility && visibility < 1000) || lowSun ? (
        <View style={styles.factsRow}>
          {visibility && visibility < 1000 && (
            <View style={[styles.factChip, styles.warningChip]}>
              <Text style={styles.factIcon}>👁</Text>
              <Text style={[styles.factText, styles.warningText]}>
                {visibility}m Sicht
              </Text>
            </View>
          )}
          
          {lowSun && (
            <View style={[styles.factChip, styles.warningChip]}>
              <Text style={styles.factIcon}>☀️</Text>
              <Text style={[styles.factText, styles.warningText]}>
                Tiefe Sonne
              </Text>
            </View>
          )}
        </View>
      ) : null}
      
      {clothingHint && (
        <View style={styles.factsRow}>
          <View style={[styles.factChip, styles.infoChip]}>
            <Text style={styles.factIcon}>👕</Text>
            <Text style={[styles.factText, styles.infoText]}>
              {clothingHint}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.m,
    gap: theme.spacing.xs,
  },
  factsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  factChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.chipBackground,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.sm,
    minHeight: 28,
  },
  warningChip: {
    backgroundColor: 'rgba(255, 193, 7, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.3)',
  },
  infoChip: {
    backgroundColor: 'rgba(33, 150, 243, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(33, 150, 243, 0.3)',
  },
  factIcon: {
    fontSize: 16,
    lineHeight: 20,
  },
  factText: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '500',
  },
  warningText: {
    color: theme.colors.warning,
  },
  infoText: {
    color: theme.colors.primary,
  },

});