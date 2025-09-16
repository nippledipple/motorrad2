import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { theme } from '@/constants/theme';
import { RouteTypeAdvice, getRouteTypeLabel, getRouteTypeIcon } from '@/utils/routeTypeAdvisor';

interface RouteTypeAdvisorProps {
  advice: RouteTypeAdvice[];
  style?: any;
}

function getAdviceLabelColor(label: RouteTypeAdvice['label']): string {
  switch (label) {
    case 'OK':
      return theme.colors.success;
    case 'Mit Vorsicht':
      return theme.colors.warning;
    case 'Nicht empfohlen':
      return theme.colors.error;
    default:
      return theme.colors.textSecondary;
  }
}

function getTrendIcon(trend?: RouteTypeAdvice['next2h']): string {
  switch (trend) {
    case 'besser':
      return '📈';
    case 'schlechter':
      return '📉';
    case 'ähnlich':
    default:
      return '➡️';
  }
}

export function RouteTypeAdvisor({ advice, style }: RouteTypeAdvisorProps) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>Strecken-Empfehlung</Text>
      
      {advice.map((item) => {
        const labelColor = getAdviceLabelColor(item.label);
        const trendIcon = getTrendIcon(item.next2h);
        
        return (
          <View key={item.type} style={styles.adviceCard}>
            <View style={styles.adviceHeader}>
              <View style={styles.routeTypeInfo}>
                <Text style={styles.routeIcon}>
                  {getRouteTypeIcon(item.type)}
                </Text>
                <Text style={styles.routeLabel}>
                  {getRouteTypeLabel(item.type)}
                </Text>
              </View>
              
              <View style={styles.adviceStatus}>
                <Text style={[styles.adviceLabel, { color: labelColor }]}>
                  {item.label}
                </Text>
                {item.next2h && (
                  <Text style={styles.trendIcon}>
                    {trendIcon}
                  </Text>
                )}
              </View>
            </View>
            
            <Text style={styles.reasonText}>
              {item.reason}
            </Text>
            
            {item.next2h && item.next2h !== 'ähnlich' && (
              <Text style={styles.trendText}>
                Nächste 2h: {item.next2h}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.medium,
  },
  title: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: theme.spacing.md,
  },
  adviceCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  adviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  routeTypeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  routeIcon: {
    fontSize: 16,
  },
  routeLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  adviceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  adviceLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  trendIcon: {
    fontSize: 12,
  },
  reasonText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginBottom: theme.spacing.xs,
  },
  trendText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
  },
});