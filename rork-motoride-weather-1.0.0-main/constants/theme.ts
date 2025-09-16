export const theme = {
  colors: {
    // Haupthintergründe
    background: "#0B0F16",
    backgroundGradientStart: "#0B0F16",
    backgroundGradientEnd: "#121922",
    cardBackground: "#1B2432",
    surface: "#1B2432",
    
    // Text
    text: "#FFFFFF",
    textPrimary: "#FFFFFF",
    textSecondary: "#AAB2C8",
    textTertiary: "#7F8AA6",
    
    // Hauptfarben
    primary: "#2979FF",
    success: "#2E7D32",
    ok: "#2E7D32",
    warning: "#FFB300",
    caution: "#F9A825",
    danger: "#E53935",
    error: "#E53935",
    no: "#E53935",
    info: "#2196F3",
    
    // UI-Elemente
    border: "#2A3441",
    cardBorder: "#1F2937",
    disabled: "#4A5568",
    chipBackground: "#1A2231",
    
    // Badge-Farben
    badgeOk: "#C8F7C5",
    badgeCaution: "#FFF3C0",
    badgeNo: "#FFD0CD",
    
    // Legacy
    bg: "#0B0F16",
    card: "#151C26",
    
    // Basics
    white: "#FFFFFF",
    black: "#000000",
    transparent: "transparent",
  },
  spacing: {
    xs: 8,
    s: 12,
    sm: 12,
    m: 16,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    s: 10,
    sm: 10,
    m: 14,
    md: 14,
    lg: 20,
    xl: 24,
    full: 9999,
  },
  radius: {
    s: 10,
    m: 14,
  },
  shadows: {
    small: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 4,
    },
    large: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
    },
  },
  card: {
    minHeight: {
      small: 84,
    },
  },
  chip: {
    height: 26,
  },
} as const;