import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Dimensions
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../store';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { 
  lightTheme, 
  darkTheme, 
  colors, 
  typography, 
  spacing, 
  shadows, 
  borderRadius 
} from '../constants/theme';
import { responsiveDimensions } from '../utils/responsive';
import { RootState } from '../store';
import { 
  fetchYears, 
  fetchMakes, 
  fetchModels, 
  setSelectedYear, 
  setSelectedMake, 
  setSelectedModel,
  clearSelection
} from '../store/slices/vehicleSlice';


interface VehicleSelectorProps {
  onVehicleSelect: (vehicle: {
    year: number;
    make: string;
    model: string;
    vehicleId: string;
  }) => void;
  style?: any;
  compact?: boolean;
}

interface PickerModalProps {
  visible: boolean;
  title: string;
  data: any[];
  onSelect: (item: any) => void;
  onClose: () => void;
  searchable?: boolean;
  loading?: boolean;
}

const PickerModal: React.FC<PickerModalProps> = ({
  visible,
  title,
  data,
  onSelect,
  onClose,
  searchable = false,
  loading = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredData, setFilteredData] = useState(data);
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  useEffect(() => {
    if (searchable && searchQuery) {
      const filtered = data.filter(item => 
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.toString().toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredData(filtered);
    } else {
      setFilteredData(data);
    }
  }, [data, searchQuery, searchable]);

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={[styles.modalItem, { backgroundColor: currentTheme.colors.surface }]}
      onPress={() => {
        onSelect(item);
        setSearchQuery('');
      }}
      activeOpacity={0.7}
    >
      <Text style={[styles.modalItemText, { color: currentTheme.colors.textPrimary }]}>
        {typeof item === 'object' ? item.name : item}
      </Text>
      <Icon name="chevron-right" size={20} color={currentTheme.colors.text} />
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.modalContainer, { backgroundColor: currentTheme.colors.background }]}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.modalCloseButton}>
            <Icon name="close" size={24} color={currentTheme.colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: currentTheme.colors.textPrimary }]}>{title}</Text>
          <View style={styles.modalCloseButton} />
        </View>

        {searchable && (
          <View style={[styles.searchContainer, { backgroundColor: currentTheme.colors.surface, borderColor: currentTheme.colors.border }]}>
            <Icon name="magnify" size={20} color={currentTheme.colors.text} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: currentTheme.colors.textPrimary }]}
              placeholder={`Search ${title.toLowerCase()}...`}
              placeholderTextColor={currentTheme.colors.text}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus={false}
            />
          </View>
        )}

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={currentTheme.colors.primary} />
            <Text style={[styles.loadingText, { color: currentTheme.colors.text }]}>Loading {title.toLowerCase()}...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredData}
            renderItem={renderItem}
            keyExtractor={(item, index) => 
              typeof item === 'object' ? item.id?.toString() || index.toString() : index.toString()
            }
            style={styles.modalList}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}
      </View>
    </Modal>
  );
};

export const VehicleSelector: React.FC<VehicleSelectorProps> = ({
  onVehicleSelect,
  style,
  compact = false
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    years,
    makes,
    models,
    selectedYear,
    selectedMake,
    selectedModel,
    loading,
    error,
    theme
  } = useSelector((state: RootState) => ({
    ...state.vehicle,
    theme: state.ui.theme
  }));

  const [modalVisible, setModalVisible] = useState('');
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;
  
  useEffect(() => {
    if (years.length === 0) {
      dispatch(fetchYears());
    }
  }, [dispatch, years.length]);

  useEffect(() => {
    if (selectedYear && selectedMake && selectedModel) {
      onVehicleSelect({
        year: selectedYear,
        make: selectedMake.name,
        model: selectedModel.name,
        vehicleId: selectedModel.id
      });
    }
  }, [selectedYear, selectedMake, selectedModel, onVehicleSelect]);

  const handleYearSelect = useCallback((year: number) => {
    dispatch(setSelectedYear(year));
    dispatch(setSelectedMake(null));
    dispatch(setSelectedModel(null));
    dispatch(fetchMakes(year));
    setModalVisible('');
  }, [dispatch]);

  const handleMakeSelect = useCallback((make: any) => {
    dispatch(setSelectedMake(make));
    dispatch(setSelectedModel(null));
    dispatch(fetchModels({ year: selectedYear!, makeId: make.id }));
    setModalVisible('');
  }, [dispatch, selectedYear]);

  const handleModelSelect = useCallback((model: any) => {
    dispatch(setSelectedModel(model));
    setModalVisible('');
  }, [dispatch]);

  const handleClearSelection = () => {
    dispatch(clearSelection());
  };

  const renderSelectorButton = (
    label: string,
    value: string | null,
    onPress: () => void,
    disabled = false
  ) => (
    <TouchableOpacity
      style={[
        styles.selectorButton,
        compact && styles.compactButton,
        disabled && styles.disabledButton
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.selectorLabel, { color: disabled ? currentTheme.colors.text : currentTheme.colors.text }]}>
            {label}
          </Text>
          <Text style={[
            styles.selectorValue, 
            { color: value ? currentTheme.colors.textPrimary : currentTheme.colors.text },
            disabled && { color: currentTheme.colors.text }
          ]}>
            {value || `Select ${label}`}
          </Text>
        </View>
        <Icon 
          name={disabled ? "lock" : "chevron-down"} 
          size={20} 
          color={disabled ? currentTheme.colors.text : currentTheme.colors.text} 
        />
      </View>
    </TouchableOpacity>
  );

  if (compact) {
    return (
      <View style={[styles.compactContainer, { backgroundColor: currentTheme.colors.surface }, style]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12 }}>
          <View style={{ flex: 1 }}>
            {selectedYear && selectedMake && selectedModel ? (
              <Text style={[styles.selectedVehicleText, { color: currentTheme.colors.textPrimary }]}>
                {selectedYear} {selectedMake.name} {selectedModel.name}
              </Text>
            ) : (
              <Text style={[styles.selectVehicleText, { color: currentTheme.colors.text }]}>Select Your Vehicle</Text>
            )}
          </View>
          <TouchableOpacity 
            onPress={() => setModalVisible('year')}
            style={styles.compactEditButton}
          >
            <Icon name="pencil" size={16} color={currentTheme.colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Modals */}
        <PickerModal
          visible={modalVisible === 'year'}
          title="Select Year"
          data={years}
          onSelect={handleYearSelect}
          onClose={() => setModalVisible('')}
          loading={loading.years}
        />
        
        <PickerModal
          visible={modalVisible === 'make'}
          title="Select Make"
          data={makes}
          onSelect={handleMakeSelect}
          onClose={() => setModalVisible('')}
          searchable={true}
          loading={loading.makes}
        />
        
        <PickerModal
          visible={modalVisible === 'model'}
          title="Select Model"
          data={models}
          onSelect={handleModelSelect}
          onClose={() => setModalVisible('')}
          searchable={true}
          loading={loading.models}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.colors.surface }, style]}>
      <View style={[styles.header, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
        <Text style={[styles.title, { color: currentTheme.colors.textPrimary }]}>Select Your Vehicle</Text>
        {(selectedYear || selectedMake || selectedModel) && (
          <TouchableOpacity onPress={handleClearSelection} style={styles.clearButton}>
            <Text style={[styles.clearButtonText, { color: currentTheme.colors.primary }]}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ gap: 16 }}>
        {/* Year Selector */}
        {renderSelectorButton(
          "Year",
          selectedYear?.toString() || null,
          () => setModalVisible('year')
        )}

        {/* Make Selector */}
        {renderSelectorButton(
          "Make",
          selectedMake?.name || null,
          () => setModalVisible('make'),
          !selectedYear
        )}

        {/* Model Selector */}
        {renderSelectorButton(
          "Model",
          selectedModel?.name || null,
          () => setModalVisible('model'),
          !selectedMake
        )}
      </View>

      {/* Loading indicator */}
      {(loading.makes || loading.models) && (
        <View style={styles.inlineLoading}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.loadingText}>
            Loading {loading.makes ? 'makes' : 'models'}...
          </Text>
        </View>
      )}

      {/* Error message */}
      {error && (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={16} color={colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Modals */}
      <PickerModal
        visible={modalVisible === 'year'}
        title="Select Year"
        data={years}
        onSelect={handleYearSelect}
        onClose={() => setModalVisible('')}
        loading={loading.years}
      />
      
      <PickerModal
        visible={modalVisible === 'make'}
        title="Select Make"
        data={makes}
        onSelect={handleMakeSelect}
        onClose={() => setModalVisible('')}
        searchable={true}
        loading={loading.makes}
      />
      
      <PickerModal
        visible={modalVisible === 'model'}
        title="Select Model"
        data={models}
        onSelect={handleModelSelect}
        onClose={() => setModalVisible('')}
        searchable={true}
        loading={loading.models}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  
  compactContainer: {
    marginBottom: spacing.sm,
  },
  
  header: {
    marginBottom: spacing.md,
  },
  
  title: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.textPrimary,
  },
  
  clearButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  
  clearButtonText: {
    fontSize: typography.fontSize.body,
    color: colors.primary,
    fontWeight: typography.fontWeight.medium as any,
  },
  
  selectorButton: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  
  compactButton: {
    padding: 8,
  },
  
  disabledButton: {
    opacity: 0.6,
  },
  
  selectorLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  
  selectorValue: {
    fontSize: 14,
    fontWeight: '400',
  },
  
  placeholderText: {
    color: colors.placeholder,
  },
  
  disabledText: {
    color: colors.disabled,
  },
  
  selectedVehicleText: {
    fontSize: typography.fontSize.body,
    color: colors.textPrimary,
    fontWeight: typography.fontWeight.medium as any,
  },
  
  selectVehicleText: {
    fontSize: typography.fontSize.body,
    color: colors.placeholder,
  },
  
  compactEditButton: {
    padding: spacing.xs,
  },
  
  inlineLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  
  loadingText: {
    fontSize: typography.fontSize.caption,
    color: colors.text,
  },
  
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  
  errorText: {
    fontSize: typography.fontSize.caption,
    color: colors.error,
  },
  
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
    ...shadows.small,
  },
  
  modalTitle: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.semibold as any,
    color: colors.textPrimary,
  },
  
  modalCloseButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  
  searchIcon: {
    marginRight: spacing.sm,
  },
  
  searchInput: {
    flex: 1,
    height: responsiveDimensions.components.inputHeight,
    fontSize: typography.fontSize.body,
    color: colors.textPrimary,
  },
  
  modalList: {
    flex: 1,
  },
  
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  
  modalItemText: {
    fontSize: typography.fontSize.body,
    color: colors.textPrimary,
    flex: 1,
  },
  
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing.md,
  },
  
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
});

export default VehicleSelector;