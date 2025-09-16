import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  Modal,
  Pressable,
} from "react-native";
import { Camera, User } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { theme } from "@/constants/theme";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

interface ProfileAvatarProps {
  imageUri?: string | null;
  onChange?: (uri: string | null) => void;
  size?: number;
}

const STORAGE_KEY = "profileImageUri";

export default function ProfileAvatar({
  imageUri: propImageUri,
  onChange,
  size = 96,
}: ProfileAvatarProps) {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [showOptions, setShowOptions] = useState(false);
  const scale = useSharedValue(1);

  useEffect(() => {
    loadStoredImage();
  }, []);

  useEffect(() => {
    if (propImageUri !== undefined) {
      setImageUri(propImageUri);
    }
  }, [propImageUri]);

  const loadStoredImage = async () => {
    try {
      const storedUri = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedUri) {
        setImageUri(storedUri);
        onChange?.(storedUri);
      }
    } catch (error) {
      console.error("Error loading profile image:", error);
    }
  };

  const saveImageUri = async (uri: string | null) => {
    try {
      if (uri) {
        await AsyncStorage.setItem(STORAGE_KEY, uri);
      } else {
        await AsyncStorage.removeItem(STORAGE_KEY);
      }
      setImageUri(uri);
      onChange?.(uri);
    } catch (error) {
      console.error("Error saving profile image:", error);
    }
  };

  const requestPermissions = async (type: "camera" | "gallery") => {
    if (type === "camera") {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      return status === "granted";
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      return status === "granted";
    }
  };

  const takePhoto = async () => {
    const hasPermission = await requestPermissions("camera");
    if (!hasPermission) {
      Alert.alert(
        "Kamera-Berechtigung erforderlich",
        "Bitte erlaube den Zugriff auf die Kamera in den Einstellungen."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      await saveImageUri(result.assets[0].uri);
      setShowOptions(false);
    }
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions("gallery");
    if (!hasPermission) {
      Alert.alert(
        "Galerie-Berechtigung erforderlich",
        "Bitte erlaube den Zugriff auf die Galerie in den Einstellungen."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      await saveImageUri(result.assets[0].uri);
      setShowOptions(false);
    }
  };

  const resetImage = () => {
    Alert.alert(
      "Profilbild zurücksetzen",
      "Möchtest du dein Profilbild wirklich entfernen?",
      [
        { text: "Abbrechen", style: "cancel" },
        {
          text: "Entfernen",
          style: "destructive",
          onPress: async () => {
            await saveImageUri(null);
            setShowOptions(false);
          },
        },
      ]
    );
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const renderBottomSheet = () => {
    if (Platform.OS === "web") {
      return null; // Web doesn't support image picker
    }

    return (
      <Modal
        visible={showOptions}
        transparent
        animationType="slide"
        onRequestClose={() => setShowOptions(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowOptions(false)}
        >
          <View style={styles.bottomSheet}>
            <View style={styles.bottomSheetHandle} />
            
            <Text style={styles.bottomSheetTitle}>Profilbild ändern</Text>
            
            <TouchableOpacity
              style={styles.bottomSheetOption}
              onPress={takePhoto}
            >
              <Camera color={theme.colors.primary} size={24} />
              <Text style={styles.bottomSheetOptionText}>Foto aufnehmen</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.bottomSheetOption}
              onPress={pickImage}
            >
              <User color={theme.colors.primary} size={24} />
              <Text style={styles.bottomSheetOptionText}>Aus Galerie wählen</Text>
            </TouchableOpacity>
            
            {imageUri && (
              <TouchableOpacity
                style={[styles.bottomSheetOption, styles.dangerOption]}
                onPress={resetImage}
              >
                <Text style={styles.dangerOptionText}>Zurücksetzen</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              style={[styles.bottomSheetOption, styles.cancelOption]}
              onPress={() => setShowOptions(false)}
            >
              <Text style={styles.cancelOptionText}>Abbrechen</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    );
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => Platform.OS !== "web" && setShowOptions(true)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={Platform.OS === "web"}
      >
        <Animated.View style={animatedStyle}>
          <View style={[styles.container, { width: size, height: size }]}>
            {imageUri ? (
              <Animated.Image
                entering={FadeIn}
                exiting={FadeOut}
                source={{ uri: imageUri }}
                style={[styles.image, { width: size, height: size }]}
              />
            ) : (
              <View style={[styles.placeholder, { width: size, height: size }]}>
                <User color={theme.colors.textSecondary} size={size * 0.5} />
              </View>
            )}
            
            {Platform.OS !== "web" && (
              <View style={styles.cameraIconContainer}>
                <Camera color={theme.colors.white} size={16} />
              </View>
            )}
          </View>
        </Animated.View>
      </TouchableOpacity>
      
      {renderBottomSheet()}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  image: {
    borderRadius: 48,
    borderWidth: 2,
    borderColor: "#3A465C",
  },
  placeholder: {
    borderRadius: 48,
    backgroundColor: "#1B2432",
    borderWidth: 2,
    borderColor: "#3A465C",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: theme.colors.background,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  bottomSheet: {
    backgroundColor: "#1B2432",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 12,
  },
  bottomSheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  bottomSheetTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: theme.colors.text,
    marginBottom: 20,
    textAlign: "center",
  },
  bottomSheetOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    marginBottom: 12,
  },
  bottomSheetOptionText: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: 16,
    fontWeight: "500",
  },
  dangerOption: {
    backgroundColor: "rgba(229, 57, 53, 0.1)",
  },
  dangerOptionText: {
    fontSize: 16,
    color: theme.colors.error,
    fontWeight: "600",
    textAlign: "center",
    flex: 1,
  },
  cancelOption: {
    backgroundColor: theme.colors.border,
    marginTop: 8,
  },
  cancelOptionText: {
    fontSize: 16,
    color: theme.colors.text,
    fontWeight: "500",
    textAlign: "center",
    flex: 1,
  },
});