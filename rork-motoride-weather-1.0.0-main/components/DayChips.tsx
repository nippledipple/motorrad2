import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { theme } from '@/constants/theme';
import { DaySummary } from '@/utils/dayForecast';

interface DayChipsProps {
  days: DaySummary[];
  onSelect?: (day: DaySummary) => void;
}

const getStatusIcon = (label: string) => {
  switch (label) {
    case 'Trocken':
      return '☀️';
    case 'Schauer':
      return '🌦️';
    case 'Regen':
      return '🌧️';
    case 'Schnee':
      return '❄️';
    case 'Frost':
      return '🧊';
    default:
      return '☁️';
  }
};

const getStatusColor = (label: string) => {
  switch (label) {
    case 'Trocken':
      return theme.colors.success;
    case 'Schauer':
      return theme.colors.warning;
    case 'Regen':
      return theme.colors.error;
    case 'Schnee':
    case 'Frost':
      return theme.colors.primary;
    default:
      return theme.colors.textSecondary;
  }
};

function AnimatedDayChip({ day, onSelect, index }: { day: DaySummary; onSelect?: (day: DaySummary) => void; index: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        delay: index * 100,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        delay: index * 100,
        useNativeDriver: true,
      })
    ]).start();
  }, [fadeAnim, slideAnim, index]);
  
  const animatedStyle = {
    opacity: fadeAnim,
    transform: [{ translateY: slideAnim }],
  };
  
  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        style={[styles.chip, { borderColor: getStatusColor(day.label) }]}
        onPress={() => {
          if (day && day.date) {
            onSelect?.(day);
          }
        }}
        activeOpacity={0.7}
      >
        <View style={styles.chipHeader}>
          <Text style={styles.dayLabel}>{day.date}</Text>
          <Text style={styles.statusIcon}>{getStatusIcon(day.label)}</Text>
        </View>
        
        <Text style={[styles.statusLabel, { color: getStatusColor(day.label) }]}>
          {day.label}
        </Text>
        
        <Text style={styles.tempRange}>
          {Math.round(day.tempMin)}°-{Math.round(day.tempMax)}°C
        </Text>
        
        {day.precipHours > 0 && (
          <Text style={styles.note}>
            {day.precipHours}h {day.label === 'Regen' ? 'Regen' : 'Niederschlag'}
          </Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export function DayChips({ days, onSelect }: DayChipsProps) {
  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {days.map((day, index) => (
          <AnimatedDayChip
            key={day.date}
            day={day}
            onSelect={onSelect}
            index={index}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.lg,
  },
  scrollContent: {
    gap: theme.spacing.xs,
    paddingRight: theme.spacing.lg,
  },
  chip: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    minWidth: 95,
    alignItems: 'center',
    height: 68,
  },
  chipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: theme.spacing.xs,
  },
  dayLabel: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  statusIcon: {
    fontSize: 14,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  tempRange: {
    color: theme.colors.textSecondary,
    fontSize: 10,
    marginBottom: theme.spacing.xs,
  },
  note: {
    color: theme.colors.textSecondary,
    fontSize: 9,
    textAlign: 'center',
  },
});