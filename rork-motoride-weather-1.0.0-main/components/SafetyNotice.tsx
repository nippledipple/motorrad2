import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '@/constants/theme';
import { t } from '@/i18n';

export function SafetyNotice() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{t('onboarding.disclaimer.homeNotice')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: 10,
    padding: 12,
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.warning + '30',
  },
  text: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
});