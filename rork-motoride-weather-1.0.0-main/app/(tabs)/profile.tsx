import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { 
  Trophy, 
  Award, 
  BarChart3,
  ChevronRight,
  Settings,
  BookOpen,
  Shield,
  FileText,
  Trash2,
  HelpCircle,
  Bike,
  AlertTriangle,
  Phone,
  MapPin,
  Activity,
  Globe
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { theme } from "@/constants/theme";
import { useLevel, getXPForNextLevel } from "@/store/useLevel";
import { useBadges } from "@/store/useBadges";
import { useStats } from "@/store/useStats";
import { useBikes } from "@/store/useBikes";
import ProfileAvatar from "@/components/ProfileAvatar";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { t, getAvailableLanguages } from "@/i18n";
import { useApp } from "@/providers/AppProvider";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { level, xp, riskScore } = useLevel();
  const { badges } = useBadges();
  const { stats } = useStats();
  const { currentBike } = useBikes();
  const { currentLanguage, setLanguage } = useApp();
  const [currentBikeName, setCurrentBikeName] = useState<string>("");

  useEffect(() => {
    if (currentBike) {
      setCurrentBikeName(currentBike.name);
    }
  }, [currentBike]);

  const xpForNext = getXPForNextLevel(level);
  const xpProgress = (xp % xpForNext) / xpForNext;
  const riskLevel = riskScore < 30 ? "Vorsichtig" : 
                    riskScore < 60 ? "Normal" : 
                    "Riskant";
  const riskPercentage = Math.round(100 - riskScore); // Invert: higher score = lower percentage
  const riskColor = riskScore < 30 ? theme.colors.success : 
                    riskScore < 60 ? theme.colors.warning : 
                    theme.colors.error;
  
  const unlockedBadges = badges.filter(b => b.unlockedAt).map(b => b.id);

  const handleLanguageChange = async () => {
    const languages = getAvailableLanguages();
    const currentIndex = languages.findIndex(lang => lang.code === currentLanguage);
    const nextIndex = (currentIndex + 1) % languages.length;
    const nextLanguage = languages[nextIndex].code as 'de' | 'en';
    
    await setLanguage(nextLanguage);
  };

  const handleDeleteAllData = async () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        "Möchtest du wirklich alle deine Daten löschen? Diese Aktion kann nicht rückgängig gemacht werden."
      );
      if (confirmed) {
        const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
        await AsyncStorage.clear();
        router.replace("/onboarding");
      }
    } else {
      Alert.alert(
        "Alle Daten löschen",
        "Möchtest du wirklich alle deine Daten löschen? Diese Aktion kann nicht rückgängig gemacht werden.",
        [
          { text: "Abbrechen", style: "cancel" },
          {
            text: "Löschen",
            style: "destructive",
            onPress: async () => {
              const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
              await AsyncStorage.clear();
              router.replace("/onboarding");
            },
          },
        ]
      );
    }
  };

  const menuItems = [
    {
      icon: Phone,
      title: t("settings.title") === "Settings" ? "SOS & Safety" : "SOS & Sicherheit",
      subtitle: t("settings.title") === "Settings" ? "Emergency contacts and safety features" : "Notfallkontakte und Sicherheitsfunktionen",
      onPress: () => router.push("/sos" as any),
      color: theme.colors.error,
    },
    {
      icon: HelpCircle,
      title: "Smart-Check",
      subtitle: t("settings.title") === "Settings" ? "Detailed daily recommendation" : "Detaillierte Tagesempfehlung",
      onPress: () => router.push("/detail-check"),
      color: theme.colors.primary,
    },
    {
      icon: Bike,
      title: t("bikes.title"),
      subtitle: t("settings.title") === "Settings" ? "Manage your bikes" : "Verwalte deine Bikes",
      onPress: () => router.push("/bikes"),
      color: theme.colors.primary,
    },
    {
      icon: Globe,
      title: t("settings.language"),
      subtitle: `${t("settings.languageDesc")} (${currentLanguage === 'de' ? 'Deutsch' : 'English'})`,
      onPress: handleLanguageChange,
      color: theme.colors.primary,
    },
    {
      icon: Settings,
      title: t("settings.title"),
      subtitle: t("settings.title") === "Settings" ? "Adjust app settings" : "App-Einstellungen anpassen",
      onPress: () => router.push("/settings"),
      color: theme.colors.textSecondary,
    },
    {
      icon: BookOpen,
      title: "Tutorial",
      subtitle: t("settings.title") === "Settings" ? "View instructions again" : "Anleitung erneut ansehen",
      onPress: () => router.push("/tutorial"),
      color: theme.colors.textSecondary,
    },
    {
      icon: Shield,
      title: "Impressum",
      subtitle: t("settings.title") === "Settings" ? "Legal information" : "Rechtliche Informationen",
      onPress: () => router.push("/legal/impressum"),
      color: theme.colors.textSecondary,
    },
    {
      icon: FileText,
      title: t("settings.title") === "Settings" ? "Privacy" : "Datenschutz",
      subtitle: t("settings.title") === "Settings" ? "Privacy policy" : "Datenschutzerklärung",
      onPress: () => router.push("/legal/privacy"),
      color: theme.colors.textSecondary,
    },
    {
      icon: Trash2,
      title: t("settings.title") === "Settings" ? "Delete all data" : "Alle Daten löschen",
      subtitle: t("settings.title") === "Settings" ? "Reset app" : "App zurücksetzen",
      onPress: handleDeleteAllData,
      color: theme.colors.error,
    },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Animated.View 
          entering={FadeInUp.duration(600)}
          style={styles.profileHeader}
        >
          <View style={styles.avatarContainer}>
            <ProfileAvatar size={96} />
          </View>
          <View style={styles.profileInfo}>
            {currentBikeName ? (
              <View style={styles.bikeInfo}>
                <Bike color={theme.colors.primary} size={20} />
                <Text style={styles.bikeName}>{currentBikeName}</Text>
              </View>
            ) : (
              <TouchableOpacity 
                style={styles.addBikeButton}
                onPress={() => router.push("/bikes")}
              >
                <Bike color={theme.colors.textSecondary} size={20} />
                <Text style={styles.addBikeText}>Motorrad hinzufügen</Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        {/* Level & Risiko */}
        <Animated.View 
          entering={FadeInDown.delay(100).duration(600)}
          style={styles.levelCard}
        >
          <View style={styles.levelHeader}>
            <Trophy color={theme.colors.primary} size={24} />
            <Text style={styles.levelTitle}>Level {level}</Text>
          </View>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[styles.progressFill, { width: `${xpProgress * 100}%` }]} 
              />
            </View>
            <Text style={styles.xpText}>
              {xp} / {xpForNext} XP
            </Text>
          </View>

          <View style={styles.riskContainer}>
            <View style={styles.riskHeader}>
              <AlertTriangle color={riskColor} size={20} />
              <Text style={styles.riskLabel}>Risiko-Verhalten</Text>
            </View>
            <View style={styles.riskBar}>
              <View 
                style={[
                  styles.riskFill, 
                  { 
                    width: `${riskScore}%`,
                    backgroundColor: riskColor 
                  }
                ]} 
              />
            </View>
            <Text style={[styles.riskText, { color: riskColor }]}>
              {riskPercentage}% - {riskLevel}
            </Text>
          </View>
        </Animated.View>

        {/* Statistiken */}
        <Animated.View 
          entering={FadeInDown.delay(200).duration(600)}
          style={styles.statsCard}
        >
          <View style={styles.statsHeader}>
            <BarChart3 color={theme.colors.primary} size={24} />
            <Text style={styles.statsTitle}>Statistiken</Text>
          </View>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.totalKm}</Text>
              <Text style={styles.statLabel}>km geprüft</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.totalRoutes}</Text>
              <Text style={styles.statLabel}>Touren</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{unlockedBadges.length}</Text>
              <Text style={styles.statLabel}>Badges</Text>
            </View>
          </View>
        </Animated.View>

        {/* Badges */}
        <Animated.View 
          entering={FadeInDown.delay(300).duration(600)}
          style={styles.badgesCard}
        >
          <View style={styles.badgesHeader}>
            <Award color={theme.colors.primary} size={24} />
            <Text style={styles.badgesTitle}>Badges</Text>
          </View>
          
          <View style={styles.badgesGrid}>
            {badges.map((badge) => {
              const isUnlocked = unlockedBadges.includes(badge.id);
              return (
                <View 
                  key={badge.id} 
                  style={[
                    styles.badge,
                    !isUnlocked && styles.badgeLocked
                  ]}
                >
                  <Text style={styles.badgeIcon}>{badge.emoji}</Text>
                  <Text style={[
                    styles.badgeName,
                    !isUnlocked && styles.badgeNameLocked
                  ]}>
                    {badge.title}
                  </Text>
                </View>
              );
            })}
          </View>
        </Animated.View>

        {/* Menü */}
        <View style={styles.menuSection}>
          <Text style={styles.menuTitle}>{t("settings.title") === "Settings" ? "More" : "Mehr"}</Text>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.title}
                style={styles.menuItem}
                onPress={item.onPress}
              >
                <Icon color={item.color} size={20} />
                <View style={styles.menuContent}>
                  <Text style={styles.menuItemTitle}>{item.title}</Text>
                  <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
                </View>
                <ChevronRight color={theme.colors.textSecondary} size={20} />
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  profileHeader: {
    alignItems: "center",
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  avatarContainer: {
    marginBottom: theme.spacing.m,
  },
  profileInfo: {
    alignItems: "center",
  },
  profileName: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: "600",
    marginBottom: theme.spacing.xs,
  },
  bikeInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.cardBackground,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.m,
  },
  bikeName: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
    marginLeft: theme.spacing.xs,
  },
  addBikeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.cardBackground,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: "dashed" as const,
  },
  addBikeText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginLeft: theme.spacing.xs,
  },
  levelCard: {
    marginHorizontal: theme.spacing.m,
    marginBottom: theme.spacing.m,
    padding: theme.spacing.m,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.m,
    ...theme.shadows.medium,
  },
  levelHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  levelTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "600",
    marginLeft: theme.spacing.sm,
  },
  progressContainer: {
    marginBottom: theme.spacing.lg,
  },
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: theme.spacing.xs,
  },
  progressFill: {
    height: "100%",
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
  },
  xpText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    textAlign: "right",
  },
  riskContainer: {
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  riskHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.sm,
  },
  riskLabel: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
    marginLeft: theme.spacing.sm,
  },
  riskBar: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: theme.spacing.xs,
  },
  riskFill: {
    height: "100%",
    borderRadius: 3,
  },
  riskText: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "right",
  },
  statsCard: {
    marginHorizontal: theme.spacing.m,
    marginBottom: theme.spacing.m,
    padding: theme.spacing.m,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.m,
    ...theme.shadows.medium,
  },
  statsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  statsTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "600",
    marginLeft: theme.spacing.sm,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    color: theme.colors.primary,
    fontSize: 28,
    fontWeight: "bold",
  },
  statLabel: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginTop: theme.spacing.xs,
  },
  badgesCard: {
    marginHorizontal: theme.spacing.m,
    marginBottom: theme.spacing.m,
    padding: theme.spacing.m,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.m,
    ...theme.shadows.medium,
  },
  badgesHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  badgesTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "600",
    marginLeft: theme.spacing.sm,
  },
  badgesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
  badge: {
    width: 90,
    height: 90,
    padding: theme.spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  badgeLocked: {
    borderColor: theme.colors.border,
    opacity: 0.5,
  },
  badgeIcon: {
    fontSize: 32,
    marginBottom: theme.spacing.xs,
  },
  badgeName: {
    color: theme.colors.text,
    fontSize: 11,
    textAlign: "center",
    fontWeight: "500",
  },
  badgeNameLocked: {
    color: theme.colors.textSecondary,
  },
  bottomSpacer: {
    height: 100,
  },
  menuSection: {
    margin: theme.spacing.lg,
    marginTop: 0,
  },
  menuTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "600",
    marginBottom: theme.spacing.md,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: theme.spacing.md,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.small,
  },
  menuContent: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  menuItemTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
  },
  menuItemSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginTop: 2,
  },
});