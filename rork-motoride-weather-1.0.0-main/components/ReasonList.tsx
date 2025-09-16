import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { AlertTriangle } from "lucide-react-native";
import { theme } from "@/constants/theme";

interface ReasonListProps {
  reasons: string[];
  maxReasons?: number;
}

export function ReasonList({ reasons, maxReasons = 3 }: ReasonListProps) {
  const displayReasons = reasons.slice(0, maxReasons);

  return (
    <View style={styles.container}>
      {displayReasons.map((reason, index) => (
        <View key={index} style={styles.reasonItem}>
          <AlertTriangle color={theme.colors.warning} size={16} />
          <Text style={styles.reasonText}>{reason}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.sm,
  },
  reasonItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  reasonText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
});