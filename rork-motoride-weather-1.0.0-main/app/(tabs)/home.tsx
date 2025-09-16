import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MapPin, Phone } from "lucide-react-native";
import { useRouter } from "expo-router";
import { GoodMorningBanner } from "@/components/GoodMorningBanner";
import { RouteTypeStrip } from "@/components/RouteTypeStrip";
import { FactsRow } from "@/components/FactsRow";
import { RiskSummary } from "@/components/RiskSummary";
import { DayChips } from "@/components/DayChips";
import { SafetyNotice } from "@/components/SafetyNotice";

import { TimeWindowList } from "@/components/TimeWindowList";
import { WeatherDetailsModal } from "@/components/WeatherDetailsModal";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Skeleton } from "@/components/Skeleton";
import { theme } from "@/constants/theme";
import { useBikes } from "@/store/useBikes";
import { useSettings } from "@/store/useSettings";
import { useWidgetState, type WidgetState } from "@/store/useWidgetState";
import { weatherService, type EnhancedWeatherSlice, type WeatherConfidence } from "@/services/weatherService";
import { geoService } from "@/services/geoService";
import { decide } from "@/utils/riskEngine";
import { getRoadStatus, getRainInfo, type RoadStatusResult } from "@/utils/roadStatus";
import { getDayForecasts, type DaySummary } from "@/utils/dayForecast";
import { getRouteTypeAdvice, type RouteTypeAdvisorInput } from "@/utils/routeTypeAdvisor";
import { getVisibilityStatus, getWildlifeRisk, type VisibilityStatus } from "@/utils/visibility";
import { hazardService } from "@/services/hazardService";
import { getClothingRecommendation, getFrostWarning } from "@/utils/smartFeatures";
import { getSunsetTime } from "@/utils/sunsetCalculator";
import { t } from "@/i18n";

type TimeWindow = "now" | "1h" | "3h" | "today" | "tomorrow";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { currentBike } = useBikes();
  const { ridingStyleOffset } = useSettings();
  const { updateWidgetState } = useWidgetState();
  const [selectedTimeWindow] = useState<TimeWindow>("now");
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showTimeWindowModal, setShowTimeWindowModal] = useState(false);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [decision, setDecision] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fadeAnim = useState(() => new Animated.Value(0))[0];
  const [weatherSeries, setWeatherSeries] = useState<EnhancedWeatherSlice[]>([]);
  const [currentWeather, setCurrentWeather] = useState<EnhancedWeatherSlice | null>(null);
  const [weatherConfidence, setWeatherConfidence] = useState<WeatherConfidence>('medium');
  const [roadStatusInfo, setRoadStatusInfo] = useState<RoadStatusResult | null>(null);
  const [visibilityStatus, setVisibilityStatus] = useState<VisibilityStatus | null>(null);
  const [wildlifeRisk, setWildlifeRisk] = useState<{ hasRisk: boolean; message: string } | null>(null);
  const [hazardWarning, setHazardWarning] = useState<string>("");
  const [dayForecasts, setDayForecasts] = useState<DaySummary[]>([]);
  const [routeAdvice, setRouteAdvice] = useState<any[]>([]);

  const loadWeatherData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get current location
      const location = await geoService.getCurrentLocation();
      setCurrentLocation(location);
      
      // Get enhanced weather series with confidence
      const series = await weatherService.getSeries(location.latitude, location.longitude);
      const now = new Date().toISOString();
      const currentSlice = weatherService.getSliceAt(series, now) as EnhancedWeatherSlice | null;
      const last3h = weatherService.getLast3h(series, now);
      const last6h = weatherService.getLast6h(series, now);
      const next3h = weatherService.getNext3h(series, now);
      
      // Calculate weather confidence
      const confidence = weatherService.getWeatherConfidence(series);
      setWeatherConfidence(confidence);
      
      setWeatherSeries(series);
      setCurrentWeather(currentSlice);
      
      // Calculate day forecasts
      const forecasts = getDayForecasts(series);
      setDayForecasts(forecasts);
      
      // Route advice is calculated below with next3h
      
      if (currentSlice) {
        // Calculate road status
        const roadStatus = getRoadStatus(last6h, currentSlice);
        setRoadStatusInfo(roadStatus);
        
        // Calculate route type advice
        if (next3h.length > 0) {
          const routeAdvisorInput: RouteTypeAdvisorInput = {
            now: currentSlice,
            last6h: last6h,
            next3h: next3h,
            roadStatus: roadStatus,
            bike: currentBike || undefined,
          };
          const advice = getRouteTypeAdvice(routeAdvisorInput);
          setRouteAdvice(advice);
        }
        
        // Calculate visibility status
        const visibility = getVisibilityStatus(currentSlice);
        setVisibilityStatus(visibility);
        
        // Calculate wildlife risk
        const wildlife = getWildlifeRisk(new Date().toISOString());
        setWildlifeRisk(wildlife);
        
        // Check for hazard warnings
        const hazardEnabled = await hazardService.isEnabled();
        if (hazardEnabled) {
          const hazards = await hazardService.getAllHazards();
          if (hazards.length > 0) {
            setHazardWarning("Gefahrenmeldungen (Beta) verfügbar");
          }
        }
        
        if (currentBike) {
          // Calculate decision using risk engine
          const riskDecision = decide(currentBike, currentSlice, last3h, ridingStyleOffset);
          setDecision(riskDecision);
          
          // Set legacy weather data for compatibility
          setWeatherData({
            riskScore: riskDecision.score,
            temperature: currentSlice.temp2m,
            windSpeed: currentSlice.wind10m * 3.6,
            windGust: currentSlice.gust10m * 3.6,
            precipitation: currentSlice.precip,
            humidity: currentSlice.relHumidity || 70,
            roadStatus: roadStatus.status
          });
          
          // Update widget state
          const widgetLabel = riskDecision.label === "YES" ? "Empfohlen" as const :
                             riskDecision.label === "CAUTION" ? "Mit Vorsicht" as const :
                             "Nicht empfohlen" as const;
          
          const widgetRoadStatus = roadStatus.status === "nass" ? "Nass" as const :
                                  roadStatus.status === "teilweise_nass" ? "Nass" as const :
                                  roadStatus.status === "antrocknend" ? "Antrocknend" as const :
                                  roadStatus.status === "frost" ? "Frost" as const :
                                  "Trocken" as const;
          
          const widgetState: WidgetState = {
            score: riskDecision.score,
            label: widgetLabel,
            roadStatus: widgetRoadStatus,
            nextSlot: "14:00", // TODO: Calculate next good time slot
            ts: Date.now(),
          };
          
          updateWidgetState(widgetState);
        } else {
          // No bike selected, still show weather
          setWeatherData({
            riskScore: 50,
            temperature: currentSlice.temp2m,
            windSpeed: currentSlice.wind10m * 3.6,
            windGust: currentSlice.gust10m * 3.6,
            precipitation: currentSlice.precip,
            humidity: currentSlice.relHumidity || 70,
            roadStatus: roadStatus.status
          });
        }
      } else {
        // Fallback data
        const fallbackData = await weatherService.getCurrentWeather(location.latitude, location.longitude);
        setWeatherData(fallbackData);
      }
    } catch (err) {
      console.error('Weather load error:', err);
      setError(t("errors.weatherLoadFailed"));
    } finally {
      setLoading(false);
      // Animate content fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }
  }, [currentBike, ridingStyleOffset, updateWidgetState]);

  useEffect(() => {
    loadWeatherData();
  }, [selectedTimeWindow, loadWeatherData]);



  const getRiskScore = () => {
    if (decision) return decision.score;
    if (!weatherData) return 50;
    return weatherData.riskScore || 75;
  };

  const getRiskLabel = () => {
    if (decision) {
      switch (decision.label) {
        case "YES": return t("risk.goodConditions");
        case "CAUTION": return t("risk.withCaution");
        case "NO": return t("risk.notRecommended");
        default: return t("risk.withCaution");
      }
    }
    
    const score = getRiskScore();
    if (score <= 30) return t("risk.goodConditions");
    if (score <= 60) return t("risk.withCaution");
    return t("risk.notRecommended");
  };

  const getShortReason = () => {
    if (decision && decision.reasons.length > 0) {
      return decision.reasons.slice(0, 1).join(", ");
    }
    return "Aktuelle Bedingungen berücksichtigt";
  };

  const getAlerts = () => {
    const alerts: string[] = [];
    
    if (wildlifeRisk?.hasRisk) {
      alerts.push("🦌 " + wildlifeRisk.message);
    }
    
    if (visibilityStatus && visibilityStatus.type !== 'clear') {
      alerts.push("🌫️ " + visibilityStatus.message);
    }
    
    if (roadStatusInfo?.status === 'frost') {
      alerts.push("❄️ Frostgefahr");
    }
    
    if (hazardWarning) {
      alerts.push("⚠️ " + hazardWarning);
    }
    
    // Add frost warning for tomorrow
    const tomorrowForecast = dayForecasts.find(f => f.date === 'Morgen');
    const frostWarning = getFrostWarning(tomorrowForecast, currentWeather);
    if (frostWarning) {
      alerts.push("❄️ " + frostWarning);
    }
    
    return alerts;
  };
  
  const getClothingHint = () => {
    const todayForecast = dayForecasts.find(f => f.date === 'Heute');
    const recommendation = getClothingRecommendation(currentWeather, todayForecast);
    
    if (recommendation.category === 'winter') {
      return 'Thermo-Handschuhe empfohlen';
    } else if (recommendation.category === 'summer') {
      return 'Sommerjacke okay';
    } else if (currentWeather && currentWeather.temp2m < 15) {
      return 'Jacke mit Futter';
    }
    
    return undefined;
  };
  
  const getSunsetTimeForLocation = () => {
    if (currentLocation) {
      return getSunsetTime(
        currentLocation.latitude, 
        currentLocation.longitude, 
        currentLocation.address
      );
    }
    return getSunsetTime(undefined, undefined, 'München'); // Fallback
  };



  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Skeleton />
      </View>
    );
  }

  const handleRouteTypePress = (type: string) => {
    // Navigate to tour screen with route type preference
    router.push('/tour' as any);
  };

  const handleDaySelect = (day: DaySummary) => {
    // Could implement day-specific view or just show info
    console.log('Selected day:', day.date);
  };

  return (
    <LinearGradient
      colors={[theme.colors.backgroundGradientStart, theme.colors.backgroundGradientEnd]}
      style={[styles.container, { paddingTop: insets.top }]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      <Animated.ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={[styles.animatedScroll, { opacity: fadeAnim }]}
      >
        {error && <ErrorBanner message={error} onRetry={loadWeatherData} />}
        
        {/* Good Morning Banner */}
        <GoodMorningBanner 
          userName={currentBike?.name || 'Fahrer'}
          todayForecast={dayForecasts.find(f => f.date === 'Heute')}
          currentWeather={currentWeather}
          confidence={weatherConfidence}
        />
        
        {/* Header with location */}
        <View style={styles.header}>
          <View style={styles.locationRow}>
            <MapPin color={theme.colors.textSecondary} size={18} />
            <Text style={styles.locationText}>
              {currentLocation?.address || "München, Bayern"}
            </Text>
          </View>
          {weatherConfidence === 'low' && (
            <View style={styles.confidenceBadge}>
              <Text style={styles.confidenceText}>Datenlage: unsicher</Text>
            </View>
          )}
        </View>

        {/* Block A: Route Type Cards */}
        {routeAdvice.length > 0 && (
          <View style={styles.section}>
            <RouteTypeStrip 
              advice={routeAdvice}
              onPress={handleRouteTypePress}
            />
          </View>
        )}
        
        {/* Block B: Facts Row */}
        {currentWeather && roadStatusInfo && (
          <View style={styles.section}>
            <FactsRow 
              temp={currentWeather.temp2m}
              wind={currentWeather.wind10m * 3.6}
              gust={currentWeather.gust10m * 3.6}
              roadStatusLabel={roadStatusInfo.status}
              rainInfo={getRainInfo(weatherSeries.filter(s => {
                const time = new Date(s.ts).getTime();
                return time <= new Date().getTime();
              }), currentWeather)}
              visibility={currentWeather.visibility}
              lowSun={visibilityStatus?.type === 'sun_glare'}
              sunsetTime={getSunsetTimeForLocation()}
              clothingHint={getClothingHint()}
            />
          </View>
        )}
      
      {/* Block C: Risk Summary */}
      <View style={styles.section}>
        <RiskSummary 
          score={getRiskScore()}
          label={getRiskLabel()}
          shortReason={getShortReason()}
          alerts={getAlerts()}
          onDetails={() => setShowDetailsModal(true)}
          onBetterWindow={() => setShowTimeWindowModal(true)}
        />
      </View>
      
      {/* Block D: Day Chips */}
      <View style={styles.section}>
        {dayForecasts.length > 0 && (
          <DayChips 
            days={dayForecasts}
            onSelect={handleDaySelect}
          />
        )}
      </View>
      
      {/* Safety Notice */}
      <SafetyNotice />

      <WeatherDetailsModal
        visible={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        weatherData={weatherData}
      />

      <TimeWindowList
        visible={showTimeWindowModal}
        onClose={() => setShowTimeWindowModal(false)}
        timeWindows={[
          { time: "14:00", score: 85, reason: t("reasons.dryConditions") },
          { time: "16:30", score: 78, reason: t("reasons.lessWind") },
          { time: "Morgen 09:00", score: 92, reason: t("reasons.perfectConditions") },
        ]}
      />
      
      </Animated.ScrollView>
      
      {/* SOS FAB */}
      <TouchableOpacity
        style={[styles.sosFab, { bottom: insets.bottom + 80 }]}
        onPress={() => router.push('/sos' as any)}
        activeOpacity={0.9}
      >
        <Phone color={theme.colors.white} size={24} />
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xs,
    paddingBottom: theme.spacing.sm,
  },
  section: {
    marginTop: theme.spacing.sm,
  },
  bikeText: {
    color: theme.colors.textTertiary,
    fontSize: 12,
    marginTop: 4,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginLeft: theme.spacing.xs,
    flex: 1,
  },
  confidenceBadge: {
    backgroundColor: 'rgba(255, 193, 7, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.3)',
  },
  confidenceText: {
    color: theme.colors.warning,
    fontSize: 11,
    fontWeight: '600',
  },
  animatedScroll: {
    flex: 1,
  },
  sosFab: {
    position: "absolute",
    right: theme.spacing.lg,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.error,
    justifyContent: "center",
    alignItems: "center",
    ...theme.shadows.large,
    elevation: 8,
  },
});