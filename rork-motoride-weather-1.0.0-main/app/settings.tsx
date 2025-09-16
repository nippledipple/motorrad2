import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, AlertTriangle, Info } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useSettings } from "@/store/useSettings";
import { hazardService } from "@/services/hazardService";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    ridingStyleOffset,
    setRidingStyleOffset,
    windWarning,
    setWindWarning,
    stormWarning,
    setStormWarning,
    coldWarning,
    setColdWarning,
  } = useSettings();
  
  const [hazardWarningsEnabled, setHazardWarningsEnabled] = React.useState(false);
  
  React.useEffect(() => {
    const loadHazardSettings = async () => {
      const enabled = await hazardService.isEnabled();
      setHazardWarningsEnabled(enabled);
    };
    loadHazardSettings();
  }, []);
  
  const handleHazardWarningToggle = async (enabled: boolean) => {
    setHazardWarningsEnabled(enabled);
    await hazardService.setEnabled(enabled);
  };

  const drivingStyleLabels = [
    { value: -10, label: t("drivingStyle.defensive") },
    { value: 0, label: t("drivingStyle.normal") },
    { value: 10, label: t("drivingStyle.sporty") },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft color={theme.colors.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.title}>{t("settings.title")}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("settings.drivingStyle")}</Text>
          <Text style={styles.sectionSubtitle}>{t("settings.drivingStyleSubtitle")}</Text>
          
          <View style={styles.sliderContainer}>
            {drivingStyleLabels.map((style) => (
              <TouchableOpacity
                key={style.value}
                style={[
                  styles.styleOption,
                  ridingStyleOffset === style.value && styles.styleOptionActive,
                ]}
                onPress={() => setRidingStyleOffset(style.value)}
              >
                <Text
                  style={[
                    styles.styleOptionText,
                    ridingStyleOffset === style.value && styles.styleOptionTextActive,
                  ]}
                >
                  {style.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t("settings.warnings")}</Text>
          <Text style={styles.sectionSubtitle}>{t("settings.warningsSubtitle")}</Text>
          
          <View style={styles.warningItem}>
            <View style={styles.warningInfo}>
              <Text style={styles.warningLabel}>{t("settings.windWarning")}</Text>
              <Text style={styles.warningDescription}>{t("settings.windWarningDesc")}</Text>
            </View>
            <Switch
              value={windWarning}
              onValueChange={setWindWarning}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={theme.colors.background}
            />
          </View>

          <View style={styles.warningItem}>
            <View style={styles.warningInfo}>
              <Text style={styles.warningLabel}>{t("settings.stormWarning")}</Text>
              <Text style={styles.warningDescription}>{t("settings.stormWarningDesc")}</Text>
            </View>
            <Switch
              value={stormWarning}
              onValueChange={setStormWarning}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={theme.colors.background}
            />
          </View>

          <View style={styles.warningItem}>
            <View style={styles.warningInfo}>
              <Text style={styles.warningLabel}>{t("settings.coldWarning")}</Text>
              <Text style={styles.warningDescription}>{t("settings.coldWarningDesc")}</Text>
            </View>
            <Switch
              value={coldWarning}
              onValueChange={setColdWarning}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={theme.colors.background}
            />
          </View>
          
          <View style={styles.warningItem}>
            <View style={styles.warningInfo}>
              <Text style={styles.warningLabel}>Live-Gefahrenhinweise (Beta)</Text>
              <Text style={styles.warningDescription}>Zeigt Warnungen vor Ölspuren, Kies und Baustellen auf der Route</Text>
            </View>
            <Switch
              value={hazardWarningsEnabled}
              onValueChange={handleHazardWarningToggle}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={theme.colors.background}
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.disclaimerButton}
          onPress={() => {}}
        >
          <AlertTriangle color={theme.colors.warning} size={20} />
          <Text style={styles.disclaimerButtonText}>{t("settings.disclaimer")}</Text>
          <Info color={theme.colors.textSecondary} size={16} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  backButton: {
    padding: theme.spacing.sm,
  },
  title: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: "bold",
    flex: 1,
    textAlign: "center",
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    margin: theme.spacing.lg,
    marginTop: 0,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.medium,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: theme.spacing.xs,
  },
  sectionSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginBottom: theme.spacing.lg,
  },
  sliderContainer: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  styleOption: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center",
  },
  styleOptionActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  styleOptionText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  styleOptionTextActive: {
    color: theme.colors.background,
  },
  warningItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  warningInfo: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  warningLabel: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
    marginBottom: theme.spacing.xs,
  },
  warningDescription: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  disclaimerButton: {
    flexDirection: "row",
    alignItems: "center",
    margin: theme.spacing.lg,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.warning,
    ...theme.shadows.medium,
  },
  disclaimerButtonText: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
    marginLeft: theme.spacing.md,
    marginRight: theme.spacing.md,
  },
});