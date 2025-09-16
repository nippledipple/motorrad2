import React from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Pressable,
} from "react-native";
import { X, Clock, TrendingUp } from "lucide-react-native";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";

interface TimeWindow {
  time: string;
  score: number;
  reason: string;
}

interface TimeWindowListProps {
  visible: boolean;
  onClose: () => void;
  timeWindows: TimeWindow[];
}

export function TimeWindowList({ visible, onClose, timeWindows }: TimeWindowListProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return theme.colors.success;
    if (score >= 60) return theme.colors.warning;
    return theme.colors.error;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t("timeWindows.betterTimes")}</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X color={theme.colors.text} size={24} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.subtitle}>{t("timeWindows.subtitle")}</Text>
          
          {timeWindows.map((window, index) => (
            <TouchableOpacity key={index} style={styles.timeWindowItem}>
              <View style={styles.timeWindowHeader}>
                <View style={styles.timeInfo}>
                  <Clock color={theme.colors.primary} size={20} />
                  <Text style={styles.timeText}>{window.time}</Text>
                </View>
                
                <View style={styles.scoreContainer}>
                  <TrendingUp color={getScoreColor(window.score)} size={16} />
                  <Text style={[styles.scoreText, { color: getScoreColor(window.score) }]}>
                    {window.score}/100
                  </Text>
                </View>
              </View>
              
              <Text style={styles.reasonText}>{window.reason}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "600",
  },
  closeButton: {
    padding: theme.spacing.sm,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    marginBottom: theme.spacing.lg,
    textAlign: "center",
  },
  timeWindowItem: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadows.medium,
  },
  timeWindowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.sm,
  },
  timeInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeText: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
    marginLeft: theme.spacing.sm,
  },
  scoreContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  scoreText: {
    fontSize: 16,
    fontWeight: "600",
    marginLeft: theme.spacing.xs,
  },
  reasonText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
});