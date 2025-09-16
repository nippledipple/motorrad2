import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from "react-native";
import { Medal, X } from "lucide-react-native";
import { theme } from "@/constants/theme";
import { Badge } from "@/utils/badgeEngine";

interface BadgeNotificationProps {
  badge: Badge | null;
  onDismiss: () => void;
}

export function BadgeNotification({ badge, onDismiss }: BadgeNotificationProps) {
  const [slideAnim] = useState(new Animated.Value(-100));
  const [opacityAnim] = useState(new Animated.Value(0));

  const handleDismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onDismiss();
    });
  }, [slideAnim, opacityAnim, onDismiss]);

  useEffect(() => {
    if (badge) {
      // Slide in animation
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto dismiss after 4 seconds
      const timer = setTimeout(() => {
        handleDismiss();
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [badge, slideAnim, opacityAnim, handleDismiss]);



  if (!badge) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Medal color={theme.colors.warning} size={24} />
        </View>
        
        <View style={styles.textContainer}>
          <Text style={styles.title}>Neuer Badge freigeschaltet!</Text>
          <Text style={styles.badgeTitle}>{badge.title}</Text>
          <Text style={styles.description}>{badge.description}</Text>
        </View>
        
        <TouchableOpacity style={styles.closeButton} onPress={handleDismiss}>
          <X color={theme.colors.textSecondary} size={20} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 60,
    left: theme.spacing.lg,
    right: theme.spacing.lg,
    zIndex: 1000,
  },
  content: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    ...theme.shadows.large,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.warning,
  },
  iconContainer: {
    marginRight: theme.spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: theme.spacing.xs,
  },
  badgeTitle: {
    color: theme.colors.warning,
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: theme.spacing.xs,
  },
  description: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  closeButton: {
    padding: theme.spacing.xs,
    marginLeft: theme.spacing.sm,
  },
});