import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { AlertTriangle, RefreshCw } from "lucide-react-native";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <AlertTriangle color={theme.colors.error} size={20} />
        <Text style={styles.message}>{message}</Text>
      </View>
      
      {onRetry && (
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <RefreshCw color={theme.colors.error} size={16} />
          <Text style={styles.retryText}>{t("common.retry")}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.error + "20",
    borderColor: theme.colors.error,
    borderWidth: 1,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    margin: theme.spacing.lg,
    marginBottom: 0,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.sm,
  },
  message: {
    color: theme.colors.error,
    fontSize: 14,
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
  },
  retryText: {
    color: theme.colors.error,
    fontSize: 12,
    fontWeight: "500",
    marginLeft: theme.spacing.xs,
  },
});