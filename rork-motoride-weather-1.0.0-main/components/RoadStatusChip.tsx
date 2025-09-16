import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Droplets, Sun, CloudRain, Snowflake } from "lucide-react-native";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";

interface RoadStatusChipProps {
  status: "nass" | "teilweise_nass" | "antrocknend" | "trocken" | "frost";
}

export function RoadStatusChip({ status }: RoadStatusChipProps) {
  const getStatusConfig = () => {
    switch (status) {
      case "nass":
        return {
          label: t("roadStatus.wet"),
          icon: CloudRain,
          backgroundColor: theme.colors.error,
          color: theme.colors.background,
        };
      case "teilweise_nass":
        return {
          label: "Teilweise nass",
          icon: Droplets,
          backgroundColor: "#FF9800",
          color: theme.colors.background,
        };
      case "antrocknend":
        return {
          label: t("roadStatus.drying"),
          icon: Droplets,
          backgroundColor: theme.colors.warning,
          color: theme.colors.background,
        };
      case "trocken":
        return {
          label: t("roadStatus.dry"),
          icon: Sun,
          backgroundColor: theme.colors.success,
          color: theme.colors.background,
        };
      case "frost":
      default:
        return {
          label: t("roadStatus.frost"),
          icon: Snowflake,
          backgroundColor: "#4FC3F7",
          color: theme.colors.background,
        };
    }
  };

  const config = getStatusConfig();
  const IconComponent = config.icon;

  return (
    <View style={[styles.container, { backgroundColor: config.backgroundColor }]}>
      <IconComponent color={config.color} size={16} />
      <Text style={[styles.text, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: theme.spacing.xs,
  },
});