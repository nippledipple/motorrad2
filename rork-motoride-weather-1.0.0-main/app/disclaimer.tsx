import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { MotiView } from "moti";
import { CheckCircle, AlertTriangle } from "lucide-react-native";

import { theme } from "@/constants/theme";
import { t } from "@/i18n";
import { useApp } from "@/providers/AppProvider";

export default function DisclaimerScreen() {
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setSafetyAccepted } = useApp();

  const handleAccept = async () => {
    if (!accepted) return;
    
    setLoading(true);
    try {
      await setSafetyAccepted(true);
      router.replace('/(tabs)/home');
    } catch (error) {
      console.error('Failed to save safety acceptance:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.backgroundGradientStart, theme.colors.backgroundGradientEnd]}
        style={StyleSheet.absoluteFillObject}
      />
      
      <View style={styles.content}>
        <MotiView
          from={{ translateY: -30, opacity: 0 }}
          animate={{ translateY: 0, opacity: 1 }}
          transition={{ type: 'timing', duration: 600 }}
          style={styles.headerContainer}
        >
          <View style={styles.iconContainer}>
            <AlertTriangle color={theme.colors.warning} size={48} />
          </View>
          <Text style={styles.title}>{t("onboarding.disclaimer.title")}</Text>
        </MotiView>
        
        <MotiView
          from={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'timing', duration: 600, delay: 200 }}
          style={styles.textContainer}
        >
          <ScrollView 
            style={styles.textScroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.textScrollContent}
          >
            <Text style={styles.disclaimerText}>{t("onboarding.disclaimer.text")}</Text>
          </ScrollView>
        </MotiView>
        
        <MotiView
          from={{ translateY: 30, opacity: 0 }}
          animate={{ translateY: 0, opacity: 1 }}
          transition={{ type: 'timing', duration: 600, delay: 400 }}
          style={styles.checkboxContainer}
        >
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setAccepted(!accepted)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, accepted && styles.checkboxActive]}>
              {accepted && (
                <CheckCircle color={theme.colors.background} size={16} />
              )}
            </View>
            <Text style={styles.checkboxText}>{t("onboarding.disclaimer.accept")}</Text>
          </TouchableOpacity>
        </MotiView>

        <MotiView
          from={{ translateY: 50, opacity: 0 }}
          animate={{ translateY: 0, opacity: 1 }}
          transition={{ type: 'timing', duration: 600, delay: 600 }}
        >
          <TouchableOpacity
            style={[styles.acceptButton, !accepted && styles.acceptButtonDisabled]}
            onPress={handleAccept}
            disabled={!accepted || loading}
            activeOpacity={0.8}
          >
            <Text style={styles.acceptButtonText}>
              {loading ? "..." : t("onboarding.disclaimer.start")}
            </Text>
          </TouchableOpacity>
        </MotiView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.warning + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    borderWidth: 2,
    borderColor: theme.colors.warning + '40',
  },
  title: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  textContainer: {
    flex: 1,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.lg,
    maxHeight: '50%',
    ...theme.shadows.medium,
  },
  textScroll: {
    flex: 1,
  },
  textScrollContent: {
    padding: theme.spacing.lg,
  },
  disclaimerText: {
    color: theme.colors.text,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'left',
  },
  checkboxContainer: {
    marginBottom: theme.spacing.lg,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: theme.spacing.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 2,
    borderColor: theme.colors.border,
    marginRight: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  checkboxText: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 16,
    lineHeight: 22,
  },
  acceptButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    ...theme.shadows.large,
  },
  acceptButtonDisabled: {
    backgroundColor: theme.colors.border,
  },
  acceptButtonText: {
    color: theme.colors.background,
    fontSize: 18,
    fontWeight: '600',
  },
});