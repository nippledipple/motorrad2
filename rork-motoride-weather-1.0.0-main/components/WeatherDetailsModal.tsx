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
import { X, Thermometer, Wind, CloudRain } from "lucide-react-native";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";

interface WeatherDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  weatherData: any;
}

export function WeatherDetailsModal({ visible, onClose, weatherData }: WeatherDetailsModalProps) {
  const mockData = {
    current: {
      temperature: 18,
      windSpeed: 12,
      precipitation: 0.2,
      humidity: 65,
    },
    forecast: [
      { time: "14:00", temp: 18, wind: 12, rain: 0.2 },
      { time: "15:00", temp: 19, wind: 15, rain: 0.0 },
      { time: "16:00", temp: 20, wind: 18, rain: 0.0 },
      { time: "17:00", temp: 19, wind: 16, rain: 0.1 },
    ],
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
          <Text style={styles.title}>{t("weather.details")}</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X color={theme.colors.text} size={24} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.currentSection}>
            <Text style={styles.sectionTitle}>{t("weather.current")}</Text>
            
            <View style={styles.currentGrid}>
              <View style={styles.currentItem}>
                <Thermometer color={theme.colors.primary} size={24} />
                <Text style={styles.currentValue}>{mockData.current.temperature}°C</Text>
                <Text style={styles.currentLabel}>{t("weather.temperature")}</Text>
              </View>
              
              <View style={styles.currentItem}>
                <Wind color={theme.colors.primary} size={24} />
                <Text style={styles.currentValue}>{mockData.current.windSpeed} km/h</Text>
                <Text style={styles.currentLabel}>{t("weather.wind")}</Text>
              </View>
              
              <View style={styles.currentItem}>
                <CloudRain color={theme.colors.primary} size={24} />
                <Text style={styles.currentValue}>{mockData.current.precipitation} mm</Text>
                <Text style={styles.currentLabel}>{t("weather.rain")}</Text>
              </View>
            </View>
          </View>

          <View style={styles.forecastSection}>
            <Text style={styles.sectionTitle}>{t("weather.forecast3h")}</Text>
            
            {mockData.forecast.map((item, index) => (
              <View key={index} style={styles.forecastItem}>
                <Text style={styles.forecastTime}>{item.time}</Text>
                <View style={styles.forecastValues}>
                  <Text style={styles.forecastValue}>{item.temp}°C</Text>
                  <Text style={styles.forecastValue}>{item.wind} km/h</Text>
                  <Text style={styles.forecastValue}>{item.rain} mm</Text>
                </View>
              </View>
            ))}
          </View>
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
  currentSection: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: theme.spacing.lg,
  },
  currentGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  currentItem: {
    alignItems: "center",
    flex: 1,
  },
  currentValue: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  currentLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  forecastSection: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
  },
  forecastItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  forecastTime: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
    width: 60,
  },
  forecastValues: {
    flexDirection: "row",
    flex: 1,
    justifyContent: "space-around",
  },
  forecastValue: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    textAlign: "center",
    minWidth: 50,
  },
});