import AsyncStorage from '@react-native-async-storage/async-storage';

export type HazardType = 'oil_spill' | 'gravel' | 'construction' | 'accident' | 'road_damage';

export type Hazard = {
  id: string;
  type: HazardType;
  lat: number;
  lon: number;
  road: string;
  km?: number;
  description: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: number;
  verified: boolean;
};

class HazardService {
  private readonly STORAGE_KEY = 'MRWC@hazardSettings';
  
  // Dummy hazard data for beta testing
  private readonly DUMMY_HAZARDS: Hazard[] = [
    {
      id: 'h1',
      type: 'oil_spill',
      lat: 48.1351,
      lon: 11.5820,
      road: 'B303',
      km: 12,
      description: 'Ölspur nach Unfall',
      severity: 'high',
      timestamp: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago
      verified: true
    },
    {
      id: 'h2',
      type: 'gravel',
      lat: 48.2082,
      lon: 11.6244,
      road: 'Landstraße',
      km: 27,
      description: 'Kies auf Fahrbahn',
      severity: 'medium',
      timestamp: Date.now() - 4 * 60 * 60 * 1000, // 4 hours ago
      verified: false
    },
    {
      id: 'h3',
      type: 'construction',
      lat: 49.4521,
      lon: 11.0767,
      road: 'A9',
      description: 'Baustelle Bayreuth',
      severity: 'medium',
      timestamp: Date.now() - 24 * 60 * 60 * 1000, // 1 day ago
      verified: true
    },
    {
      id: 'h4',
      type: 'road_damage',
      lat: 48.3668,
      lon: 11.4326,
      road: 'B471',
      km: 8,
      description: 'Schlagloch rechte Spur',
      severity: 'low',
      timestamp: Date.now() - 6 * 60 * 60 * 1000, // 6 hours ago
      verified: false
    }
  ];

  async isEnabled(): Promise<boolean> {
    try {
      const settings = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (!settings) return false;
      
      const parsed = JSON.parse(settings);
      return parsed.enabled === true;
    } catch (error) {
      console.error('Error reading hazard settings:', error);
      return false;
    }
  }

  async setEnabled(enabled: boolean): Promise<void> {
    try {
      const settings = { enabled };
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving hazard settings:', error);
    }
  }

  async getHazardsNearRoute(
    routePoints: Array<{ lat: number; lon: number }>,
    radiusKm: number = 2
  ): Promise<Hazard[]> {
    const enabled = await this.isEnabled();
    if (!enabled) return [];

    const nearbyHazards: Hazard[] = [];
    
    for (const point of routePoints) {
      for (const hazard of this.DUMMY_HAZARDS) {
        const distance = this.calculateDistance(
          point.lat, point.lon,
          hazard.lat, hazard.lon
        );
        
        if (distance <= radiusKm) {
          // Avoid duplicates
          if (!nearbyHazards.find(h => h.id === hazard.id)) {
            nearbyHazards.push(hazard);
          }
        }
      }
    }
    
    return nearbyHazards;
  }

  async getAllHazards(): Promise<Hazard[]> {
    const enabled = await this.isEnabled();
    if (!enabled) return [];
    
    return this.DUMMY_HAZARDS;
  }

  getHazardIcon(type: HazardType): string {
    switch (type) {
      case 'oil_spill': return '🛢️';
      case 'gravel': return '🪨';
      case 'construction': return '🚧';
      case 'accident': return '🚗';
      case 'road_damage': return '🕳️';
      default: return '⚠️';
    }
  }

  getHazardMessage(hazard: Hazard): string {
    const icon = this.getHazardIcon(hazard.type);
    const location = hazard.km ? `km${hazard.km}` : '';
    const road = hazard.road ? `(${hazard.road})` : '';
    
    return `${icon} ${hazard.description} ${location} ${road}`.trim();
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

export const hazardService = new HazardService();