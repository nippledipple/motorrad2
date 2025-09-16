import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Info, Clock } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { ScoreBar } from '@/components/ScoreBar';

interface RiskSummaryProps {
  score: number;
  label: string;
  shortReason: string;
  alerts?: string[];
  onDetails: () => void;
  onBetterWindow: () => void;
}

export function RiskSummary({ 
  score, 
  label, 
  shortReason, 
  alerts = [],
  onDetails, 
  onBetterWindow 
}: RiskSummaryProps) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.riskBarContainer}>
          <ScoreBar score={score} label={label} shortReason={shortReason} />
        </View>
      
        {alerts.length > 0 && (
          <View style={styles.alertsContainer}>
            {alerts.slice(0, 2).map((alert, index) => (
              <View key={index} style={styles.alertBadge}>
                <Text style={styles.alertText}>{alert}</Text>
              </View>
            ))}
            {alerts.length > 2 && (
              <View style={styles.alertBadge}>
                <Text style={styles.alertText}>+{alerts.length - 2} weitere</Text>
              </View>
            )}
          </View>
        )}
        
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={onDetails}>
            <Info color={theme.colors.primary} size={16} />
            <Text style={styles.buttonText}>Details</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.button} onPress={onBetterWindow}>
            <Clock color={theme.colors.primary} size={16} />
            <Text style={styles.buttonText}>Besseres Zeitfenster</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xs,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: theme.spacing.md,
    ...theme.shadows.medium,
  },
  riskBarContainer: {
    marginBottom: theme.spacing.sm,
  },
  alertsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  alertBadge: {
    backgroundColor: 'rgba(255, 179, 0, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.3)',
  },
  alertText: {
    color: theme.colors.warning,
    fontSize: 12,
    fontWeight: '500',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(33, 150, 243, 0.3)',
    gap: 6,
  },
  buttonText: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
});