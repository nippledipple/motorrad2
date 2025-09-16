import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { 
  CloudRain, 
  Navigation, 
  Trophy,
  ChevronLeft,
  ChevronRight,
  X
} from "lucide-react-native";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type Slide = {
  icon: any;
  title: string;
  description: string;
  color: string;
};

export default function TutorialScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: Slide[] = [
    {
      icon: CloudRain,
      title: t("tutorial.slide1.title"),
      description: t("tutorial.slide1.description"),
      color: theme.colors.primary,
    },
    {
      icon: Navigation,
      title: t("tutorial.slide2.title"),
      description: t("tutorial.slide2.description"),
      color: theme.colors.success,
    },
    {
      icon: Trophy,
      title: t("tutorial.slide3.title"),
      description: t("tutorial.slide3.description"),
      color: theme.colors.warning,
    },
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      router.back();
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleSkip = () => {
    router.back();
  };

  const slide = slides[currentSlide];
  const Icon = slide.icon;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <TouchableOpacity
        style={styles.skipButton}
        onPress={handleSkip}
      >
        <X color={theme.colors.textSecondary} size={24} />
      </TouchableOpacity>

      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.slideContainer}>
          <View style={[styles.iconContainer, { backgroundColor: slide.color + "20" }]}>
            <Icon color={slide.color} size={80} />
          </View>

          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.description}>{slide.description}</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === currentSlide && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>

        <View style={styles.navigationButtons}>
          <TouchableOpacity
            style={[
              styles.navButton,
              currentSlide === 0 && styles.navButtonDisabled,
            ]}
            onPress={handlePrevious}
            disabled={currentSlide === 0}
          >
            <ChevronLeft 
              color={currentSlide === 0 ? theme.colors.border : theme.colors.text} 
              size={24} 
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: slide.color }]}
            onPress={handleNext}
          >
            <Text style={styles.primaryButtonText}>
              {currentSlide === slides.length - 1 
                ? t("buttons.finish") 
                : t("buttons.next")}
            </Text>
            {currentSlide < slides.length - 1 && (
              <ChevronRight color={theme.colors.background} size={20} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  skipButton: {
    position: "absolute",
    top: 60,
    right: theme.spacing.lg,
    zIndex: 10,
    padding: theme.spacing.sm,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xl,
  },
  slideContainer: {
    alignItems: "center",
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing.xl,
  },
  title: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: theme.spacing.lg,
  },
  description: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: theme.spacing.lg,
  },
  footer: {
    paddingHorizontal: theme.spacing.xl,
    paddingBottom: theme.spacing.xl,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.border,
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: theme.colors.primary,
  },
  navigationButtons: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.cardBackground,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  primaryButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
    gap: theme.spacing.xs,
  },
  primaryButtonText: {
    color: theme.colors.background,
    fontSize: 16,
    fontWeight: "600",
  },
});