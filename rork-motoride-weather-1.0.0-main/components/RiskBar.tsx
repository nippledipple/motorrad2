import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "@/constants/theme";

interface RiskBarProps {
  score: number;
  height?: number;
}

export function RiskBar({ score, height = 20 }: RiskBarProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: score,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [score]);

  const markerPosition = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.container}>
      <View style={[styles.barContainer, { height }]}>
        <LinearGradient
          colors={["#F44336", "#FFC107", "#4CAF50"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.gradient, { height }]}
        />
        <Animated.View
          style={[
            styles.marker,
            {
              left: markerPosition,
              height: height + 8,
              top: -4,
            },
          ]}
        />
      </View>
      <View style={styles.labels}>
        <Text style={styles.labelText}>0</Text>
        <Text style={styles.labelText}>50</Text>
        <Text style={styles.labelText}>100</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  barContainer: {
    position: "relative",
    borderRadius: theme.borderRadius.full,
    overflow: "hidden",
    marginBottom: theme.spacing.sm,
  },
  gradient: {
    width: "100%",
    borderRadius: theme.borderRadius.full,
  },
  marker: {
    position: "absolute",
    width: 4,
    backgroundColor: theme.colors.text,
    borderRadius: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  labelText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
});