import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Map, AlertTriangle, CheckCircle, AlertCircle } from "lucide-react-native";
import { RiskBar } from "@/components/RiskBar";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";

interface RoutePreviewProps {
  routeData: {
    segments: Array<{
      riskLevel: "low" | "medium" | "high";
    }>;
    overallRisk: "low" | "medium" | "high";
    overallScore: number;
  };
}

export function RoutePreview({ routeData }: RoutePreviewProps) {
  const getRiskColor = (level: "low" | "medium" | "high") => {
    switch (level) {
      case "low": return theme.colors.success;
      case "medium": return theme.colors.warning;
      case "high": return theme.colors.error;
    }
  };

  const getRiskIcon = (level: "low" | "medium" | "high") => {
    switch (level) {
      case "low": return CheckCircle;
      case "medium": return AlertCircle;
      case "high": return AlertTriangle;
    }
  };

  const getRiskLabel = (score: number) => {
    if (score <= 30) return "Gute bis sehr gute Bedingungen";
    if (score <= 60) return "Mit Vorsicht";
    return "Nicht empfehlenswert";
  };

  const getSafetyPercentage = (score: number) => {
    return Math.round(100 - score);
  };

  const riskCounts = {
    low: routeData.segments.filter(s => s.riskLevel === "low").length,
    medium: routeData.segments.filter(s => s.riskLevel === "medium").length,
    high: routeData.segments.filter(s => s.riskLevel === "high").length,
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Map color={theme.colors.primary} size={24} />
        <Text style={styles.title}>{t("tour.routePreview")}</Text>
      </View>

      <View style={styles.mapPlaceholder}>
        <Text style={styles.mapText}>{t("tour.mapPlaceholder")}</Text>
      </View>

      <View style={styles.scoreSection}>
        <RiskBar score={routeData.overallScore} />
        <Text style={styles.scoreLabel}>{getRiskLabel(routeData.overallScore)}</Text>
        <Text style={styles.scoreSubtext}>
          {getSafetyPercentage(routeData.overallScore)}% gute Bedingungen für diese Route
        </Text>
      </View>

      <View style={styles.legend}>
        <Text style={styles.legendTitle}>{t("tour.riskLegend")}</Text>
        
        <View style={styles.legendItems}>
          {Object.entries(riskCounts).map(([level, count]) => {
            const IconComponent = getRiskIcon(level as any);
            return (
              <View key={level} style={styles.legendItem}>
                <IconComponent color={getRiskColor(level as any)} size={16} />
                <Text style={styles.legendText}>
                  {t(`risk.${level}`)} ({count})
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: theme.spacing.lg,
    marginTop: 0,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.medium,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
    marginLeft: theme.spacing.sm,
  },
  mapPlaceholder: {
    height: 200,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  mapText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  legend: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
  },
  legendTitle: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: theme.spacing.sm,
  },
  legendItems: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginLeft: theme.spacing.xs,
  },
  scoreSection: {
    marginBottom: theme.spacing.lg,
    paddingBottom: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  scoreLabel: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    marginTop: theme.spacing.md,
  },
  scoreSubtext: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    textAlign: "center",
    marginTop: theme.spacing.xs,
  },
});