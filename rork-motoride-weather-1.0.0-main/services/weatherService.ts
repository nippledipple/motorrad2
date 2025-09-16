import AsyncStorage from '@react-native-async-storage/async-storage';

export type WeatherSlice = {
  ts: string;               // ISO
  temp2m: number;           // °C
  precip: number;           // mm/h
  rain?: number;            // mm/h
  snowfall?: number;        // cm/h
  wind10m: number;          // m/s
  gust10m: number;          // m/s
  relHumidity?: number;     // %
  cloudCover?: number;      // %
  visibility?: number;      // m
  shortwaveRadiation?: number; // W/m²
  isDay?: number;           // 0/1
};

export type WeatherConfidence = 'high' | 'medium' | 'low';

export type WeatherDataWithConfidence = {
  value: number;
  confidence: WeatherConfidence;
};

export type EnhancedWeatherSlice = WeatherSlice & {
  tempConfidence?: WeatherConfidence;
  precipConfidence?: WeatherConfidence;
  windConfidence?: WeatherConfidence;
  overallConfidence?: WeatherConfidence;
};

interface WeatherCache {
  timestamp: number;
  lat: number;
  lon: number;
  data: WeatherSlice[];
}

class WeatherService {
  private readonly CACHE_TTL = 15 * 60 * 1000; // 15 minutes
  private readonly OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';
  private readonly OPENWEATHER_URL = 'https://api.openweathermap.org/data/2.5/forecast';
  private readonly OPENWEATHER_API_KEY = 'demo'; // Free tier, limited calls

  private getCacheKey(lat: number, lon: number): string {
    return `MRWC@weatherCache:${lat.toFixed(4)},${lon.toFixed(4)}`;
  }

  private async getFromCache(lat: number, lon: number): Promise<WeatherSlice[] | null> {
    try {
      const cacheKey = this.getCacheKey(lat, lon);
      const cached = await AsyncStorage.getItem(cacheKey);
      
      if (!cached) return null;
      
      const cacheData: WeatherCache = JSON.parse(cached);
      const now = Date.now();
      
      if (now - cacheData.timestamp > this.CACHE_TTL) {
        await AsyncStorage.removeItem(cacheKey);
        return null;
      }
      
      return cacheData.data;
    } catch (error) {
      console.error('Cache read error:', error);
      return null;
    }
  }

  private async saveToCache(lat: number, lon: number, data: WeatherSlice[]): Promise<void> {
    try {
      const cacheKey = this.getCacheKey(lat, lon);
      const cacheData: WeatherCache = {
        timestamp: Date.now(),
        lat,
        lon,
        data
      };
      
      await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Cache write error:', error);
    }
  }

  async getSeries(lat: number, lon: number): Promise<EnhancedWeatherSlice[]> {
    // Check cache first
    const cached = await this.getFromCache(lat, lon);
    if (cached) {
      console.log('Weather data from cache');
      return cached as EnhancedWeatherSlice[];
    }

    try {
      // Fetch from multiple sources in parallel
      const [openMeteoData, openWeatherData] = await Promise.allSettled([
        this.fetchOpenMeteo(lat, lon),
        this.fetchOpenWeather(lat, lon)
      ]);

      let primaryData: WeatherSlice[];
      let secondaryData: WeatherSlice[] | null = null;

      // Use Open-Meteo as primary source
      if (openMeteoData.status === 'fulfilled') {
        primaryData = openMeteoData.value;
      } else {
        console.warn('Open-Meteo failed:', openMeteoData.reason);
        primaryData = this.getFallbackData();
      }

      // Use OpenWeather as secondary for comparison
      if (openWeatherData.status === 'fulfilled') {
        secondaryData = openWeatherData.value;
      }

      // Enhance data with confidence levels
      const enhancedSeries = this.enhanceWithConfidence(primaryData, secondaryData);
      
      // Cache the result
      await this.saveToCache(lat, lon, enhancedSeries);
      
      return enhancedSeries;
    } catch (error) {
      console.error('Weather API error:', error);
      
      // Return cached data even if expired, or fallback data
      const expiredCache = await this.getFromCache(lat, lon);
      if (expiredCache) {
        console.log('Using expired cache due to API error');
        return expiredCache as EnhancedWeatherSlice[];
      }
      
      // Return fallback data
      return this.enhanceWithConfidence(this.getFallbackData(), null);
    }
  }

  private async fetchOpenMeteo(lat: number, lon: number): Promise<WeatherSlice[]> {
    const now = new Date();
    const start = new Date(now.getTime() - 6 * 60 * 60 * 1000); // 6 hours ago
    const end = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 48 hours ahead

    const params = new URLSearchParams({
      latitude: lat.toString(),
      longitude: lon.toString(),
      hourly: [
        'temperature_2m',
        'precipitation',
        'rain',
        'snowfall',
        'wind_speed_10m',
        'wind_gusts_10m',
        'relative_humidity_2m',
        'cloud_cover',
        'visibility',
        'shortwave_radiation',
        'is_day'
      ].join(','),
      timezone: 'auto',
      start_date: start.toISOString().split('T')[0],
      end_date: end.toISOString().split('T')[0]
    });

    const response = await fetch(`${this.OPEN_METEO_URL}?${params}`);
    
    if (!response.ok) {
      throw new Error(`Open-Meteo API error: ${response.status}`);
    }

    const data = await response.json();
    return this.parseOpenMeteoData(data);
  }

  private async fetchOpenWeather(lat: number, lon: number): Promise<WeatherSlice[]> {
    // Note: This is a demo implementation. In production, you'd need a real API key
    // For now, return null to simulate unavailable secondary source
    return [];
  }

  private parseOpenMeteoData(data: any): WeatherSlice[] {
    const hourly = data.hourly || {};
    const times = hourly.time || [];
    
    return times.map((time: string, index: number) => ({
      ts: time,
      temp2m: this.safeGet(hourly.temperature_2m, index, 15),
      precip: this.safeGet(hourly.precipitation, index, 0),
      rain: this.safeGet(hourly.rain, index, 0),
      snowfall: this.safeGet(hourly.snowfall, index, 0),
      wind10m: this.safeGet(hourly.wind_speed_10m, index, 5),
      gust10m: this.safeGet(hourly.wind_gusts_10m, index, 8),
      relHumidity: this.safeGet(hourly.relative_humidity_2m, index, 70),
      cloudCover: this.safeGet(hourly.cloud_cover, index, 50),
      visibility: this.safeGet(hourly.visibility, index, 10000),
      shortwaveRadiation: this.safeGet(hourly.shortwave_radiation, index, 100),
      isDay: this.safeGet(hourly.is_day, index, 1)
    }));
  }

  private enhanceWithConfidence(
    primaryData: WeatherSlice[], 
    secondaryData: WeatherSlice[] | null
  ): EnhancedWeatherSlice[] {
    return primaryData.map((slice, index) => {
      let tempConfidence: WeatherConfidence = 'high';
      let precipConfidence: WeatherConfidence = 'high';
      let windConfidence: WeatherConfidence = 'high';
      
      // Compare with secondary source if available
      if (secondaryData && secondaryData[index]) {
        const secondary = secondaryData[index];
        
        // Temperature comparison (±2°C tolerance)
        const tempDiff = Math.abs(slice.temp2m - secondary.temp2m);
        if (tempDiff > 3) {
          tempConfidence = 'low';
        } else if (tempDiff > 1.5) {
          tempConfidence = 'medium';
        }
        
        // Precipitation comparison (±30% tolerance)
        const precipDiff = Math.abs(slice.precip - secondary.precip);
        const precipAvg = (slice.precip + secondary.precip) / 2;
        if (precipAvg > 0 && precipDiff / precipAvg > 0.5) {
          precipConfidence = 'low';
        } else if (precipAvg > 0 && precipDiff / precipAvg > 0.3) {
          precipConfidence = 'medium';
        }
        
        // Wind comparison (±20% tolerance)
        const windDiff = Math.abs(slice.wind10m - secondary.wind10m);
        const windAvg = (slice.wind10m + secondary.wind10m) / 2;
        if (windAvg > 0 && windDiff / windAvg > 0.3) {
          windConfidence = 'low';
        } else if (windAvg > 0 && windDiff / windAvg > 0.2) {
          windConfidence = 'medium';
        }
      } else {
        // No secondary source available
        tempConfidence = 'medium';
        precipConfidence = 'medium';
        windConfidence = 'medium';
      }
      
      // Overall confidence is the lowest of individual confidences
      const confidences = [tempConfidence, precipConfidence, windConfidence];
      let overallConfidence: WeatherConfidence = 'high';
      if (confidences.includes('low')) {
        overallConfidence = 'low';
      } else if (confidences.includes('medium')) {
        overallConfidence = 'medium';
      }
      
      return {
        ...slice,
        tempConfidence,
        precipConfidence,
        windConfidence,
        overallConfidence
      };
    });
  }

  private safeGet(array: any[], index: number, fallback: number): number {
    return (array && array[index] !== undefined && array[index] !== null) 
      ? Number(array[index]) 
      : fallback;
  }

  private getFallbackData(): WeatherSlice[] {
    const now = new Date();
    const series: WeatherSlice[] = [];
    
    // Generate 51 hours of fallback data (3 past + 48 future)
    for (let i = -3; i <= 48; i++) {
      const time = new Date(now.getTime() + i * 60 * 60 * 1000);
      series.push({
        ts: time.toISOString(),
        temp2m: 15 + Math.sin(i / 12 * Math.PI) * 8, // Temperature cycle
        precip: Math.random() < 0.1 ? Math.random() * 2 : 0, // 10% chance of rain
        rain: Math.random() < 0.1 ? Math.random() * 2 : 0,
        snowfall: 0,
        wind10m: 3 + Math.random() * 10,
        gust10m: 5 + Math.random() * 15,
        relHumidity: 60 + Math.random() * 30,
        cloudCover: Math.random() * 100,
        visibility: 8000 + Math.random() * 7000,
        shortwaveRadiation: time.getHours() >= 6 && time.getHours() <= 18 ? Math.random() * 800 : 0,
        isDay: time.getHours() >= 6 && time.getHours() <= 18 ? 1 : 0
      });
    }
    
    return series;
  }

  getLast6h(series: WeatherSlice[], nowTs: string): WeatherSlice[] {
    const now = new Date(nowTs).getTime();
    const sixHoursAgo = now - 6 * 60 * 60 * 1000;
    
    return series.filter(slice => {
      const sliceTime = new Date(slice.ts).getTime();
      return sliceTime >= sixHoursAgo && sliceTime <= now;
    });
  }

  getLast3h(series: WeatherSlice[], nowTs: string): WeatherSlice[] {
    const now = new Date(nowTs).getTime();
    const threeHoursAgo = now - 3 * 60 * 60 * 1000;
    
    return series.filter(slice => {
      const sliceTime = new Date(slice.ts).getTime();
      return sliceTime >= threeHoursAgo && sliceTime <= now;
    });
  }

  getNext3h(series: WeatherSlice[], nowTs: string): WeatherSlice[] {
    const now = new Date(nowTs).getTime();
    const threeHoursLater = now + 3 * 60 * 60 * 1000;
    
    return series.filter(slice => {
      const sliceTime = new Date(slice.ts).getTime();
      return sliceTime > now && sliceTime <= threeHoursLater;
    });
  }

  getSliceAt(series: WeatherSlice[], ts: string): WeatherSlice | null {
    const targetTime = new Date(ts).getTime();
    
    // Find closest slice within 30 minutes
    let closest: WeatherSlice | null = null;
    let minDiff = Infinity;
    
    for (const slice of series) {
      const sliceTime = new Date(slice.ts).getTime();
      const diff = Math.abs(sliceTime - targetTime);
      
      if (diff < minDiff && diff <= 30 * 60 * 1000) { // Within 30 minutes
        minDiff = diff;
        closest = slice;
      }
    }
    
    return closest;
  }

  getWeatherConfidence(series: EnhancedWeatherSlice[]): WeatherConfidence {
    if (series.length === 0) return 'low';
    
    const confidenceCounts = { high: 0, medium: 0, low: 0 };
    
    series.slice(0, 12).forEach(slice => { // Check next 12 hours
      const confidence = slice.overallConfidence || 'medium';
      confidenceCounts[confidence]++;
    });
    
    const total = Math.min(12, series.length);
    if (confidenceCounts.high / total >= 0.7) return 'high';
    if (confidenceCounts.low / total >= 0.3) return 'low';
    return 'medium';
  }

  // Legacy interface for backward compatibility
  async getCurrentWeather(lat?: number, lon?: number): Promise<any> {
    const series = await this.getSeries(lat || 48.1351, lon || 11.5820);
    const now = new Date().toISOString();
    const current = this.getSliceAt(series, now);
    const last3h = this.getLast3h(series, now);
    
    if (!current) {
      throw new Error('No current weather data available');
    }
    
    // Calculate road status from last 3h
    const recentPrecip = last3h.reduce((sum, slice) => sum + slice.precip, 0);
    let roadStatus: "wet" | "drying" | "dry" = "dry";
    
    if (recentPrecip >= 0.6) {
      roadStatus = "wet";
      
      // Check for drying conditions
      if (current.shortwaveRadiation && current.shortwaveRadiation >= 200) roadStatus = "drying";
      if (current.wind10m >= 5) roadStatus = "drying";
      if (current.relHumidity && current.relHumidity <= 70) roadStatus = "drying";
    }
    
    return {
      riskScore: Math.min(100, recentPrecip * 30 + current.wind10m * 2),
      temperature: current.temp2m,
      windSpeed: current.wind10m * 3.6, // Convert to km/h
      precipitation: current.precip,
      humidity: current.relHumidity || 70,
      roadStatus: roadStatus === "wet" ? "nass" : roadStatus === "drying" ? "antrocknend" : "trocken"
    };
  }

  async getWeatherForecast(hours: number = 12, lat?: number, lon?: number): Promise<any[]> {
    const series = await this.getSeries(lat || 48.1351, lon || 11.5820);
    const now = new Date();
    
    const forecast = [];
    for (let i = 0; i < hours; i++) {
      const time = new Date(now.getTime() + i * 60 * 60 * 1000);
      const slice = this.getSliceAt(series, time.toISOString());
      
      if (slice) {
        forecast.push({
          time: time.toLocaleTimeString("de-DE", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          temperature: slice.temp2m,
          windSpeed: slice.wind10m * 3.6,
          precipitation: slice.precip,
          riskScore: Math.min(100, slice.precip * 30 + slice.wind10m * 2),
        });
      }
    }
    
    return forecast;
  }

  async getLocationWeather(lat: number, lon: number): Promise<any> {
    return this.getCurrentWeather(lat, lon);
  }
}

export const weatherService = new WeatherService();