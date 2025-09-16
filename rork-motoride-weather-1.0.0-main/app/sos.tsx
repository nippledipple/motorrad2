import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  Switch,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { 
  Phone, 
  MessageSquare, 
  Mail, 
  Clock, 
  Shield, 
  Settings as SettingsIcon,
  AlertTriangle,
  Play,
  Pause,
  X
} from "lucide-react-native";
import { Stack } from "expo-router";
import * as Linking from "expo-linking";
import * as SMS from "expo-sms";
import * as MailComposer from "expo-mail-composer";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { DeviceMotion } from "expo-sensors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { theme } from "@/constants/theme";

type SOSSettings = {
  iceName: string;
  icePhone: string;
  iceEmail?: string;
  defaultCheckin: number;
  rideMode: boolean;
};

type LastKnownLocation = {
  lat: number;
  lon: number;
  ts: number;
};

const STORAGE_KEYS = {
  SOS_SETTINGS: "MRWC@sosSettings",
  LAST_LOCATION: "MRWC@lastKnownLocation",
};

const DEFAULT_SETTINGS: SOSSettings = {
  iceName: "",
  icePhone: "",
  iceEmail: "",
  defaultCheckin: 30,
  rideMode: false,
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function SOSScreen() {
  const insets = useSafeAreaInsets();
  const [settings, setSettings] = useState<SOSSettings>(DEFAULT_SETTINGS);
  const [checkinTimer, setCheckinTimer] = useState<number | null>(null);
  const [checkinDuration, setCheckinDuration] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [crashDialogVisible, setCrashDialogVisible] = useState(false);
  const [crashCountdown, setCrashCountdown] = useState(20);
  const [motionSubscription, setMotionSubscription] = useState<{ remove: () => void } | null>(null);
  const [lastAcceleration, setLastAcceleration] = useState({ x: 0, y: 0, z: 0 });
  const [lowMotionCount, setLowMotionCount] = useState(0);

  useEffect(() => {
    loadSettings();
    requestPermissions();
    return () => {
      if (motionSubscription) {
        motionSubscription.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (settings.rideMode && !motionSubscription) {
      startCrashDetection();
    } else if (!settings.rideMode && motionSubscription) {
      stopCrashDetection();
    }
  }, [settings.rideMode]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (crashDialogVisible && crashCountdown > 0) {
      interval = setInterval(() => {
        setCrashCountdown(prev => {
          if (prev <= 1) {
            handleCrashConfirmed();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [crashDialogVisible, crashCountdown]);

  const requestPermissions = async () => {
    try {
      await Location.requestForegroundPermissionsAsync();
      await Notifications.requestPermissionsAsync();
    } catch (error) {
      console.error('Permission request failed:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.SOS_SETTINGS);
      if (stored) {
        setSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load SOS settings:', error);
    }
  };

  const saveSettings = async (newSettings: SOSSettings) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SOS_SETTINGS, JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Failed to save SOS settings:', error);
    }
  };

  const getCurrentLocation = async (): Promise<LastKnownLocation | null> => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const locationData = {
        lat: location.coords.latitude,
        lon: location.coords.longitude,
        ts: Date.now(),
      };
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_LOCATION, JSON.stringify(locationData));
      return locationData;
    } catch (error) {
      console.error('Failed to get location:', error);
      // Try to get last known location
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.LAST_LOCATION);
        return stored ? JSON.parse(stored) : null;
      } catch {
        return null;
      }
    }
  };

  const formatLocationMessage = (location: LastKnownLocation | null) => {
    if (!location) {
      return "SOS - Bitte um Hilfe! Standort konnte nicht ermittelt werden.";
    }
    const mapsLink = `https://maps.google.com/?q=${location.lat},${location.lon}`;
    return `SOS - Bitte um Hilfe! Mein Standort: ${mapsLink}`;
  };

  const handleEmergencyCall = () => {
    Linking.openURL('tel:112');
  };

  const handleICECall = () => {
    if (!settings.icePhone) {
      Alert.alert('Fehler', 'Bitte ICE-Kontakt in den Einstellungen hinterlegen.');
      return;
    }
    Linking.openURL(`tel:${settings.icePhone}`);
  };

  const handleICESMS = async () => {
    if (!settings.icePhone) {
      Alert.alert('Fehler', 'Bitte ICE-Kontakt in den Einstellungen hinterlegen.');
      return;
    }

    const location = await getCurrentLocation();
    const message = formatLocationMessage(location);

    try {
      const isAvailable = await SMS.isAvailableAsync();
      if (isAvailable) {
        await SMS.sendSMSAsync([settings.icePhone], message);
      } else {
        // Fallback to system SMS
        const smsUrl = `sms:${settings.icePhone}?body=${encodeURIComponent(message)}`;
        await Linking.openURL(smsUrl);
      }
    } catch (error) {
      console.error('SMS failed:', error);
      Alert.alert('Fehler', 'SMS konnte nicht geöffnet werden.');
    }
  };

  const handleICEEmail = async () => {
    if (!settings.iceEmail) {
      Alert.alert('Fehler', 'Bitte ICE-E-Mail in den Einstellungen hinterlegen.');
      return;
    }

    const location = await getCurrentLocation();
    const message = formatLocationMessage(location);

    try {
      const isAvailable = await MailComposer.isAvailableAsync();
      if (isAvailable) {
        await MailComposer.composeAsync({
          recipients: [settings.iceEmail],
          subject: 'SOS – Bitte um Hilfe',
          body: message,
        });
      } else {
        // Fallback to mailto
        const mailtoUrl = `mailto:${settings.iceEmail}?subject=${encodeURIComponent('SOS – Bitte um Hilfe')}&body=${encodeURIComponent(message)}`;
        await Linking.openURL(mailtoUrl);
      }
    } catch (error) {
      console.error('Email failed:', error);
      Alert.alert('Fehler', 'E-Mail konnte nicht geöffnet werden.');
    }
  };

  const startCheckinTimer = async () => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Check-in Erinnerung',
          body: 'Alles ok? Bitte bestätigen oder SOS auslösen.',
          data: { type: 'checkin' },
        },
        trigger: {
          seconds: checkinDuration * 60,
        } as any,
      });
      setCheckinTimer(Date.now() + checkinDuration * 60 * 1000);
      setIsTimerActive(true);
    } catch (error) {
      console.error('Failed to schedule notification:', error);
      Alert.alert('Fehler', 'Timer konnte nicht gestartet werden.');
    }
  };

  const stopCheckinTimer = async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      setCheckinTimer(null);
      setIsTimerActive(false);
    } catch (error) {
      console.error('Failed to cancel notifications:', error);
    }
  };

  const startCrashDetection = () => {
    if (Platform.OS === 'web') return;
    
    const subscription = DeviceMotion.addListener(({ acceleration }: any) => {
      if (!acceleration) return;
      
      const { x, y, z } = acceleration;
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      
      // Detect strong impact (>3g)
      if (magnitude > 3.0) {
        setLowMotionCount(0);
        // Start monitoring for low motion
        setTimeout(() => checkForLowMotion(), 1000);
      }
      
      setLastAcceleration({ x, y, z });
    });
    
    setMotionSubscription(subscription);
  };

  const checkForLowMotion = () => {
    const { x, y, z } = lastAcceleration;
    const magnitude = Math.sqrt(x * x + y * y + z * z);
    
    if (magnitude < 0.5) {
      setLowMotionCount(prev => {
        const newCount = prev + 1;
        if (newCount >= 10) { // 10 seconds of low motion
          triggerCrashDialog();
          return 0;
        }
        return newCount;
      });
      setTimeout(() => checkForLowMotion(), 1000);
    } else {
      setLowMotionCount(0);
    }
  };

  const stopCrashDetection = () => {
    if (motionSubscription) {
      motionSubscription.remove();
      setMotionSubscription(null);
    }
  };

  const triggerCrashDialog = () => {
    setCrashDialogVisible(true);
    setCrashCountdown(20);
  };

  const handleCrashConfirmed = () => {
    setCrashDialogVisible(false);
    handleICESMS();
  };

  const handleCrashCanceled = () => {
    setCrashDialogVisible(false);
    setCrashCountdown(20);
  };

  const renderQuickAccess = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Schnellzugriff</Text>
      
      <TouchableOpacity style={styles.emergencyButton} onPress={handleEmergencyCall}>
        <Phone color={theme.colors.error} size={24} />
        <Text style={styles.emergencyButtonText}>112 anrufen</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.actionButton} onPress={handleICECall}>
        <Phone color={theme.colors.primary} size={20} />
        <Text style={styles.actionButtonText}>ICE-Kontakt anrufen</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.actionButton} onPress={handleICESMS}>
        <MessageSquare color={theme.colors.primary} size={20} />
        <Text style={styles.actionButtonText}>SMS an ICE (mit Standort)</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.actionButton} onPress={handleICEEmail}>
        <Mail color={theme.colors.primary} size={20} />
        <Text style={styles.actionButtonText}>E-Mail an ICE (mit Standort)</Text>
      </TouchableOpacity>
    </View>
  );

  const renderCheckinTimer = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Check-in Timer</Text>
      
      <View style={styles.timerControls}>
        <View style={styles.durationButtons}>
          {[15, 30, 60].map(duration => (
            <TouchableOpacity
              key={duration}
              style={[
                styles.durationButton,
                checkinDuration === duration && styles.durationButtonActive
              ]}
              onPress={() => setCheckinDuration(duration)}
            >
              <Text style={[
                styles.durationButtonText,
                checkinDuration === duration && styles.durationButtonTextActive
              ]}>
                {duration} Min
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <TouchableOpacity
          style={[
            styles.timerButton,
            isTimerActive && styles.timerButtonActive
          ]}
          onPress={isTimerActive ? stopCheckinTimer : startCheckinTimer}
        >
          {isTimerActive ? (
            <Pause color={theme.colors.background} size={20} />
          ) : (
            <Play color={theme.colors.background} size={20} />
          )}
          <Text style={styles.timerButtonText}>
            {isTimerActive ? 'Timer stoppen' : 'Timer starten'}
          </Text>
        </TouchableOpacity>
        
        {isTimerActive && checkinTimer && (
          <Text style={styles.timerStatus}>
            Timer läuft bis {new Date(checkinTimer).toLocaleTimeString()}
          </Text>
        )}
      </View>
    </View>
  );

  const renderRideMode = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Ride Mode (Crash-Erkennung Beta)</Text>
      
      <View style={styles.switchRow}>
        <View style={styles.switchContent}>
          <Text style={styles.switchLabel}>Crash-Erkennung</Text>
          <Text style={styles.switchDescription}>
            Erkennt starke Erschütterungen und zeigt Sicherheitsdialog
          </Text>
        </View>
        <Switch
          value={settings.rideMode}
          onValueChange={(value) => saveSettings({ ...settings, rideMode: value })}
          trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
          thumbColor={theme.colors.background}
        />
      </View>
    </View>
  );

  const renderSettings = () => (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.settingsHeader}
        onPress={() => setShowSettings(!showSettings)}
      >
        <SettingsIcon color={theme.colors.primary} size={20} />
        <Text style={styles.sectionTitle}>Einstellungen</Text>
      </TouchableOpacity>
      
      {showSettings && (
        <View style={styles.settingsContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ICE-Name</Text>
            <TextInput
              style={styles.textInput}
              value={settings.iceName}
              onChangeText={(text) => saveSettings({ ...settings, iceName: text })}
              placeholder="Name des Notfallkontakts"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ICE-Telefonnummer</Text>
            <TextInput
              style={styles.textInput}
              value={settings.icePhone}
              onChangeText={(text) => saveSettings({ ...settings, icePhone: text })}
              placeholder="+49 123 456789"
              placeholderTextColor={theme.colors.textSecondary}
              keyboardType="phone-pad"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ICE-E-Mail (optional)</Text>
            <TextInput
              style={styles.textInput}
              value={settings.iceEmail}
              onChangeText={(text) => saveSettings({ ...settings, iceEmail: text })}
              placeholder="notfall@example.com"
              placeholderTextColor={theme.colors.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>
      )}
    </View>
  );

  const renderDisclaimer = () => (
    <View style={styles.disclaimer}>
      <AlertTriangle color={theme.colors.warning} size={20} />
      <Text style={styles.disclaimerText}>
        Diese Funktionen ersetzen keine Rettungsdienste. In Notfällen 112 wählen.
      </Text>
    </View>
  );

  const renderCrashDialog = () => {
    if (!crashDialogVisible) return null;
    
    return (
      <View style={styles.crashOverlay}>
        <View style={styles.crashDialog}>
          <AlertTriangle color={theme.colors.error} size={48} />
          <Text style={styles.crashTitle}>Unfall erkannt?</Text>
          <Text style={styles.crashMessage}>
            SOS wird automatisch in {crashCountdown} Sekunden ausgelöst
          </Text>
          
          <View style={styles.crashButtons}>
            <TouchableOpacity
              style={styles.crashCancelButton}
              onPress={handleCrashCanceled}
            >
              <X color={theme.colors.text} size={20} />
              <Text style={styles.crashCancelText}>Abbrechen</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.crashConfirmButton}
              onPress={handleCrashConfirmed}
            >
              <Phone color={theme.colors.background} size={20} />
              <Text style={styles.crashConfirmText}>SOS jetzt</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <>
      <Stack.Screen options={{ 
        title: "SOS & Sicherheit",
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.text,
      }} />
      
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {renderQuickAccess()}
          {renderCheckinTimer()}
          {renderRideMode()}
          {renderSettings()}
          {renderDisclaimer()}
          
          <View style={styles.bottomSpacer} />
        </ScrollView>
        
        {renderCrashDialog()}
      </View>
    </>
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
  section: {
    margin: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.medium,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: theme.spacing.md,
  },
  emergencyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.error,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
  },
  emergencyButtonText: {
    color: theme.colors.background,
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: theme.spacing.sm,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    marginBottom: theme.spacing.sm,
  },
  actionButtonText: {
    color: theme.colors.primary,
    fontSize: 16,
    fontWeight: "500",
    marginLeft: theme.spacing.sm,
  },
  timerControls: {
    gap: theme.spacing.md,
  },
  durationButtons: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  durationButton: {
    flex: 1,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center",
  },
  durationButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  durationButtonText: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "500",
  },
  durationButtonTextActive: {
    color: theme.colors.background,
  },
  timerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.md,
    backgroundColor: theme.colors.success,
    borderRadius: theme.borderRadius.md,
  },
  timerButtonActive: {
    backgroundColor: theme.colors.warning,
  },
  timerButtonText: {
    color: theme.colors.background,
    fontSize: 16,
    fontWeight: "600",
    marginLeft: theme.spacing.sm,
  },
  timerStatus: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    textAlign: "center",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchContent: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  switchLabel: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
  },
  switchDescription: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginTop: theme.spacing.xs,
  },
  settingsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  settingsContent: {
    gap: theme.spacing.md,
  },
  inputGroup: {
    gap: theme.spacing.xs,
  },
  inputLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "500",
  },
  textInput: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.text,
    fontSize: 16,
  },
  disclaimer: {
    flexDirection: "row",
    alignItems: "center",
    margin: theme.spacing.lg,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.warning,
  },
  disclaimerText: {
    color: theme.colors.text,
    fontSize: 14,
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  crashOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  crashDialog: {
    margin: theme.spacing.lg,
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    alignItems: "center",
    ...theme.shadows.large,
  },
  crashTitle: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: "bold",
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  crashMessage: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    textAlign: "center",
    marginBottom: theme.spacing.xl,
  },
  crashButtons: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  crashCancelButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  crashCancelText: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
    marginLeft: theme.spacing.sm,
  },
  crashConfirmButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: theme.spacing.md,
    backgroundColor: theme.colors.error,
    borderRadius: theme.borderRadius.md,
  },
  crashConfirmText: {
    color: theme.colors.background,
    fontSize: 16,
    fontWeight: "600",
    marginLeft: theme.spacing.sm,
  },
  bottomSpacer: {
    height: 100,
  },
});