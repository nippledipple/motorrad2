import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Building2, Trees, Airplay } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { RouteTypeAdvice } from '@/utils/routeTypeAdvisor';

interface RouteTypeStripProps {
  advice: RouteTypeAdvice[];
  onPress?: (type: string) => void;
}

const getRouteIcon = (type: string) => {
  switch (type) {
    case 'city':
      return Building2;
    case 'rural':
      return Trees;
    case 'highway':
      return Airplay;
    default:
      return Building2;
  }
};

const getRouteLabel = (type: string) => {
  switch (type) {
    case 'city':
      return 'Stadt';
    case 'rural':
      return 'Landstraße';
    case 'highway':
      return 'Autobahn';
    default:
      return 'Unbekannt';
  }
};

const getStatusConfig = (label: string) => {
  switch (label) {
    case 'OK':
      return {
        borderColor: 'rgba(46, 125, 50, 0.8)',
        badgeBg: '#2E7D32',
        badgeText: '#C8F7C5',
        statusText: 'OK'
      };
    case 'Mit Vorsicht':
      return {
        borderColor: 'rgba(249, 168, 37, 0.8)',
        badgeBg: '#F9A825',
        badgeText: '#FFF3C0',
        statusText: 'Vorsicht'
      };
    case 'Nicht empfohlen':
      return {
        borderColor: 'rgba(229, 57, 53, 0.8)',
        badgeBg: '#E53935',
        badgeText: '#FFD0CD',
        statusText: 'Nicht'
      };
    default:
      return {
        borderColor: theme.colors.border,
        badgeBg: theme.colors.cardBackground,
        badgeText: theme.colors.textSecondary,
        statusText: label
      };
  }
};

const getTrendIcon = (trend?: string) => {
  switch (trend) {
    case 'besser':
      return '↑';
    case 'schlechter':
      return '↓';
    case 'ähnlich':
    default:
      return '→';
  }
};

const getTrendColor = (trend?: string) => {
  switch (trend) {
    case 'besser':
      return theme.colors.success;
    case 'schlechter':
      return theme.colors.error;
    case 'ähnlich':
    default:
      return '#7F8AA6';
  }
};

export function RouteTypeStrip({ advice, onPress }: RouteTypeStripProps) {
  const screenWidth = Dimensions.get('window').width;
  const cardWidth = Math.min(108, (screenWidth - 48 - 16) / 3);

  return (
    <View style={styles.container}>
      {advice.map((item) => {
        const IconComponent = getRouteIcon(item.type);
        const config = getStatusConfig(item.label);
        
        return (
          <TouchableOpacity
            key={item.type}
            style={[
              styles.card,
              { 
                borderColor: config.borderColor,
                minWidth: cardWidth,
              }
            ]}
            onPress={() => onPress?.(item.type)}
            activeOpacity={0.7}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            accessible={true}
            accessibilityLabel={`${getRouteLabel(item.type)}, ${item.label}, Grund: ${item.reason}, Trend: ${item.next2h || 'ähnlich'}`}
          >
            <View style={styles.cardHeader}>
              <View style={styles.titleRow}>
                <IconComponent 
                  color={theme.colors.textSecondary} 
                  size={20} 
                />
                <Text 
                  style={styles.title}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.92}
                >
                  {getRouteLabel(item.type)}
                </Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: config.badgeBg }]}>
                <Text style={[styles.statusText, { color: config.badgeText }]}>
                  {config.statusText}
                </Text>
              </View>
            </View>
            
            <Text 
              style={styles.reason} 
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.reason}
            </Text>
            
            {item.next2h && (
              <View style={styles.trendRow}>
                <Text style={[styles.trendIcon, { color: getTrendColor(item.next2h) }]}>
                  {getTrendIcon(item.next2h)}
                </Text>
                <Text style={styles.trendLabel}>
                  Nächste 2h: {item.next2h}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: theme.spacing.s,
    paddingHorizontal: theme.spacing.m,
  },
  card: {
    flex: 1,
    minHeight: 96,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.m,
    borderWidth: 1.5,
    padding: theme.spacing.m,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    marginRight: 4,
  },
  title: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 40,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  reason: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 14,
    marginBottom: 2,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendIcon: {
    fontSize: 11,
    fontWeight: '600',
  },
  trendLabel: {
    color: '#7F8AA6',
    fontSize: 11,
  },
});