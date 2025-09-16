import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Clock, AlertTriangle, CheckCircle, AlertCircle } from "lucide-react-native";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";

interface Segment {
  id: string;
  eta: string;
  distance: string;
  riskLevel: "low" | "medium" | "high";
  reason: string;
  warnings?: string[];
}

interface SegmentListProps {
  segments: Segment[];
  onAlternativeTime: () => void;
}

export function SegmentList({ segments, onAlternativeTime }: SegmentListProps) {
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

  const getRiskLabel = (level: "low" | "medium" | "high") => {
    return t(`risk.${level}`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t("tour.segments")}</Text>
      
      {segments.map((segment, index) => {
        const IconComponent = getRiskIcon(segment.riskLevel);
        const riskColor = getRiskColor(segment.riskLevel);
        
        return (
          <View key={segment.id} style={styles.segmentItem}>
            <View style={styles.segmentHeader}>
              <View style={styles.segmentInfo}>
                <Text style={styles.segmentNumber}>{index + 1}</Text>
                <View style={styles.segmentDetails}>
                  <Text style={styles.etaText}>{segment.eta}</Text>
                  <Text style={styles.distanceText}>{segment.distance}</Text>
                </View>
              </View>
              
              <View style={styles.riskIndicator}>
                <IconComponent color={riskColor} size={20} />
                <Text style={[styles.riskLabel, { color: riskColor }]}>
                  {getRiskLabel(segment.riskLevel)}
                </Text>
              </View>
            </View>
            
            <Text style={styles.reasonText}>{segment.reason}</Text>
            
            {segment.warnings && segment.warnings.length > 0 && (
              <View style={styles.warningsContainer}>
                {segment.warnings.map((warning, warningIndex) => (
                  <Text key={warningIndex} style={styles.warningText}>
                    ⚠️ {warning}
                  </Text>
                ))}
              </View>
            )}
          </View>
        );
      })}

      <TouchableOpacity style={styles.alternativeButton} onPress={onAlternativeTime}>
        <Clock color={theme.colors.primary} size={20} />
        <Text style={styles.alternativeButtonText}>{t("tour.findAlternativeTime")}</Text>
      </TouchableOpacity>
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
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: theme.spacing.lg,
  },
  segmentItem: {
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  segmentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.sm,
  },
  segmentInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  segmentNumber: {
    color: theme.colors.background,
    backgroundColor: theme.colors.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: "center",
    lineHeight: 24,
    fontSize: 12,
    fontWeight: "600",
    marginRight: theme.spacing.md,
  },
  segmentDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
  },
  etaText: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
  },
  distanceText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  riskIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },
  riskLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginLeft: theme.spacing.xs,
  },
  reasonText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginLeft: 40,
  },
  alternativeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.background,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    gap: theme.spacing.sm,
  },
  alternativeButtonText: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: "500",
  },
  warningsContainer: {
    marginTop: theme.spacing.sm,
    marginLeft: 40,
    gap: theme.spacing.xs,
  },
  warningText: {
    color: theme.colors.warning,
    fontSize: 12,
    fontWeight: "500",
  },
});