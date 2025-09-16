import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Plus, Trash2, Check, ChevronLeft, Search, X } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useBikes, UIBikeProfile } from "@/store/useBikes";
import { theme } from "@/constants/theme";
import { t } from "@/i18n";
import {
  getAllManufacturers,
  getModelsByManufacturer,
  searchMotorcycles,
  getCategoryLabel,
  MotorcycleModel,
} from "@/constants/motorcycles";

const BIKE_TYPES = [
  { value: "sportler", label: "Sportler" },
  { value: "tourer", label: "Tourer" },
  { value: "naked", label: "Naked" },
  { value: "enduro_gs", label: "Enduro/GS" },
  { value: "cruiser", label: "Cruiser" },
  { value: "125", label: "125er" },
] as const;

const TIRE_TYPES = [
  { value: "sport", label: "Sport" },
  { value: "touring", label: "Touring" },
  { value: "allweather", label: "All-Weather" },
] as const;

type SelectionStep = 'manufacturer' | 'model' | 'details';

export default function BikesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { bikes, currentBike, addBike, deleteBike, setCurrentBike } = useBikes();
  const [isAdding, setIsAdding] = useState(false);
  const [selectionStep, setSelectionStep] = useState<SelectionStep>('manufacturer');
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<MotorcycleModel | null>(null);
  const [newBike, setNewBike] = useState<Partial<UIBikeProfile>>({
    name: "",
    type: "naked",
    experience: "experienced",
    tireType: "touring",
    hasRainGear: true,
    comfortTempMin: 10,
    comfortTempMax: 30,
    windSensitivity: "medium",
  });

  const manufacturers = useMemo(() => getAllManufacturers(), []);
  const filteredManufacturers = useMemo(() => {
    if (!searchQuery) return manufacturers;
    return manufacturers.filter(m => 
      m.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [manufacturers, searchQuery]);

  const models = useMemo(() => {
    if (!selectedManufacturer) return [];
    return getModelsByManufacturer(selectedManufacturer);
  }, [selectedManufacturer]);

  const filteredModels = useMemo(() => {
    if (!searchQuery) return models;
    return models.filter(m => 
      m.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [models, searchQuery]);

  const searchResults = useMemo(() => {
    if (!searchQuery || searchQuery.length < 2) return [];
    return searchMotorcycles(searchQuery).slice(0, 20);
  }, [searchQuery]);

  const resetSelection = () => {
    setSelectionStep('manufacturer');
    setSearchQuery("");
    setSelectedManufacturer("");
    setSelectedModel(null);
    setNewBike({
      name: "",
      type: "naked",
      experience: "experienced",
      tireType: "touring",
      hasRainGear: true,
      comfortTempMin: 10,
      comfortTempMax: 30,
      windSensitivity: "medium",
    });
  };

  const handleStartAdding = () => {
    setIsAdding(true);
    resetSelection();
  };

  const handleCancelAdding = () => {
    setIsAdding(false);
    resetSelection();
  };

  const handleManufacturerSelect = (manufacturer: string) => {
    setSelectedManufacturer(manufacturer);
    setSearchQuery("");
    setSelectionStep('model');
  };

  const handleModelSelect = (model: MotorcycleModel) => {
    setSelectedModel(model);
    setNewBike({
      ...newBike,
      name: `${selectedManufacturer} ${model.name}`,
      type: model.category,
    });
    setSelectionStep('details');
  };

  const handleSearchResultSelect = (result: { manufacturer: string; model: MotorcycleModel }) => {
    setSelectedManufacturer(result.manufacturer);
    setSelectedModel(result.model);
    setNewBike({
      ...newBike,
      name: `${result.manufacturer} ${result.model.name}`,
      type: result.model.category,
    });
    setSelectionStep('details');
  };

  const handleAddBike = async () => {
    if (!newBike.name?.trim()) {
      if (Platform.OS === 'web') {
        window.alert("Bitte gib einen Namen für dein Motorrad ein");
      } else {
        Alert.alert("Fehler", "Bitte gib einen Namen für dein Motorrad ein");
      }
      return;
    }

    await addBike(newBike as Omit<UIBikeProfile, "id">);
    setIsAdding(false);
    resetSelection();
  };

  const handleDeleteBike = (id: string) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm("Möchtest du dieses Motorrad wirklich löschen?");
      if (confirmed) {
        deleteBike(id);
      }
    } else {
      Alert.alert(
        "Motorrad löschen",
        "Möchtest du dieses Motorrad wirklich löschen?",
        [
          { text: "Abbrechen", style: "cancel" },
          { text: "Löschen", style: "destructive", onPress: () => deleteBike(id) },
        ]
      );
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft color={theme.colors.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.title}>{t("bikes.title")}</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleStartAdding}
        >
          <Plus color={theme.colors.primary} size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {isAdding && (
          <View style={styles.addBikeCard}>
            {selectionStep === 'manufacturer' && (
              <>
                <Text style={styles.cardTitle}>Hersteller wählen</Text>
                
                <View style={styles.searchContainer}>
                  <Search color={theme.colors.textSecondary} size={20} style={styles.searchIcon} />
                  <TextInput
                    style={styles.searchInput}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder="Hersteller oder Modell suchen..."
                    placeholderTextColor={theme.colors.textSecondary}
                  />
                  {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery("")} style={styles.clearButton}>
                      <X color={theme.colors.textSecondary} size={16} />
                    </TouchableOpacity>
                  )}
                </View>

                {searchQuery.length >= 2 && searchResults.length > 0 && (
                  <>
                    <Text style={styles.sectionTitle}>Suchergebnisse</Text>
                    <FlatList
                      data={searchResults}
                      keyExtractor={(item, index) => `${item.manufacturer}-${item.model.name}-${index}`}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.searchResultItem}
                          onPress={() => handleSearchResultSelect(item)}
                        >
                          <Text style={styles.searchResultManufacturer}>{item.manufacturer}</Text>
                          <Text style={styles.searchResultModel}>{item.model.name}</Text>
                          <Text style={styles.searchResultCategory}>{getCategoryLabel(item.model.category)}</Text>
                        </TouchableOpacity>
                      )}
                      style={styles.searchResults}
                      nestedScrollEnabled
                    />
                  </>
                )}

                {(searchQuery.length < 2 || searchResults.length === 0) && (
                  <>
                    <Text style={styles.sectionTitle}>Hersteller</Text>
                    <FlatList
                      data={filteredManufacturers}
                      keyExtractor={(item) => item}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.manufacturerItem}
                          onPress={() => handleManufacturerSelect(item)}
                        >
                          <Text style={styles.manufacturerText}>{item}</Text>
                          <ChevronLeft 
                            color={theme.colors.textSecondary} 
                            size={20} 
                            style={styles.chevronRight}
                          />
                        </TouchableOpacity>
                      )}
                      style={styles.manufacturerList}
                      nestedScrollEnabled
                    />
                  </>
                )}

                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={handleCancelAdding}
                >
                  <Text style={styles.cancelButtonText}>Abbrechen</Text>
                </TouchableOpacity>
              </>
            )}

            {selectionStep === 'model' && (
              <>
                <View style={styles.stepHeader}>
                  <TouchableOpacity onPress={() => setSelectionStep('manufacturer')} style={styles.backStepButton}>
                    <ChevronLeft color={theme.colors.primary} size={20} />
                  </TouchableOpacity>
                  <Text style={styles.cardTitle}>Modell wählen - {selectedManufacturer}</Text>
                </View>
                
                <View style={styles.searchContainer}>
                  <Search color={theme.colors.textSecondary} size={20} style={styles.searchIcon} />
                  <TextInput
                    style={styles.searchInput}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder="Modell suchen..."
                    placeholderTextColor={theme.colors.textSecondary}
                  />
                  {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery("")} style={styles.clearButton}>
                      <X color={theme.colors.textSecondary} size={16} />
                    </TouchableOpacity>
                  )}
                </View>

                <FlatList
                  data={filteredModels}
                  keyExtractor={(item) => item.name}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.modelItem}
                      onPress={() => handleModelSelect(item)}
                    >
                      <View style={styles.modelInfo}>
                        <Text style={styles.modelName}>{item.name}</Text>
                        <Text style={styles.modelCategory}>{getCategoryLabel(item.category)}</Text>
                        {item.displacement && (
                          <Text style={styles.modelDisplacement}>{item.displacement}ccm</Text>
                        )}
                      </View>
                      <ChevronLeft 
                        color={theme.colors.textSecondary} 
                        size={20} 
                        style={styles.chevronRight}
                      />
                    </TouchableOpacity>
                  )}
                  style={styles.modelList}
                  nestedScrollEnabled
                />

                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={handleCancelAdding}
                >
                  <Text style={styles.cancelButtonText}>Abbrechen</Text>
                </TouchableOpacity>
              </>
            )}

            {selectionStep === 'details' && (
              <>
                <View style={styles.stepHeader}>
                  <TouchableOpacity onPress={() => setSelectionStep('model')} style={styles.backStepButton}>
                    <ChevronLeft color={theme.colors.primary} size={20} />
                  </TouchableOpacity>
                  <Text style={styles.cardTitle}>Details anpassen</Text>
                </View>
                
                <View style={styles.selectedBikeInfo}>
                  <Text style={styles.selectedBikeName}>{newBike.name}</Text>
                  <Text style={styles.selectedBikeCategory}>{getCategoryLabel(newBike.type || 'naked')}</Text>
                </View>

                <Text style={styles.label}>Name (anpassbar)</Text>
                <TextInput
                  style={styles.input}
                  value={newBike.name}
                  onChangeText={(text) => setNewBike({ ...newBike, name: text })}
                  placeholder="Motorrad Name"
                  placeholderTextColor={theme.colors.textSecondary}
                />

                <Text style={styles.label}>Typ</Text>
                <View style={styles.optionsRow}>
                  {BIKE_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type.value}
                      style={[
                        styles.option,
                        newBike.type === type.value && styles.optionActive,
                      ]}
                      onPress={() => setNewBike({ ...newBike, type: type.value })}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          newBike.type === type.value && styles.optionTextActive,
                        ]}
                      >
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>Reifen</Text>
                <View style={styles.optionsRow}>
                  {TIRE_TYPES.map((tire) => (
                    <TouchableOpacity
                      key={tire.value}
                      style={[
                        styles.option,
                        newBike.tireType === tire.value && styles.optionActive,
                      ]}
                      onPress={() => setNewBike({ ...newBike, tireType: tire.value })}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          newBike.tireType === tire.value && styles.optionTextActive,
                        ]}
                      >
                        {tire.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.button, styles.cancelButton]}
                    onPress={handleCancelAdding}
                  >
                    <Text style={styles.cancelButtonText}>Abbrechen</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.button, styles.saveButton]}
                    onPress={handleAddBike}
                  >
                    <Text style={styles.saveButtonText}>Speichern</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        )}

        {bikes.map((bike) => (
          <TouchableOpacity
            key={bike.id}
            style={[
              styles.bikeCard,
              currentBike?.id === bike.id && styles.bikeCardActive,
            ]}
            onPress={() => setCurrentBike(bike.id)}
          >
            <View style={styles.bikeInfo}>
              <Text style={styles.bikeName}>{bike.name}</Text>
              <Text style={styles.bikeDetails}>
                {BIKE_TYPES.find(t => t.value === bike.type)?.label || bike.type} •{" "}
                {TIRE_TYPES.find(t => t.value === bike.tire)?.label || bike.tire}
              </Text>
            </View>
            <View style={styles.bikeActions}>
              {currentBike?.id === bike.id && (
                <Check color={theme.colors.success} size={20} style={styles.checkIcon} />
              )}
              <TouchableOpacity
                onPress={() => handleDeleteBike(bike.id)}
                style={styles.deleteButton}
              >
                <Trash2 color={theme.colors.error} size={18} />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}

        {bikes.length === 0 && !isAdding && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Noch keine Motorräder hinzugefügt</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={handleStartAdding}
            >
              <Plus color={theme.colors.primary} size={20} />
              <Text style={styles.emptyButtonText}>Motorrad hinzufügen</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  backButton: {
    padding: theme.spacing.sm,
  },
  title: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: "bold",
    flex: 1,
    textAlign: "center",
  },
  addButton: {
    padding: theme.spacing.sm,
  },
  scrollView: {
    flex: 1,
    padding: theme.spacing.lg,
    paddingTop: 0,
  },
  addBikeCard: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.medium,
  },
  cardTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: theme.spacing.lg,
  },
  label: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  input: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    color: theme.colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  optionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
  option: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  optionActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  optionText: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  optionTextActive: {
    color: theme.colors.background,
  },
  buttonRow: {
    flexDirection: "row",
    gap: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  button: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cancelButtonText: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    fontWeight: "500",
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
  },
  saveButtonText: {
    color: theme.colors.background,
    fontSize: 16,
    fontWeight: "500",
  },
  bikeCard: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    ...theme.shadows.small,
  },
  bikeCardActive: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  bikeInfo: {
    flex: 1,
  },
  bikeName: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: theme.spacing.xs,
  },
  bikeDetails: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  bikeActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
  },
  checkIcon: {
    marginRight: theme.spacing.sm,
  },
  deleteButton: {
    padding: theme.spacing.sm,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: theme.spacing.xl * 2,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    fontSize: 16,
    marginBottom: theme.spacing.lg,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    backgroundColor: theme.colors.cardBackground,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.small,
  },
  emptyButtonText: {
    color: theme.colors.primary,
    fontSize: 16,
    fontWeight: "500",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
  },
  searchIcon: {
    marginRight: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    padding: theme.spacing.md,
    color: theme.colors.text,
    fontSize: 16,
  },
  clearButton: {
    padding: theme.spacing.sm,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: theme.spacing.md,
  },
  searchResults: {
    maxHeight: 200,
    marginBottom: theme.spacing.lg,
  },
  searchResultItem: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  searchResultManufacturer: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  searchResultModel: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
    marginVertical: theme.spacing.xs,
  },
  searchResultCategory: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  manufacturerList: {
    maxHeight: 300,
    marginBottom: theme.spacing.lg,
  },
  manufacturerItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  manufacturerText: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
  },
  stepHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  backStepButton: {
    padding: theme.spacing.sm,
    marginRight: theme.spacing.md,
  },
  modelList: {
    maxHeight: 300,
    marginBottom: theme.spacing.lg,
  },
  modelItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modelInfo: {
    flex: 1,
  },
  modelName: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "500",
  },
  modelCategory: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginTop: theme.spacing.xs,
  },
  modelDisplacement: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginTop: theme.spacing.xs,
  },
  selectedBikeInfo: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selectedBikeName: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "600",
  },
  selectedBikeCategory: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginTop: theme.spacing.xs,
  },
  chevronRight: {
    transform: [{ rotate: '180deg' }],
  },
});