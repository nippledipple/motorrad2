import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Animated, LayoutChangeEvent } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "@/constants/theme";

interface ScoreBarProps {
  score: number;
  label?: string;
  shortReason?: string;
}

export function ScoreBar({ score, label, shortReason }: ScoreBarProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: score,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [score]);

  const handleLayout = (event: LayoutChangeEvent) => {
    setBarWidth(event.nativeEvent.layout.width);
  };

  const markerPosition = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: [0, barWidth],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.container}>
      <View style={styles.barContainer} onLayout={handleLayout}>
        <LinearGradient
          colors={["#E53935", "#FFB300", "#2E7D32"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        />
        <Animated.View
          style={[
            styles.markerContainer,
            {
              transform: [{
                translateX: markerPosition,
              }],
            },
          ]}
        >
          <View style={styles.marker} />
        </Animated.View>
      </View>
      <View style={styles.labels}>
        <Text style={styles.labelText}>0</Text>
        <Text style={styles.labelText}>50</Text>
        <Text style={styles.labelText}>100</Text>
      </View>
      {label && (
        <View style={styles.textContainer}>
          <Text style={styles.headline}>Empfehlung: {label}</Text>
          {shortReason && (
            <Text style={styles.subtext} numberOfLines={1} ellipsizeMode="tail">
              {shortReason}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  barContainer: {
    height: 16,
    borderRadius: 10,
    overflow: "visible",
    position: "relative",
    backgroundColor: "rgba(26, 34, 49, 0.5)",
  },
  gradient: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  markerContainer: {
    position: "absolute",
    top: 2,
    left: 0,
    width: 12,
    height: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  marker: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "rgba(11, 15, 22, 0.4)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingHorizontal: 2,
  },
  labelText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: "500",
  },
  textContainer: {
    marginTop: 12,
  },
  headline: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  subtext: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    maxWidth: "100%",
  },
});