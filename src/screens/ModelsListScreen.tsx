import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Searchbar, ActivityIndicator, Chip } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState, AppDispatch } from '@/store';
import { fetchModels, clearModels } from '@/store/slices/catalogSlice';
import { Model } from '@/types';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';

type ModelsListRouteProp = RouteProp<{
  params: {
    brandId: string;
    brandName: string;
  };
}, 'params'>;

const ModelsListScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<ModelsListRouteProp>();
  const dispatch = useDispatch<AppDispatch>();
  
  const { brandId, brandName } = route.params;
  
  const { models, loading, error, theme } = useSelector((state: RootState) => ({
    models: state.catalog.models,
    loading: state.catalog.loading,
    error: state.catalog.error,
    theme: state.ui.theme,
  }));

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYearRange, setSelectedYearRange] = useState<string | null>(null);

  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  // Filter models based on search query and year range
  const filteredModels = useMemo(() => {
    let filtered = models;
    
    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(model =>
        model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        model.variant?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Filter by year range
    if (selectedYearRange) {
      const [startYear, endYear] = selectedYearRange.split('-').map(Number);
      filtered = filtered.filter(model =>
        model.year >= startYear && model.year <= endYear
      );
    }
    
    return filtered;
  }, [models, searchQuery, selectedYearRange]);

  // Group models by year
  const groupedModels = useMemo(() => {
    const groups: { [key: number]: Model[] } = {};
    
    filteredModels.forEach(model => {
      if (!groups[model.year]) {
        groups[model.year] = [];
      }
      groups[model.year].push(model);
    });
    
    // Sort models within each year
    Object.keys(groups).forEach(year => {
      groups[parseInt(year)].sort((a, b) => a.name.localeCompare(b.name));
    });
    
    return groups;
  }, [filteredModels]);

  // Get available year ranges for filters
  const yearRanges = useMemo(() => {
    const years = models.map(model => model.year);
    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);
    
    const ranges: string[] = [];
    const currentYear = new Date().getFullYear();
    
    if (years.length > 0) {
      ranges.push(`${currentYear - 5}-${currentYear}`); // Last 5 years
      ranges.push(`${currentYear - 10}-${currentYear - 6}`); // 6-10 years ago
      ranges.push(`${minYear}-${currentYear - 11}`); // Older than 10 years
    }
    
    return ranges.filter(range => {
      const [start, end] = range.split('-').map(Number);
      return years.some(year => year >= start && year <= end);
    });
  }, [models]);

  const sortedYears = useMemo(() => {
    return Object.keys(groupedModels).map(Number).sort((a, b) => b - a);
  }, [groupedModels]);

  useEffect(() => {
    if (models.length === 0 || models[0]?.brandId !== brandId) {
      dispatch(fetchModels(brandId));
    }
  }, [dispatch, brandId, models]);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: `${brandName} Models`,
    });
  }, [navigation, brandName]);

  const handleRefresh = async () => {
    setRefreshing(true);
    dispatch(clearModels());
    await dispatch(fetchModels(brandId));
    setRefreshing(false);
  };

  const handleModelSelect = (model: Model) => {
    navigation.navigate('SparePartsList', {
      brandId,
      modelId: model.id,
      modelName: model.name,
      brandName,
      year: model.year,
    });
  };

  const renderModelItem = ({ item }: { item: Model }) => (
    <TouchableOpacity
      style={[styles.modelItem, { backgroundColor: currentTheme.colors.surface }]}
      onPress={() => handleModelSelect(item)}
      activeOpacity={0.7}
    >
      <View style={styles.modelContent}>
        <View style={[styles.modelIcon, { backgroundColor: currentTheme.colors.primary + '20' }]}>
          <Icon name="car-side" size={28} color={currentTheme.colors.primary} />
        </View>
        
        <View style={styles.modelInfo}>
          <Text style={[styles.modelName, { color: currentTheme.colors.textPrimary }]}>
            {item.name}
          </Text>
          {item.variant && (
            <Text style={[styles.modelVariant, { color: currentTheme.colors.text }]}>
              {item.variant}
            </Text>
          )}
          <View style={styles.modelMeta}>
            <Chip
              mode="outlined"
              compact
              style={[styles.yearChip, { borderColor: currentTheme.colors.primary }]}
              textStyle={{ color: currentTheme.colors.primary, fontSize: 12 }}
            >
              {item.year}
            </Chip>
            {item.engine && (
              <Text style={[styles.engineInfo, { color: currentTheme.colors.text }]}>
                {item.engine}
              </Text>
            )}
          </View>
          {item.partsCount && (
            <Text style={[styles.partsCount, { color: currentTheme.colors.text }]}>
              {item.partsCount} parts available
            </Text>
          )}
        </View>
        
        <Icon name="chevron-right" size={24} color={currentTheme.colors.text} />
      </View>
    </TouchableOpacity>
  );

  const renderYearHeader = (year: number) => (
    <View style={[styles.yearHeader, { backgroundColor: currentTheme.colors.background }]}>
      <Text style={[styles.yearHeaderText, { color: currentTheme.colors.textPrimary }]}>
        {year}
      </Text>
    </View>
  );

  const renderGroupedData = () => {
    const sections: Array<{ type: 'header' | 'item'; data: number | Model }> = [];
    
    sortedYears.forEach(year => {
      sections.push({ type: 'header', data: year });
      groupedModels[year].forEach(model => {
        sections.push({ type: 'item', data: model });
      });
    });
    
    return sections;
  };

  const renderItem = ({ item }: { item: { type: 'header' | 'item'; data: number | Model } }) => {
    if (item.type === 'header') {
      return renderYearHeader(item.data as number);
    }
    return renderModelItem({ item: item.data as Model });
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="car-off" size={64} color={currentTheme.colors.text} />
      <Text style={[styles.emptyStateTitle, { color: currentTheme.colors.textPrimary }]}>
        {searchQuery || selectedYearRange ? 'No models found' : 'No models available'}
      </Text>
      <Text style={[styles.emptyStateSubtitle, { color: currentTheme.colors.text }]}>
        {searchQuery || selectedYearRange
          ? 'Try adjusting your search or filters'
          : 'Pull down to refresh and try again'
        }
      </Text>
    </View>
  );

  const renderLoadingState = () => (
    <View style={styles.loadingState}>
      <ActivityIndicator size="large" color={currentTheme.colors.primary} />
      <Text style={[styles.loadingText, { color: currentTheme.colors.text }]}>
        Loading models...
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <ResponsiveContainer>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Searchbar
            placeholder="Search models..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={[styles.searchBar, { backgroundColor: currentTheme.colors.surface }]}
            inputStyle={{ color: currentTheme.colors.text }}
            iconColor={currentTheme.colors.text}
            placeholderTextColor={currentTheme.colors.text}
            theme={{
              colors: {
                primary: currentTheme.colors.primary,
              }
            }}
          />
        </View>

        {/* Year Range Filters */}
        {yearRanges.length > 0 && (
          <View style={styles.filtersContainer}>
            <Text style={[styles.filtersTitle, { color: currentTheme.colors.text }]}>
              Filter by year:
            </Text>
            <View style={styles.filtersRow}>
              <Chip
                mode={selectedYearRange === null ? 'flat' : 'outlined'}
                selected={selectedYearRange === null}
                onPress={() => setSelectedYearRange(null)}
                style={styles.filterChip}
                textStyle={{ fontSize: 12 }}
              >
                All Years
              </Chip>
              {yearRanges.map(range => (
                <Chip
                  key={range}
                  mode={selectedYearRange === range ? 'flat' : 'outlined'}
                  selected={selectedYearRange === range}
                  onPress={() => setSelectedYearRange(selectedYearRange === range ? null : range)}
                  style={styles.filterChip}
                  textStyle={{ fontSize: 12 }}
                >
                  {range}
                </Chip>
              ))}
            </View>
          </View>
        )}

        {/* Content */}
        {loading && models.length === 0 ? (
          renderLoadingState()
        ) : filteredModels.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={renderGroupedData()}
            renderItem={renderItem}
            keyExtractor={(item, index) => 
              item.type === 'header' 
                ? `header-${item.data}` 
                : `model-${(item.data as Model).id}`
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[currentTheme.colors.primary]}
                tintColor={currentTheme.colors.primary}
              />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
          />
        )}
      </ResponsiveContainer>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchBar: {
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  filtersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  filtersTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  filtersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  listContainer: {
    paddingBottom: 20,
  },
  modelItem: {
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  modelContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  modelIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  modelInfo: {
    flex: 1,
  },
  modelName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  modelVariant: {
    fontSize: 14,
    marginBottom: 6,
  },
  modelMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  yearChip: {
    height: 24,
    marginRight: 8,
  },
  engineInfo: {
    fontSize: 12,
    fontWeight: '500',
  },
  partsCount: {
    fontSize: 12,
    fontWeight: '500',
  },
  yearHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  yearHeaderText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  loadingState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
  },
});

export default ModelsListScreen;