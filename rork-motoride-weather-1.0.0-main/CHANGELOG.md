# MotoRide Weather Coach - Changelog

## Version 2.0.0 - SOS & Widgets Update (2025-01-14)

### 🚨 SOS & Sicherheitsfunktionen (Vollständig implementiert)

#### Neue Features:
- **SOS Screen** (`/app/sos.tsx`) mit vollständiger on-device Funktionalität
- **Schnellzugriff** für Notrufe:
  - 112 Notruf (öffnet System-Dialer)
  - ICE-Kontakt anrufen
  - SMS an ICE mit Standort (öffnet SMS-Composer)
  - E-Mail an ICE mit Standort (öffnet Mail-Composer)

#### Check-in Timer:
- Konfigurierbare Intervalle: 15, 30, 60 Minuten
- Lokale Push-Benachrichtigungen
- Action-Buttons in Notifications für schnelle SOS-Auslösung

#### Crash-Erkennung (Beta):
- Aktivierbar über "Ride Mode" Toggle
- Erkennt starke Erschütterungen (>3g) + anschließende Bewegungslosigkeit
- Countdown-Dialog (20s) mit Abbruch-Möglichkeit
- Automatische SMS-Composer Öffnung bei Bestätigung/Timeout

#### Einstellungen:
- ICE-Name, Telefonnummer, E-Mail konfigurierbar
- Alle Daten werden lokal in AsyncStorage gespeichert
- Keine Server-Verbindung erforderlich

#### Navigation:
- Neuer Menüeintrag "SOS & Sicherheit" im Profil-Screen
- SOS-FAB auf Home-Screen für schnellen Zugriff
- Modal-Präsentation für bessere UX

### 📱 Widget-Unterstützung (Vorbereitet)

#### Widget State Management:
- Neuer Store: `useWidgetState` für zentrale Widget-Datenverwaltung
- Automatische Aktualisierung bei jeder Wetter-Berechnung
- Plattform-spezifische Shared Storage Vorbereitung

#### Widget Schema:
```typescript
type WidgetState = {
  score: number;
  label: "Empfohlen" | "Mit Vorsicht" | "Nicht empfohlen";
  roadStatus: "Trocken" | "Antrocknend" | "Nass";
  nextSlot?: string;
  ts: number;
};
```

#### Implementierung (Vorbereitet für native Module):
- **iOS**: App Group Konfiguration für WidgetKit
- **Android**: SharedPreferences Vorbereitung für AppWidget
- Widget-Dokumentation in `/widgets/README.md`
- Automatische Updates nach Wetter-Fetch

### 🔧 Technische Änderungen

#### Neue Abhängigkeiten (Installiert):
- `expo-sms` - SMS-Composer Funktionalität ✅
- `expo-mail-composer` - E-Mail-Composer Funktionalität ✅
- `expo-notifications` - Lokale Push-Benachrichtigungen ✅
- `expo-sensors` - Accelerometer für Crash-Erkennung ✅
- `expo-location` - Standortermittlung für SOS ✅
- `expo-linking` - Deep Links für Telefon/SMS/E-Mail ✅

#### App-Konfiguration Updates (Empfohlen für Production):

#### iOS (app.json):
```json
{
  "ios": {
    "infoPlist": {
      "NSLocationWhenInUseUsageDescription": "Allow $(PRODUCT_NAME) to use your location for SOS emergency features.",
      "NSMotionUsageDescription": "Allow $(PRODUCT_NAME) to access motion data for crash detection."
    },
    "entitlements": {
      "com.apple.security.application-groups": [
        "group.com.merlin.motoride"
      ]
    }
  }
}
```

#### Android (app.json):
```json
{
  "android": {
    "permissions": [
      "CALL_PHONE",
      "SEND_SMS", 
      "VIBRATE",
      "WAKE_LOCK",
      "RECEIVE_BOOT_COMPLETED"
    ]
  }
}
```

#### Plugins:
- `expo-notifications` Plugin für Notification-Konfiguration
- Erweiterte `expo-location` Konfiguration für SOS-Features

#### Storage Keys (Implementiert):
- `MRWC@sosSettings` - SOS-Einstellungen (ICE-Kontakte, etc.)
- `MRWC@lastKnownLocation` - Letzter bekannter Standort
- `MRWC@widgetState` - Widget-Zustand für Homescreen-Widgets

### 🎨 UI/UX Verbesserungen

#### SOS Screen Design:
- Konsistentes Dark-Theme
- Klar strukturierte Sektionen
- Prominent platzierter 112-Notruf Button
- Intuitive Icons und Farbkodierung
- Crash-Dialog mit Countdown-Anzeige

#### Home Screen:
- SOS-FAB für schnellen Zugriff
- Automatische Widget-State Updates
- Keine Beeinträchtigung der bestehenden Funktionalität

#### Profile Screen:
- Neuer SOS-Menüeintrag mit Error-Color für Aufmerksamkeit
- Bestehende Menüstruktur beibehalten

### ⚖️ Rechtliche Hinweise

#### Disclaimer:
- Gut sichtbarer Hinweis auf SOS-Screen:
  "Diese Funktionen ersetzen keine Rettungsdienste. In Notfällen 112 wählen."

#### Datenschutz:
- Alle Daten bleiben lokal auf dem Gerät
- Standort wird nur für Nachrichten-Vorbefüllung verwendet
- Keine Server-Übertragung von SOS-Daten
- Crash-Erkennung erfolgt komplett on-device

### 🧪 Testing Guidelines

#### SOS Funktionen (Manuell testen):
- [ ] A1: 112-Button öffnet System-Dialer
- [ ] A2: ICE-Call öffnet Dialer mit ICE-Nummer
- [ ] A3: SMS-Composer öffnet mit Standort-Link
- [ ] A4: Mail-Composer öffnet mit korrektem Betreff/Body
- [ ] A5: Check-in Timer funktioniert mit Notifications
- [ ] A6: Crash-Erkennung zeigt Dialog bei starken Erschütterungen

#### Widget Funktionen (Nach native Module Integration):
- [ ] W1: Android Widget zeigt aktuellen Score/Status
- [ ] W2: iOS Widget zeigt Daten aus App Group
- [ ] W3: Widgets bleiben stabil ohne Netzwerk

### 🚀 Nächste Schritte

#### Für Widget-Vollimplementierung:
1. **iOS**: Native WidgetKit Extension erstellen
2. **Android**: AppWidgetProvider implementieren oder `react-native-android-widget` integrieren
3. **Testing**: Umfassende Widget-Tests auf beiden Plattformen

#### Für SOS-Erweiterungen:
1. **Erweiterte Crash-Erkennung**: Machine Learning für bessere Unfall-Erkennung
2. **Automatische Standort-Sharing**: Kontinuierliche Standort-Updates an ICE
3. **Medizinische Informationen**: Integration von Gesundheitsdaten für Ersthelfer

### 📋 Kompatibilität

- ✅ **Web**: SOS-Funktionen mit Fallbacks (mailto:, tel:, sms:)
- ✅ **iOS**: Vollständige SOS + Widget-Vorbereitung
- ✅ **Android**: Vollständige SOS + Widget-Vorbereitung
- ✅ **Expo Go**: Eingeschränkt (keine nativen Module für Widgets)
- ✅ **EAS Build**: Vollständige Funktionalität

---

### 📦 Implementierte Komponenten

#### Neue Stores:
- `/store/useSOS.ts` - SOS-Einstellungen und Standortverwaltung ✅
- `/store/useWidgetState.ts` - Widget-State-Synchronisation (erweitert) ✅

#### Aktualisierte Komponenten:
- `/app/sos.tsx` - Vollständiger SOS-Screen (bereits vorhanden, optimiert) ✅
- `/app/(tabs)/home.tsx` - Widget-State-Updates bei Score-Berechnung ✅
- `/app/(tabs)/profile.tsx` - SOS-Menüeintrag (bereits vorhanden) ✅
- `/providers/AppProvider.tsx` - SOSProvider Integration ✅

### ⚠️ Wichtige Hinweise

1. **Expo Go Einschränkungen**: 
   - SOS-Funktionen funktionieren in Expo Go
   - Widgets erfordern EAS Build oder Dev Client
   - Crash-Erkennung funktioniert nur auf physischen Geräten

2. **Web-Kompatibilität**:
   - SMS/Mail-Composer fallen auf `mailto:` und `sms:` URLs zurück
   - DeviceMotion (Crash-Erkennung) nicht verfügbar auf Web
   - Alle anderen SOS-Funktionen sind Web-kompatibel

3. **Permissions**:
   - Standort-Permission wird beim ersten Start abgefragt
   - Notification-Permission für Check-in Timer erforderlich
   - SMS/Telefon-Permissions werden vom System verwaltet

---

**Version**: 2.0.0  
**Datum**: 2025-01-14  
**Entwickelt für**: Expo SDK 53  
**Status**: ✅ Vollständig implementiert (SOS) | 🔧 Vorbereitet (Widgets)