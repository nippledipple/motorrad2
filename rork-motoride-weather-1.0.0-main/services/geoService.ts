import * as Location from 'expo-location';

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface RouteSegment {
  id: string;
  startLat: number;
  startLon: number;
  endLat: number;
  endLon: number;
  distance: number;
  duration: number;
  riskScore: number;
}

export interface RouteSample {
  lat: number;
  lon: number;
  etaTs: string;
}

class GeoService {
  async getCurrentLocation(): Promise<LocationData> {
    try {
      // Request permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied');
        // Return fallback location (Munich)
        return {
          latitude: 48.1351,
          longitude: 11.5820,
          address: "München, Bayern (Fallback)",
        };
      }

      // Get current position
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      // Reverse geocode to get address
      try {
        const reverseGeocode = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        const address = reverseGeocode[0] 
          ? `${reverseGeocode[0].city || ''}, ${reverseGeocode[0].region || ''}`
          : 'Aktueller Standort';

        return {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          address,
        };
      } catch (geocodeError) {
        console.log('Reverse geocoding failed:', geocodeError);
        return {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          address: 'Aktueller Standort',
        };
      }
    } catch (error) {
      console.error('Location error:', error);
      // Return fallback location
      return {
        latitude: 48.1351,
        longitude: 11.5820,
        address: "München, Bayern (Fallback)",
      };
    }
  }

  async geocode(query: string): Promise<LocationData[]> {
    if (!query || !query.trim()) {
      return [];
    }

    try {
      // Use Expo Location geocoding
      const geocoded = await Location.geocodeAsync(query);
      
      return geocoded.map((result, index) => ({
        latitude: result.latitude,
        longitude: result.longitude,
        address: `${query} (${index + 1})`,
      }));
    } catch (error) {
      console.error('Geocoding error:', error);
      
      // Fallback: return mock results based on query
      const mockResults: LocationData[] = [];
      
      // Simple heuristics for German cities
      const cityCoords: Record<string, [number, number]> = {
        'münchen': [48.1351, 11.5820],
        'berlin': [52.5200, 13.4050],
        'hamburg': [53.5511, 9.9937],
        'köln': [50.9375, 6.9603],
        'frankfurt': [50.1109, 8.6821],
        'stuttgart': [48.7758, 9.1829],
        'düsseldorf': [51.2277, 6.7735],
        'dortmund': [51.5136, 7.4653],
        'essen': [51.4556, 7.0116],
        'leipzig': [51.3397, 12.3731],
      };
      
      const queryLower = query.toLowerCase();
      for (const [city, [lat, lon]] of Object.entries(cityCoords)) {
        if (queryLower.includes(city)) {
          mockResults.push({
            latitude: lat + (Math.random() - 0.5) * 0.01,
            longitude: lon + (Math.random() - 0.5) * 0.01,
            address: `${query}, Deutschland`,
          });
          break;
        }
      }
      
      // If no match, return a generic result near Munich
      if (mockResults.length === 0) {
        mockResults.push({
          latitude: 48.1351 + (Math.random() - 0.5) * 0.1,
          longitude: 11.5820 + (Math.random() - 0.5) * 0.1,
          address: `${query}, Deutschland`,
        });
      }
      
      return mockResults;
    }
  }

  async buildSamplePoints(
    start: LocationData,
    dest: LocationData,
    departureTs: string
  ): Promise<RouteSample[]> {
    // Calculate distance
    const distance = this.calculateDistance(start.latitude, start.longitude, dest.latitude, dest.longitude);
    
    // Estimate travel time (average 70 km/h)
    const travelTimeHours = distance / 70;
    const travelTimeMs = travelTimeHours * 60 * 60 * 1000;
    
    // Create sample points along the route
    const sampleCount = Math.min(30, Math.max(5, Math.floor(distance / 10))); // 1 point per ~10km
    const samples: RouteSample[] = [];
    
    const departureTime = new Date(departureTs).getTime();
    
    for (let i = 0; i <= sampleCount; i++) {
      const progress = i / sampleCount;
      
      // Linear interpolation between start and destination
      const lat = start.latitude + (dest.latitude - start.latitude) * progress;
      const lon = start.longitude + (dest.longitude - start.longitude) * progress;
      
      // Calculate ETA for this point
      const etaMs = departureTime + (travelTimeMs * progress);
      const etaTs = new Date(etaMs).toISOString();
      
      samples.push({ lat, lon, etaTs });
    }
    
    return samples;
  }

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Legacy methods for backward compatibility
  async geocodeAddress(address: string): Promise<LocationData[]> {
    return this.geocode(address);
  }

  async calculateRoute(start: LocationData, end: LocationData): Promise<RouteSegment[]> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const distance = this.calculateDistance(start.latitude, start.longitude, end.latitude, end.longitude);
    const segmentCount = Math.max(3, Math.floor(distance / 30)); // ~30km per segment
    const segments: RouteSegment[] = [];
    
    for (let i = 0; i < segmentCount; i++) {
      const progress1 = i / segmentCount;
      const progress2 = (i + 1) / segmentCount;
      
      const startLat = start.latitude + (end.latitude - start.latitude) * progress1;
      const startLon = start.longitude + (end.longitude - start.longitude) * progress1;
      const endLat = start.latitude + (end.latitude - start.latitude) * progress2;
      const endLon = start.longitude + (end.longitude - start.longitude) * progress2;
      
      const segmentDistance = distance / segmentCount;
      
      segments.push({
        id: `segment_${i}`,
        startLat,
        startLon,
        endLat,
        endLon,
        distance: segmentDistance,
        duration: segmentDistance / 70, // 70 km/h average
        riskScore: Math.floor(Math.random() * 100),
      });
    }
    
    return segments;
  }
}

export const geoService = new GeoService();