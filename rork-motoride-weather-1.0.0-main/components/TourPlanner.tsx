import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
} from "react-native";
import { MapPin, Navigation, Clock, Search } from "lucide-react-native";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";
import Animated, { FadeInDown } from "react-native-reanimated";

interface TourPlannerProps {
  onRouteCheck: (data: any) => void;
  loading: boolean;
}

export function TourPlanner({ onRouteCheck, loading }: TourPlannerProps) {
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [startAddress, setStartAddress] = useState("");
  const [destination, setDestination] = useState("");
  const [departureTime, setDepartureTime] = useState("Jetzt");

  const handleRouteCheck = () => {
    if (!destination.trim()) return;
    
    onRouteCheck({
      start: useCurrentLocation ? "current" : startAddress,
      destination,
      departureTime,
    });
  };

  const canCheckRoute = destination.trim().length > 0 && (useCurrentLocation || startAddress.trim().length > 0);

  return (
    <Animated.View 
      entering={FadeInDown.duration(600)}
      style={styles.container}
    >
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>{t("tour.start")}</Text>
        
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t("tour.useCurrentLocation")}</Text>
          <Switch
            value={useCurrentLocation}
            onValueChange={setUseCurrentLocation}
            trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            thumbColor={theme.colors.background}
          />
        </View>

        {!useCurrentLocation && (
          <View style={styles.inputContainer}>
            <MapPin color={theme.colors.textSecondary} size={20} />
            <TextInput
              style={styles.textInput}
              value={startAddress}
              onChangeText={setStartAddress}
              placeholder={t("tour.startAddressPlaceholder")}
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>
        )}
      </View>

      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>{t("tour.destination")}</Text>
        <View style={styles.inputContainer}>
          <Navigation color={theme.colors.textSecondary} size={20} />
          <TextInput
            style={styles.textInput}
            value={destination}
            onChangeText={setDestination}
            placeholder={t("tour.destinationPlaceholder")}
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>
      </View>

      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>{t("tour.departureTime")}</Text>
        <TouchableOpacity style={styles.timeButton}>
          <Clock color={theme.colors.textSecondary} size={20} />
          <Text style={styles.timeButtonText}>{departureTime}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.checkButton, !canCheckRoute && styles.checkButtonDisabled]}
        onPress={handleRouteCheck}
        disabled={!canCheckRoute || loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color={theme.colors.white} size="small" />
        ) : (
          <Search color={theme.colors.white} size={20} />
        )}
        <Text style={styles.checkButtonText}>
          {loading ? t("tour.checking") : t("tour.checkRoute")}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: theme.spacing.lg,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.medium,
  },
  formSection: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: theme.spacing.md,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  switchLabel: {
    color: theme.colors.text,
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    minHeight: 52,
  },
  textInput: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 16,
    marginLeft: theme.spacing.sm,
  },
  timeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    minHeight: 52,
  },
  timeButtonText: {
    color: theme.colors.text,
    fontSize: 16,
    marginLeft: theme.spacing.sm,
  },
  checkButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primary,
    paddingVertical: 18,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.sm,
    ...theme.shadows.medium,
    minHeight: 56,
  },
  checkButtonDisabled: {
    backgroundColor: theme.colors.border,
  },
  checkButtonText: {
    color: theme.colors.white,
    fontSize: 17,
    fontWeight: "600",
  },
});