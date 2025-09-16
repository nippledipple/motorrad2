import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "@/constants/theme";

export function Skeleton() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.locationSkeleton} />
        <View style={styles.chipsSkeleton} />
      </View>
      
      <View style={styles.mainCard}>
        <View style={styles.statusSkeleton} />
        <View style={styles.barSkeleton} />
        <View style={styles.textSkeleton} />
        <View style={styles.reasonsSkeleton} />
        <View style={styles.buttonsSkeleton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: theme.spacing.lg,
  },
  locationSkeleton: {
    height: 16,
    width: 120,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.md,
  },
  chipsSkeleton: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  mainCard: {
    margin: theme.spacing.lg,
    marginTop: 0,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
  },
  statusSkeleton: {
    height: 32,
    width: 100,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.full,
    marginBottom: theme.spacing.lg,
  },
  barSkeleton: {
    height: 20,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.full,
    marginBottom: theme.spacing.lg,
  },
  textSkeleton: {
    height: 16,
    width: "60%",
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.lg,
    alignSelf: "center",
  },
  reasonsSkeleton: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  buttonsSkeleton: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },
});