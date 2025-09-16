const translations = {
  de: {
    // Common
    common: {
      yes: "Ja",
      no: "Nein",
      cancel: "Abbrechen",
      delete: "Löschen",
      continue: "Weiter",
      retry: "Wiederholen",
      accept: "Akzeptieren",
      language: "Sprache",
      german: "Deutsch",
      english: "English",
    },

    // Onboarding
    onboarding: {
      welcome: {
        title: "Willkommen bei MotoRide",
        subtitle: "Dein intelligenter Wetter-Coach für sichere Motorradtouren",
        continue: "Los geht's",
      },
      profile: {
        title: "Dein Motorrad-Profil",
        subtitle: "Erzähl uns von deinem Bike für personalisierte Empfehlungen",
        bikeName: "Name deines Motorrads",
        bikeNamePlaceholder: "z.B. Meine BMW R1250GS",
        bikeType: "Motorradtyp",
        experience: "Fahrerfahrung",
        tires: "Reifentyp",
        rainGear: "Regenausrüstung",
        rainGearDesc: "Hast du wasserdichte Kleidung?",
        windSensitivity: "Wind-Empfindlichkeit",
      },
      disclaimer: {
        title: "Nutzungsbedingungen & Sicherheit",
        text: "MotoRide Weather liefert Empfehlungen basierend auf Wetterdaten.\n\nSie ersetzt NICHT die Eigenverantwortung des Fahrers.\n\nBitte fahre stets vorsichtig, mit geeigneter Schutzkleidung und unter Beachtung der Straßenverkehrsordnung.",
        accept: "Ich habe verstanden und stimme zu",
        start: "Akzeptieren",
        homeNotice: "⚠️ Empfehlung basierend auf Wetterdaten – Verantwortung bleibt beim Fahrer.",
      },
    },

    // Bike Types
    bikeTypes: {
      sport: "Sportler",
      touring: "Tourer",
      naked: "Naked",
      adventure: "Enduro/GS",
      cruiser: "Cruiser",
      beginner: "125er/Einsteiger",
    },

    // Experience
    experience: {
      beginner: "Einsteiger",
      experienced: "Erfahren",
    },

    // Tire Types
    tireTypes: {
      sport: "Sport",
      touring: "Touring",
      allWeather: "All-Weather",
    },

    // Wind Sensitivity
    windSensitivity: {
      low: "Niedrig",
      medium: "Mittel",
      high: "Hoch",
    },

    // Time Windows
    timeWindows: {
      now: "Jetzt",
      oneHour: "+1h",
      threeHours: "+3h",
      today: "Heute",
      tomorrow: "Morgen",
      betterTimes: "Bessere Zeiten",
      subtitle: "Hier sind die besten Zeiten für deine Fahrt:",
    },

    // Risk
    risk: {
      notRecommended: "Nicht empfehlenswert",
      withCaution: "Mit Vorsicht",
      goodConditions: "Gute bis sehr gute Bedingungen",
      scoreFormat: "Score {{score}}/100 — {{bikeName}}",
      low: "Niedrig",
      medium: "Mittel",
      high: "Hoch",
    },

    // Road Status
    roadStatus: {
      wet: "Nass",
      drying: "Antrocknend",
      dry: "Trocken",
      frost: "Frostgefahr",
    },

    // Reasons
    reasons: {
      recentRain: "Regen in letzter Stunde",
      strongWind: "Böen > 55 km/h (Seitenwind)",
      coldAsphalt: "Asphalt < 10 °C",
      goodConditions: "Gute Bedingungen",
      moderateWind: "Mäßiger Wind",
      betterConditions: "Bessere Bedingungen",
      perfectConditions: "Perfekte Bedingungen",
      dryRoads: "Trockene Straßen",
      dryConditions: "Trockene Bedingungen",
      lessWind: "Weniger Wind",
    },

    // Buttons
    buttons: {
      details: "Details",
      betterTime: "Besseres Zeitfenster",
    },

    // Weather
    weather: {
      details: "Wetter Details",
      current: "Aktuell",
      forecast3h: "3-Stunden Prognose",
      temperature: "Temperatur",
      wind: "Wind",
      rain: "Regen",
    },

    // Tour
    tour: {
      title: "Tour planen",
      subtitle: "Plane deine Route und prüfe die Bedingungen",
      start: "Start",
      destination: "Ziel",
      departureTime: "Abfahrtszeit",
      useCurrentLocation: "Aktueller Standort",
      startAddressPlaceholder: "Startadresse eingeben...",
      destinationPlaceholder: "Zieladresse eingeben...",
      checkRoute: "Route prüfen",
      checking: "Prüfe Route...",
      routePreview: "Routenvorschau",
      mapPlaceholder: "Karte wird hier angezeigt",
      riskLegend: "Risiko-Legende",
      segments: "Streckenabschnitte",
      findAlternativeTime: "Alternative Abfahrtszeit finden",
      routeOk: "Route ist insgesamt OK",
      routeWarning: "Warnung: {{count}} Abschnitt kritisch",
    },

    // Bikes
    bikes: {
      title: "Meine Motorräder",
      default: "Standard",
      experience: "Erfahrung",
      tires: "Reifen",
      rainGear: "Regenausrüstung",
      comfortTemp: "Komfort-Temperatur",
      windSensitivity: "Wind-Empfindlichkeit",
      setDefault: "Als Standard setzen",
      deleteTitle: "Motorrad löschen",
      deleteMessage: "Möchtest du {{name}} wirklich löschen?",
      empty: "Keine Motorräder",
      emptySubtext: "Füge dein erstes Motorrad hinzu",
    },

    // Settings
    settings: {
      title: "Einstellungen",
      drivingStyle: "Fahrstil",
      drivingStyleSubtitle: "Passt die Risikobewertung an deinen Fahrstil an",
      warnings: "Warnungen",
      warningsSubtitle: "Wähle, welche Warnungen du erhalten möchtest",
      windWarning: "Seitenwind-Warnung",
      windWarningDesc: "Warnung bei starkem Seitenwind",
      stormWarning: "Gewitter-Warnung",
      stormWarningDesc: "Warnung bei Gewittergefahr",
      coldWarning: "Kälte-Warnung",
      coldWarningDesc: "Warnung bei niedrigen Temperaturen",
      disclaimer: "Haftungsausschluss anzeigen",
      language: "Sprache",
      languageDesc: "App-Sprache ändern",
    },

    // Driving Style
    drivingStyle: {
      defensive: "Defensiv",
      normal: "Normal",
      sporty: "Sportlich",
    },

    // Errors
    errors: {
      weatherLoadFailed: "Wetterdaten konnten nicht geladen werden",
    },
  },

  en: {
    // Common
    common: {
      yes: "Yes",
      no: "No",
      cancel: "Cancel",
      delete: "Delete",
      continue: "Continue",
      retry: "Retry",
      accept: "Accept",
      language: "Language",
      german: "Deutsch",
      english: "English",
    },

    // Onboarding
    onboarding: {
      welcome: {
        title: "Welcome to MotoRide",
        subtitle: "Your intelligent weather coach for safe motorcycle tours",
        continue: "Let's go",
      },
      profile: {
        title: "Your Motorcycle Profile",
        subtitle: "Tell us about your bike for personalized recommendations",
        bikeName: "Name of your motorcycle",
        bikeNamePlaceholder: "e.g. My BMW R1250GS",
        bikeType: "Motorcycle type",
        experience: "Riding experience",
        tires: "Tire type",
        rainGear: "Rain gear",
        rainGearDesc: "Do you have waterproof clothing?",
        windSensitivity: "Wind sensitivity",
      },
      disclaimer: {
        title: "Terms of Use & Safety",
        text: "MotoRide Weather provides recommendations based on weather data.\n\nIt does NOT replace the rider's own responsibility.\n\nAlways ride carefully, wear protective gear, and follow traffic laws.",
        accept: "I have understood and agree",
        start: "Accept",
        homeNotice: "⚠️ Recommendation based on weather data – responsibility remains with the rider.",
      },
    },

    // Bike Types
    bikeTypes: {
      sport: "Sport",
      touring: "Touring",
      naked: "Naked",
      adventure: "Adventure",
      cruiser: "Cruiser",
      beginner: "125cc/Beginner",
    },

    // Experience
    experience: {
      beginner: "Beginner",
      experienced: "Experienced",
    },

    // Tire Types
    tireTypes: {
      sport: "Sport",
      touring: "Touring",
      allWeather: "All-Weather",
    },

    // Wind Sensitivity
    windSensitivity: {
      low: "Low",
      medium: "Medium",
      high: "High",
    },

    // Time Windows
    timeWindows: {
      now: "Now",
      oneHour: "+1h",
      threeHours: "+3h",
      today: "Today",
      tomorrow: "Tomorrow",
      betterTimes: "Better times",
      subtitle: "Here are the best times for your ride:",
    },

    // Risk
    risk: {
      notRecommended: "Not recommended",
      withCaution: "With caution",
      goodConditions: "Good to very good conditions",
      scoreFormat: "Score {{score}}/100 — {{bikeName}}",
      low: "Low",
      medium: "Medium",
      high: "High",
    },

    // Road Status
    roadStatus: {
      wet: "Wet",
      drying: "Drying",
      dry: "Dry",
      frost: "Frost risk",
    },

    // Reasons
    reasons: {
      recentRain: "Rain in the last hour",
      strongWind: "Gusts > 55 km/h (crosswind)",
      coldAsphalt: "Asphalt < 10 °C",
      goodConditions: "Good conditions",
      moderateWind: "Moderate wind",
      betterConditions: "Better conditions",
      perfectConditions: "Perfect conditions",
      dryRoads: "Dry roads",
      dryConditions: "Dry conditions",
      lessWind: "Less wind",
    },

    // Buttons
    buttons: {
      details: "Details",
      betterTime: "Better time window",
    },

    // Weather
    weather: {
      details: "Weather Details",
      current: "Current",
      forecast3h: "3-hour forecast",
      temperature: "Temperature",
      wind: "Wind",
      rain: "Rain",
    },

    // Tour
    tour: {
      title: "Plan tour",
      subtitle: "Plan your route and check conditions",
      start: "Start",
      destination: "Destination",
      departureTime: "Departure time",
      useCurrentLocation: "Current location",
      startAddressPlaceholder: "Enter start address...",
      destinationPlaceholder: "Enter destination address...",
      checkRoute: "Check route",
      checking: "Checking route...",
      routePreview: "Route preview",
      mapPlaceholder: "Map will be displayed here",
      riskLegend: "Risk legend",
      segments: "Route segments",
      findAlternativeTime: "Find alternative departure time",
      routeOk: "Route is overall OK",
      routeWarning: "Warning: {{count}} critical section",
    },

    // Bikes
    bikes: {
      title: "My motorcycles",
      default: "Default",
      experience: "Experience",
      tires: "Tires",
      rainGear: "Rain gear",
      comfortTemp: "Comfort temperature",
      windSensitivity: "Wind sensitivity",
      setDefault: "Set as default",
      deleteTitle: "Delete motorcycle",
      deleteMessage: "Do you really want to delete {{name}}?",
      empty: "No motorcycles",
      emptySubtext: "Add your first motorcycle",
    },

    // Settings
    settings: {
      title: "Settings",
      drivingStyle: "Driving style",
      drivingStyleSubtitle: "Adjusts risk assessment to your driving style",
      warnings: "Warnings",
      warningsSubtitle: "Choose which warnings you want to receive",
      windWarning: "Crosswind warning",
      windWarningDesc: "Warning for strong crosswinds",
      stormWarning: "Storm warning",
      stormWarningDesc: "Warning for thunderstorm risk",
      coldWarning: "Cold warning",
      coldWarningDesc: "Warning for low temperatures",
      disclaimer: "Show disclaimer",
      language: "Language",
      languageDesc: "Change app language",
    },

    // Driving Style
    drivingStyle: {
      defensive: "Defensive",
      normal: "Normal",
      sporty: "Sporty",
    },

    // Errors
    errors: {
      weatherLoadFailed: "Weather data could not be loaded",
    },
  },
};

let currentLanguage: 'de' | 'en' = 'de';

// Language will be managed by the app provider
let languageChangeListeners: Array<(lang: 'de' | 'en') => void> = [];

const notifyLanguageChange = (lang: 'de' | 'en') => {
  currentLanguage = lang;
  languageChangeListeners.forEach(listener => listener(lang));
};

export const t = (key: string, params?: Record<string, any>): string => {
  const keys = key.split(".");
  let value: any = translations[currentLanguage];
  
  for (const k of keys) {
    value = value?.[k];
  }
  
  if (typeof value !== "string") {
    // Fallback to English
    value = translations.en;
    for (const k of keys) {
      value = value?.[k];
    }
  }
  
  if (typeof value !== "string") {
    return key; // Return key if translation not found
  }
  
  // Simple parameter replacement
  if (params) {
    return value.replace(/\{\{(\w+)\}\}/g, (match: string, paramKey: string) => {
      return params[paramKey] || match;
    });
  }
  
  return value;
};

export const getCurrentLanguage = (): 'de' | 'en' => currentLanguage;

export const setLanguage = (lang: 'de' | 'en') => {
  if (lang !== 'de' && lang !== 'en') return;
  notifyLanguageChange(lang);
};

export const initializeLanguage = (lang: 'de' | 'en') => {
  currentLanguage = lang;
};

export const onLanguageChange = (listener: (lang: 'de' | 'en') => void) => {
  languageChangeListeners.push(listener);
  return () => {
    languageChangeListeners = languageChangeListeners.filter(l => l !== listener);
  };
};

export const getAvailableLanguages = () => [
  { code: 'de' as const, name: 'Deutsch' },
  { code: 'en' as const, name: 'English' },
];