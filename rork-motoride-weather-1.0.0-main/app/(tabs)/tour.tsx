import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TourPlanner } from "@/components/TourPlanner";
import { RoutePreview } from "@/components/RoutePreview";
import { SegmentList } from "@/components/SegmentList";
import { TimeWindowList } from "@/components/TimeWindowList";
import { theme } from "@/constants/theme";
import { useBikes } from "@/store/useBikes";
import { useSettings } from "@/store/useSettings";
import { geoService } from "@/services/geoService";
import { assessRoute } from "@/utils/riskEngine";
import { getVisibilityStatus, getWildlifeRisk } from "@/utils/visibility";
import { hazardService } from "@/services/hazardService";
import { t } from "@/i18n";

interface RouteData {
  segments: {
    id: string;
    eta: string;
    distance: string;
    riskLevel: "low" | "medium" | "high";
    reason: string;
    lat: number;
    lon: number;
    warnings: string[];
  }[];
  overallRisk: "low" | "medium" | "high";
  warningCount: number;
  overallScore: number;
  hazards: string[];
}

export default function TourScreen() {
  const insets = useSafeAreaInsets();
  const { currentBike } = useBikes();
  const { ridingStyleOffset } = useSettings();
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [showTimeWindowModal, setShowTimeWindowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRouteCheck = async (tourData: any) => {
    if (!currentBike) {
      setError("Bitte wählen Sie zuerst ein Motorrad-Profil aus.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      console.log('Starting route analysis:', tourData);
      
      // Get start location
      let startLocation;
      if (tourData.start === "current") {
        startLocation = await geoService.getCurrentLocation();
      } else {
        const startAddress = tourData.start || "";
        if (!startAddress || !startAddress.trim || !startAddress.trim()) {
          throw new Error("Bitte geben Sie eine Startadresse ein");
        }
        const geocoded = await geoService.geocode(startAddress);
        if (geocoded.length === 0) {
          throw new Error("Startadresse nicht gefunden");
        }
        startLocation = geocoded[0];
      }
      
      // Get destination
      const destination = tourData.destination;
      if (!destination || (typeof destination === 'string' && destination.trim && !destination.trim())) {
        throw new Error("Bitte geben Sie ein Ziel ein");
      }
      const destinationStr = typeof destination === 'string' ? destination : String(destination);
      
      const destGeocode = await geoService.geocode(destinationStr);
      if (destGeocode.length === 0) {
        throw new Error("Zieladresse nicht gefunden");
      }
      const destLocation = destGeocode[0];
      
      console.log('Locations:', { startLocation, destLocation });
      
      // Build sample points along the route
      const departureTime = tourData.departureTime || new Date().toISOString();
      const samples = await geoService.buildSamplePoints(startLocation, destLocation, departureTime);
      
      console.log('Generated samples:', samples.length);
      
      // Assess route using risk engine
      const assessment = await assessRoute(currentBike, samples, ridingStyleOffset);
      
      console.log('Assessment result:', assessment);
      
      // Check for hazards along the route
      const routeHazards = await hazardService.getHazardsNearRoute(
        samples.map(s => ({ lat: s.lat, lon: s.lon }))
      );
      
      // Convert to UI format
      const segments = assessment.perPoint.map((point, index) => {
        const riskLevel: "low" | "medium" | "high" = point.decision.label === "YES" ? "low" : 
                         point.decision.label === "CAUTION" ? "medium" : "high";
        
        const eta = new Date(point.ts).toLocaleTimeString("de-DE", {
          hour: "2-digit",
          minute: "2-digit"
        });
        
        // Calculate distance from previous point
        let distance = "0 km";
        if (index > 0) {
          const prevPoint = assessment.perPoint[index - 1];
          const dist = geoService.calculateDistance(
            prevPoint.lat, prevPoint.lon, point.lat, point.lon
          );
          distance = `${Math.round(dist)} km`;
        }
        
        // Check for visibility and wildlife warnings for this segment
        const warnings: string[] = [];
        
        // Get weather slice for this point
        const weatherSlice = assessment.perPoint.find(p => p.lat === point.lat && p.lon === point.lon);
        if (weatherSlice) {
          // Check visibility
          const visibilityStatus = getVisibilityStatus(weatherSlice as any, point.ts);
          if (visibilityStatus.type !== 'clear') {
            warnings.push(visibilityStatus.message);
          }
          
          // Check wildlife risk
          const wildlifeRisk = getWildlifeRisk(point.ts);
          if (wildlifeRisk.hasRisk) {
            warnings.push(wildlifeRisk.message);
          }
        }
        
        // Check for nearby hazards
        const nearbyHazards = routeHazards.filter(hazard => {
          const distance = calculateDistance(point.lat, point.lon, hazard.lat, hazard.lon);
          return distance <= 2; // Within 2km
        });
        
        nearbyHazards.forEach(hazard => {
          warnings.push(`${hazard.description} (${hazard.road})`);
        });
        
        return {
          id: `segment_${index}`,
          eta,
          distance,
          riskLevel,
          reason: point.decision.reasons[0] || "Keine besonderen Bedingungen",
          lat: point.lat,
          lon: point.lon,
          warnings
        };
      });
      
      const warningCount = segments.filter(s => s.riskLevel === "high").length;
      const overallRisk: "low" | "medium" | "high" = assessment.overall.label === "YES" ? "low" : 
                         assessment.overall.label === "CAUTION" ? "medium" : "high";
      
      const routeResult: RouteData = {
        segments,
        overallRisk,
        warningCount,
        overallScore: assessment.overall.score,
        hazards: routeHazards.map(h => `${h.description} (${h.road})`)
      };
      
      setRouteData(routeResult);
      
    } catch (err) {
      console.error('Route analysis error:', err);
      setError(err instanceof Error ? err.message : "Fehler bei der Routenanalyse");
    } finally {
      setLoading(false);
    }
  };

  const getOverallMessage = () => {
    if (!routeData) return "";
    
    const totalWarnings = routeData.warningCount + routeData.hazards.length;
    
    if (routeData.overallRisk === "low" && totalWarnings === 0) {
      return "Route ist insgesamt OK";
    }
    
    if (totalWarnings > 0) {
      return `Warnung: ${totalWarnings} Hinweis${totalWarnings > 1 ? 'e' : ''} auf der Route`;
    }
    
    return "Route mit Vorsicht zu fahren";
  };
  
  // Helper function for distance calculation
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{t("tour.title")}</Text>
          <Text style={styles.subtitle}>{t("tour.subtitle")}</Text>
        </View>

        <TourPlanner onRouteCheck={handleRouteCheck} loading={loading} />
        
        {error && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {routeData && (
          <>
            <RoutePreview routeData={routeData} />
            
            <View style={styles.overallCard}>
              <Text style={[
                styles.overallMessage,
                { color: routeData.overallRisk === "low" && routeData.hazards.length === 0 ? theme.colors.success : theme.colors.warning }
              ]}>
                {getOverallMessage()}
              </Text>
              
              {routeData.hazards.length > 0 && (
                <View style={styles.hazardsList}>
                  <Text style={styles.hazardsTitle}>Gefahrenmeldungen:</Text>
                  {routeData.hazards.slice(0, 3).map((hazard, index) => (
                    <Text key={index} style={styles.hazardText}>
                      • {hazard}
                    </Text>
                  ))}
                  {routeData.hazards.length > 3 && (
                    <Text style={styles.hazardText}>
                      ... und {routeData.hazards.length - 3} weitere
                    </Text>
                  )}
                </View>
              )}
            </View>

            <SegmentList 
              segments={routeData.segments}
              onAlternativeTime={() => setShowTimeWindowModal(true)}
            />
          </>
        )}
      </ScrollView>

      <TimeWindowList
        visible={showTimeWindowModal}
        onClose={() => setShowTimeWindowModal(false)}
        timeWindows={[
          { time: "16:00", score: 85, reason: t("reasons.betterConditions") },
          { time: "Morgen 08:00", score: 92, reason: t("reasons.perfectConditions") },
          { time: "Morgen 14:00", score: 78, reason: t("reasons.dryRoads") },
        ]}
      />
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
  overallCard: {
    margin: theme.spacing.lg,
    marginTop: 0,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.medium,
  },
  overallMessage: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  errorCard: {
    margin: theme.spacing.lg,
    marginTop: 0,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 14,
    textAlign: "center",
  },
  hazardsList: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  hazardsTitle: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: theme.spacing.sm,
  },
  hazardText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    marginBottom: theme.spacing.xs,
  },
});