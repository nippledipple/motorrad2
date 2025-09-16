import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  SafeAreaView,
  Modal,
  FlatList,
  Dimensions,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSequence,
  runOnJS,
  Easing
} from "react-native-reanimated";
import { MotiView } from "moti";
import { 
  Bike, 
  CheckCircle, 
  ArrowRight, 
  ChevronDown, 
  Search,
  Car,
  Mountain,
  Navigation,
  Wind,
  CloudRain,
  Zap
} from "lucide-react-native";
import { useBikes, UIBikeProfile } from "@/store/useBikes";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";
import { 
  getAllManufacturers, 
  getModelsByManufacturer, 
  getCategoryLabel,
  type MotorcycleModel 
} from "@/constants/motorcycles";

type OnboardingStep = "welcome" | "profile" | "disclaimer" | "animation";
type ModalType = "manufacturer" | "model" | null;

const { width: screenWidth } = Dimensions.get('window');

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("welcome");
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const { addBike, setCurrentBike, completeOnboarding } = useBikes();
  
  // Animation values
  const bikePosition = useSharedValue(-200);
  const fadeOpacity = useSharedValue(1);
  
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<MotorcycleModel | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  
  const [bikeData, setBikeData] = useState<Partial<UIBikeProfile>>({
    name: "",
    type: "naked",
    experience: "experienced",
    tireType: "touring",
    hasRainGear: false,
    comfortTempMin: 5,
    comfortTempMax: 30,
    windSensitivity: "medium",
  });

  const bikeTypes = [
    { key: "sportler", label: t("bikeTypes.sport"), icon: Zap },
    { key: "tourer", label: t("bikeTypes.touring"), icon: Navigation },
    { key: "naked", label: t("bikeTypes.naked"), icon: Bike },
    { key: "enduro_gs", label: t("bikeTypes.adventure"), icon: Mountain },
    { key: "cruiser", label: t("bikeTypes.cruiser"), icon: Car },
    { key: "125", label: t("bikeTypes.beginner"), icon: Bike },
  ];

  const experienceLevels = [
    { key: "novice", label: t("experience.beginner"), icon: "🔰" },
    { key: "experienced", label: t("experience.experienced"), icon: "🏆" },
  ];

  const tireTypes = [
    { key: "sport", label: t("tireTypes.sport"), icon: "🏁" },
    { key: "touring", label: t("tireTypes.touring"), icon: "🛣️" },
    { key: "allweather", label: t("tireTypes.allWeather"), icon: "🌦️" },
  ];

  const windSensitivities = [
    { key: "low", label: t("windSensitivity.low"), icon: Wind },
    { key: "medium", label: t("windSensitivity.medium"), icon: Wind },
    { key: "high", label: t("windSensitivity.high"), icon: Wind },
  ];

  const handleNext = () => {
    if (currentStep === "welcome") {
      setCurrentStep("profile");
    } else if (currentStep === "profile") {
      setCurrentStep("disclaimer");
    }
  };

  const manufacturers = useMemo(() => getAllManufacturers(), []);
  
  const availableModels = useMemo(() => {
    if (!selectedManufacturer) return [];
    return getModelsByManufacturer(selectedManufacturer);
  }, [selectedManufacturer]);
  
  const filteredManufacturers = useMemo(() => {
    if (!searchQuery) return manufacturers;
    return manufacturers.filter(m => 
      m.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [manufacturers, searchQuery]);
  
  const filteredModels = useMemo(() => {
    if (!searchQuery) return availableModels;
    return availableModels.filter(m => 
      m.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [availableModels, searchQuery]);
  
  const handleManufacturerSelect = (manufacturer: string) => {
    if (!manufacturer?.trim()) return;
    setSelectedManufacturer(manufacturer.trim());
    setSelectedModel(null);
    setBikeData({ ...bikeData, name: "" });
    setActiveModal(null);
    setSearchQuery("");
  };
  
  const handleModelSelect = (model: MotorcycleModel) => {
    if (!model?.name?.trim()) return;
    setSelectedModel(model);
    const bikeName = `${selectedManufacturer} ${model.name.trim()}`;
    setBikeData({ 
      ...bikeData, 
      name: bikeName,
      type: model.category
    });
    setActiveModal(null);
    setSearchQuery("");
  };

  const handleComplete = async () => {
    if (!disclaimerAccepted || !bikeData.name) return;
    
    setCurrentStep("animation");
    
    // Start bike animation
    bikePosition.value = withSequence(
      withTiming(screenWidth + 100, {
        duration: 2000,
        easing: Easing.out(Easing.quad),
      }),
      withTiming(screenWidth + 200, { duration: 100 })
    );
    
    // Fade out after animation
    setTimeout(() => {
      fadeOpacity.value = withTiming(0, { duration: 500 }, () => {
        runOnJS(finishOnboarding)();
      });
    }, 1800);
  };
  
  const finishOnboarding = async () => {
    const newBike = await addBike(bikeData as Omit<UIBikeProfile, "id">);
    setCurrentBike(newBike.id);
    completeOnboarding();
    router.replace("/(tabs)/home");
  };

  const canProceedFromProfile = selectedManufacturer && selectedModel && bikeData.name && bikeData.name.trim().length > 0;

  // Animation styles
  const bikeAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: bikePosition.value }],
    };
  });
  
  const fadeAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: fadeOpacity.value,
    };
  });

  if (currentStep === "animation") {
    return (
      <Animated.View style={[styles.animationContainer, fadeAnimatedStyle]}>
        <LinearGradient
          colors={[theme.colors.backgroundGradientStart, theme.colors.backgroundGradientEnd]}
          style={StyleSheet.absoluteFillObject}
        />
        <Animated.View style={[styles.animatedBike, bikeAnimatedStyle]}>
          <Bike color={theme.colors.primary} size={60} />
          <View style={styles.dustTrail} />
        </Animated.View>
        <Text style={styles.animationText}>Los geht&apos;s! 🚀</Text>
      </Animated.View>
    );
  }

  if (currentStep === "welcome") {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={[theme.colors.backgroundGradientStart, theme.colors.backgroundGradientEnd]}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.welcomeContainer}>
          <MotiView 
            from={{ scale: 0, opacity: 0, rotate: '-180deg' }}
            animate={{ scale: 1, opacity: 1, rotate: '0deg' }}
            transition={{ 
              type: 'spring',
              damping: 12,
              stiffness: 100
            }}
            style={styles.logoContainer}
          >
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.primary + 'DD']}
              style={styles.heroIllustration}
            >
              <Bike color={theme.colors.background} size={80} />
            </LinearGradient>
          </MotiView>
          
          <MotiView
            from={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'timing', duration: 600, delay: 800 }}
            style={styles.appNameContainer}
          >
            <Text style={styles.appName}>MotoRide</Text>
            <Text style={styles.appTagline}>Sicher unterwegs</Text>
          </MotiView>
          
          <MotiView
            from={{ translateY: 30, opacity: 0 }}
            animate={{ translateY: 0, opacity: 1 }}
            transition={{ type: 'timing', duration: 600, delay: 300 }}
          >
            <Text style={styles.welcomeTitle}>{t("onboarding.welcome.title")}</Text>
            <Text style={styles.welcomeSubtitle}>{t("onboarding.welcome.subtitle")}</Text>
          </MotiView>
          
          <MotiView
            from={{ translateY: 50, opacity: 0 }}
            animate={{ translateY: 0, opacity: 1 }}
            transition={{ type: 'timing', duration: 600, delay: 600 }}
          >
            <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
              <Text style={styles.primaryButtonText}>{t("onboarding.welcome.continue")}</Text>
              <ArrowRight color={theme.colors.background} size={20} />
            </TouchableOpacity>
          </MotiView>
        </View>
      </SafeAreaView>
    );
  }

  if (currentStep === "profile") {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={[theme.colors.backgroundGradientStart, theme.colors.backgroundGradientEnd]}
          style={StyleSheet.absoluteFillObject}
        />
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={styles.progressFill} />
              </View>
              <Text style={styles.progressText}>Profil erstellen</Text>
            </View>
            <Text style={styles.title}>{t("onboarding.profile.title")}</Text>
            <Text style={styles.subtitle}>{t("onboarding.profile.subtitle")}</Text>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.fieldLabel}>Motorrad auswählen</Text>
            
            <TouchableOpacity 
              style={styles.dropdownButton}
              onPress={() => setActiveModal("manufacturer")}
            >
              <Text style={[
                styles.dropdownText,
                !selectedManufacturer && styles.dropdownPlaceholder
              ]}>
                {selectedManufacturer || "Hersteller wählen..."}
              </Text>
              <ChevronDown color={theme.colors.textSecondary} size={20} />
            </TouchableOpacity>
            
            {selectedManufacturer && (
              <TouchableOpacity 
                style={[styles.dropdownButton, styles.dropdownButtonSecondary]}
                onPress={() => setActiveModal("model")}
              >
                <Text style={[
                  styles.dropdownText,
                  !selectedModel && styles.dropdownPlaceholder
                ]}>
                  {selectedModel ? selectedModel.name : "Modell wählen..."}
                </Text>
                <ChevronDown color={theme.colors.textSecondary} size={20} />
              </TouchableOpacity>
            )}
            
            {selectedModel && (
              <View style={styles.selectedBikeInfo}>
                <Text style={styles.selectedBikeName}>
                  {selectedManufacturer} {selectedModel.name}
                </Text>
                <Text style={styles.selectedBikeCategory}>
                  {getCategoryLabel(selectedModel.category)}
                  {selectedModel.displacement && ` • ${selectedModel.displacement}ccm`}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Motorradtyp wählen</Text>
            <View style={styles.cardGrid}>
              {bikeTypes.map((type, index) => {
                const IconComponent = type.icon;
                return (
                  <MotiView
                    key={type.key}
                    from={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'timing', duration: 400, delay: index * 100 }}
                  >
                    <TouchableOpacity
                      style={[
                        styles.selectionCard,
                        bikeData.type === type.key && styles.selectionCardActive,
                      ]}
                      onPress={() => setBikeData({ ...bikeData, type: type.key as any })}
                    >
                      <View style={styles.cardIcon}>
                        <IconComponent 
                          color={bikeData.type === type.key ? theme.colors.primary : theme.colors.textSecondary} 
                          size={32} 
                        />
                      </View>
                      <Text
                        style={[
                          styles.cardLabel,
                          bikeData.type === type.key && styles.cardLabelActive,
                        ]}
                      >
                        {type.label}
                      </Text>
                      {bikeData.type === type.key && (
                        <View style={styles.selectedIndicator} />
                      )}
                    </TouchableOpacity>
                  </MotiView>
                );
              })}
            </View>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Fahrerfahrung</Text>
            <View style={styles.cardRow}>
              {experienceLevels.map((level, index) => (
                <MotiView
                  key={level.key}
                  from={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'timing', duration: 400, delay: index * 150 }}
                  style={{ flex: 1 }}
                >
                  <TouchableOpacity
                    style={[
                      styles.selectionCard,
                      styles.horizontalCard,
                      bikeData.experience === level.key && styles.selectionCardActive,
                    ]}
                    onPress={() => setBikeData({ ...bikeData, experience: level.key as any })}
                  >
                    <Text style={styles.cardEmoji}>{level.icon}</Text>
                    <Text
                      style={[
                        styles.cardLabel,
                        bikeData.experience === level.key && styles.cardLabelActive,
                      ]}
                    >
                      {level.label}
                    </Text>
                    {bikeData.experience === level.key && (
                      <View style={styles.selectedIndicator} />
                    )}
                  </TouchableOpacity>
                </MotiView>
              ))}
            </View>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Reifentyp</Text>
            <View style={styles.cardRow}>
              {tireTypes.map((tire, index) => (
                <MotiView
                  key={tire.key}
                  from={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'timing', duration: 400, delay: index * 150 }}
                  style={{ flex: 1 }}
                >
                  <TouchableOpacity
                    style={[
                      styles.selectionCard,
                      styles.horizontalCard,
                      bikeData.tireType === tire.key && styles.selectionCardActive,
                    ]}
                    onPress={() => setBikeData({ ...bikeData, tireType: tire.key as any })}
                  >
                    <Text style={styles.cardEmoji}>{tire.icon}</Text>
                    <Text
                      style={[
                        styles.cardLabel,
                        bikeData.tireType === tire.key && styles.cardLabelActive,
                      ]}
                    >
                      {tire.label}
                    </Text>
                    {bikeData.tireType === tire.key && (
                      <View style={styles.selectedIndicator} />
                    )}
                  </TouchableOpacity>
                </MotiView>
              ))}
            </View>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Ausrüstung</Text>
            <MotiView
              from={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'timing', duration: 400 }}
            >
              <TouchableOpacity
                style={[
                  styles.selectionCard,
                  styles.equipmentCard,
                  bikeData.hasRainGear && styles.selectionCardActive,
                ]}
                onPress={() => setBikeData({ ...bikeData, hasRainGear: !bikeData.hasRainGear })}
              >
                <View style={styles.equipmentContent}>
                  <CloudRain 
                    color={bikeData.hasRainGear ? theme.colors.primary : theme.colors.textSecondary} 
                    size={24} 
                  />
                  <View style={styles.equipmentText}>
                    <Text style={[
                      styles.cardLabel,
                      bikeData.hasRainGear && styles.cardLabelActive,
                    ]}>
                      {t("onboarding.profile.rainGear")}
                    </Text>
                    <Text style={styles.equipmentDescription}>
                      {t("onboarding.profile.rainGearDesc")}
                    </Text>
                  </View>
                </View>
                {bikeData.hasRainGear && (
                  <View style={styles.selectedIndicator} />
                )}
              </TouchableOpacity>
            </MotiView>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Wind-Empfindlichkeit</Text>
            <View style={styles.cardRow}>
              {windSensitivities.map((sensitivity, index) => {
                const IconComponent = sensitivity.icon;
                const windIntensity = sensitivity.key === 'low' ? 1 : sensitivity.key === 'medium' ? 2 : 3;
                return (
                  <MotiView
                    key={sensitivity.key}
                    from={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'timing', duration: 400, delay: index * 150 }}
                    style={{ flex: 1 }}
                  >
                    <TouchableOpacity
                      style={[
                        styles.selectionCard,
                        styles.horizontalCard,
                        bikeData.windSensitivity === sensitivity.key && styles.selectionCardActive,
                      ]}
                      onPress={() => setBikeData({ ...bikeData, windSensitivity: sensitivity.key as any })}
                    >
                      <View style={styles.windIconContainer}>
                        {Array.from({ length: windIntensity }).map((_, i) => (
                          <IconComponent 
                            key={i}
                            color={bikeData.windSensitivity === sensitivity.key ? theme.colors.primary : theme.colors.textSecondary} 
                            size={16 + i * 2} 
                            style={{ marginLeft: i > 0 ? -8 : 0 }}
                          />
                        ))}
                      </View>
                      <Text
                        style={[
                          styles.cardLabel,
                          styles.windLabel,
                          bikeData.windSensitivity === sensitivity.key && styles.cardLabelActive,
                        ]}
                      >
                        {sensitivity.label}
                      </Text>
                      {bikeData.windSensitivity === sensitivity.key && (
                        <View style={styles.selectedIndicator} />
                      )}
                    </TouchableOpacity>
                  </MotiView>
                );
              })}
            </View>
          </View>

          <MotiView
            from={{ translateY: 50, opacity: 0 }}
            animate={{ translateY: 0, opacity: 1 }}
            transition={{ type: 'timing', duration: 600, delay: 800 }}
          >
            <TouchableOpacity
              style={[styles.primaryButton, styles.stickyButton, !canProceedFromProfile && styles.primaryButtonDisabled]}
              onPress={handleNext}
              disabled={!canProceedFromProfile}
            >
              <Text style={styles.primaryButtonText}>{t("common.continue")}</Text>
              <ArrowRight color={theme.colors.background} size={20} />
            </TouchableOpacity>
          </MotiView>
        </ScrollView>
        
        <Modal
          visible={activeModal !== null}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setActiveModal(null)}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity 
                onPress={() => setActiveModal(null)}
                style={styles.modalCloseButton}
              >
                <Text style={styles.modalCloseText}>Abbrechen</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>
                {activeModal === "manufacturer" ? "Hersteller wählen" : "Modell wählen"}
              </Text>
              <View style={styles.modalCloseButton} />
            </View>
            
            <View style={styles.searchContainer}>
              <Search color={theme.colors.textSecondary} size={20} />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={activeModal === "manufacturer" ? "Hersteller suchen..." : "Modell suchen..."}
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>
            
            {activeModal === "manufacturer" ? (
              <FlatList
                data={filteredManufacturers}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => handleManufacturerSelect(item)}
                  >
                    <Text style={styles.modalItemText}>{item}</Text>
                  </TouchableOpacity>
                )}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <FlatList
                data={filteredModels}
                keyExtractor={(item, index) => `${item.name}-${index}`}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => handleModelSelect(item)}
                  >
                    <View>
                      <Text style={styles.modalItemText}>{item.name}</Text>
                      <Text style={styles.modalItemSubtext}>
                        {getCategoryLabel(item.category)}
                        {item.displacement && ` • ${item.displacement}ccm`}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
                showsVerticalScrollIndicator={false}
              />
            )}
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.backgroundGradientStart, theme.colors.backgroundGradientEnd]}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.disclaimerContainer}>
        <MotiView
          from={{ translateY: -30, opacity: 0 }}
          animate={{ translateY: 0, opacity: 1 }}
          transition={{ type: 'timing', duration: 600 }}
        >
          <Text style={styles.disclaimerTitle}>{t("onboarding.disclaimer.title")}</Text>
        </MotiView>
        
        <MotiView
          from={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'timing', duration: 600, delay: 200 }}
          style={styles.disclaimerScrollContainer}
        >
          <ScrollView 
            style={styles.disclaimerScroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.disclaimerScrollContent}
          >
            <Text style={styles.disclaimerText}>{t("onboarding.disclaimer.text")}</Text>
          </ScrollView>
        </MotiView>
        
        <MotiView
          from={{ translateY: 30, opacity: 0 }}
          animate={{ translateY: 0, opacity: 1 }}
          transition={{ type: 'timing', duration: 600, delay: 400 }}
          style={styles.checkboxContainer}
        >
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setDisclaimerAccepted(!disclaimerAccepted)}
          >
            <View style={[styles.checkbox, disclaimerAccepted && styles.checkboxActive]}>
              {disclaimerAccepted && (
                <CheckCircle color={theme.colors.background} size={16} />
              )}
            </View>
            <Text style={styles.checkboxText}>{t("onboarding.disclaimer.accept")}</Text>
          </TouchableOpacity>
        </MotiView>

        <MotiView
          from={{ translateY: 50, opacity: 0 }}
          animate={{ translateY: 0, opacity: 1 }}
          transition={{ type: 'timing', duration: 600, delay: 600 }}
        >
          <TouchableOpacity
            style={[styles.primaryButton, styles.finalButton, !disclaimerAccepted && styles.primaryButtonDisabled]}
            onPress={handleComplete}
            disabled={!disclaimerAccepted}
          >
            <Text style={styles.primaryButtonText}>Los geht&apos;s 🚀</Text>
          </TouchableOpacity>
        </MotiView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  // Animation styles
  animationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  animatedBike: {
    position: 'absolute',
    top: '50%',
    left: -200,
    zIndex: 2,
  },
  dustTrail: {
    position: 'absolute',
    right: 70,
    top: 20,
    width: 40,
    height: 20,
    backgroundColor: theme.colors.textSecondary,
    opacity: 0.3,
    borderRadius: 10,
  },
  animationText: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 100,
  },
  // Hero illustration
  heroIllustration: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.large,
  },
  // Progress indicator
  progressContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  progressBar: {
    width: 200,
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    marginBottom: theme.spacing.sm,
  },
  progressFill: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
  },
  progressText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  // Section titles
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: theme.spacing.md,
  },
  // Card layouts
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  cardRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  // Selection cards
  selectionCard: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: 14,
    padding: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    minWidth: 140,
    minHeight: 100,
    position: 'relative',
    ...theme.shadows.small,
  },
  selectionCardActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  horizontalCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 80,
  },
  equipmentCard: {
    minHeight: 80,
    alignItems: 'stretch',
  },
  // Card content
  cardIcon: {
    marginBottom: theme.spacing.xs,
  },
  cardLabel: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  cardLabelActive: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  cardEmoji: {
    fontSize: 24,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  // Equipment card specific
  equipmentContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  equipmentText: {
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  equipmentDescription: {
    color: theme.colors.textTertiary,
    fontSize: 12,
    marginTop: theme.spacing.xs,
  },
  // Wind sensitivity specific
  windIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  windLabel: {
    fontSize: 12,
  },
  // Selected indicator
  selectedIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Button variations
  stickyButton: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    ...theme.shadows.medium,
  },
  finalButton: {
    ...theme.shadows.large,
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: theme.spacing.xl,
  },
  logoContainer: {
    marginBottom: theme.spacing.lg,
  },
  appNameContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  appName: {
    color: theme.colors.text,
    fontSize: 36,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  appTagline: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginTop: theme.spacing.xs,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  welcomeTitle: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: theme.spacing.md,
  },
  welcomeSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    textAlign: "center",
    marginBottom: theme.spacing.xl,
    lineHeight: 24,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: 16,
  },
  formSection: {
    margin: theme.spacing.lg,
    marginTop: 0,
  },
  fieldLabel: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: theme.spacing.sm,
  },
  fieldDescription: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginTop: theme.spacing.xs,
  },
  textInput: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    color: theme.colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  optionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
  optionRow: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  optionButton: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center",
    minWidth: 100,
  },
  optionButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  optionButtonText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  optionButtonTextActive: {
    color: theme.colors.background,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchInfo: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.borderRadius.md,
    margin: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  primaryButtonDisabled: {
    backgroundColor: theme.colors.border,
  },
  primaryButtonText: {
    color: theme.colors.background,
    fontSize: 16,
    fontWeight: "600",
  },
  disclaimerContainer: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  disclaimerTitle: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: theme.spacing.lg,
    textAlign: "center",
  },
  disclaimerScrollContainer: {
    flex: 1,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.lg,
    maxHeight: '60%',
  },
  disclaimerScroll: {
    flex: 1,
  },
  disclaimerScrollContent: {
    padding: theme.spacing.lg,
  },
  disclaimerText: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 22,
  },
  checkboxContainer: {
    marginBottom: theme.spacing.lg,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: theme.spacing.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 2,
    borderColor: theme.colors.border,
    marginRight: theme.spacing.md,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  checkboxText: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  dropdownButton: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: theme.spacing.sm,
  },
  dropdownButtonSecondary: {
    marginTop: theme.spacing.sm,
  },
  dropdownText: {
    color: theme.colors.text,
    fontSize: 16,
    flex: 1,
  },
  dropdownPlaceholder: {
    color: theme.colors.textSecondary,
  },
  selectedBikeInfo: {
    backgroundColor: theme.colors.primary + "20",
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginTop: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.primary + "40",
  },
  selectedBikeName: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: theme.spacing.xs,
  },
  selectedBikeCategory: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
  },
  modalCloseButton: {
    width: 80,
  },
  modalCloseText: {
    color: theme.colors.primary,
    fontSize: 16,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.md,
    margin: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  searchInput: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 16,
    paddingVertical: theme.spacing.md,
    paddingLeft: theme.spacing.sm,
  },
  modalItem: {
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalItemText: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
  },
  modalItemSubtext: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginTop: theme.spacing.xs,
  },
});