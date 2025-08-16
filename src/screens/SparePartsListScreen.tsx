import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Image,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Searchbar, ActivityIndicator, Chip, FAB, Button } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState, AppDispatch } from '@/store';
import { fetchSpareParts, clearSpareParts } from '@/store/slices/catalogSlice';
import { addToCart } from '@/store/slices/cartSlice';
import { SparePart } from '@/types';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = (width - 48) / 2; // 2 items per row with margins

type SparePartsListRouteProp = RouteProp<{
  params: {
    brandId: string;
    modelId: string;
    modelName: string;
    brandName: string;
    year?: number;
  };
}, 'params'>;

interface FilterState {
  category: string | null;
  priceRange: string | null;
  sortBy: 'name' | 'price' | 'rating' | 'popularity';
  sortOrder: 'asc' | 'desc';
}

const SparePartsListScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<SparePartsListRouteProp>();
  const dispatch = useDispatch<AppDispatch>();
  
  const { brandId, modelId, modelName, brandName, year } = route.params;
  
  const { spareParts, loading, error, theme } = useSelector((state: RootState) => ({
    spareParts: state.catalog.spareParts,
    loading: state.catalog.loading,
    error: state.catalog.error,
    theme: state.ui.theme,
  }));

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const [filters, setFilters] = useState<FilterState>({
    category: null,
    priceRange: null,
    sortBy: 'popularity',
    sortOrder: 'desc',
  });

  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  // Get unique categories for filter options
  const categories = useMemo(() => {
    const categorySet = new Set(spareParts.map(part => part.category));
    return Array.from(categorySet).sort();
  }, [spareParts]);

  // Price ranges for filtering
  const priceRanges = [
    { label: 'Under ₹1,000', value: '0-1000' },
    { label: '₹1,000 - ₹5,000', value: '1000-5000' },
    { label: '₹5,000 - ₹10,000', value: '5000-10000' },
    { label: 'Above ₹10,000', value: '10000-999999' },
  ];

  // Filter and sort spare parts
  const filteredAndSortedParts = useMemo(() => {
    let filtered = spareParts;
    
    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(part =>
        part.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        part.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        part.partNumber?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Filter by category
    if (filters.category) {
      filtered = filtered.filter(part => part.category === filters.category);
    }
    
    // Filter by price range
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      filtered = filtered.filter(part => part.price >= min && part.price <= max);
    }
    
    // Sort results
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      
      switch (filters.sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'rating':
          comparison = (b.rating || 0) - (a.rating || 0);
          break;
        case 'popularity':
          comparison = (b.salesCount || 0) - (a.salesCount || 0);
          break;
      }
      
      return filters.sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return sorted;
  }, [spareParts, searchQuery, filters]);

  useEffect(() => {
    if (spareParts.length === 0 || spareParts[0]?.modelId !== modelId) {
      dispatch(fetchSpareParts({ brandId, modelId }));
    }
  }, [dispatch, brandId, modelId, spareParts]);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: `${modelName} Parts`,
      headerRight: () => (
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          >
            <Icon 
              name={viewMode === 'grid' ? 'view-list' : 'view-grid'} 
              size={24} 
              color="#FFFFFF" 
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowFilters(true)}
          >
            <Icon name="filter-variant" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, modelName, viewMode]);

  const handleRefresh = async () => {
    setRefreshing(true);
    dispatch(clearSpareParts());
    await dispatch(fetchSpareParts({ brandId, modelId }));
    setRefreshing(false);
  };

  const handlePartPress = (part: SparePart) => {
    navigation.navigate('SparePartDetail', {
      sparePartId: part.id,
      brandName,
      modelName,
    });
  };

  const handleAddToCart = (part: SparePart) => {
    dispatch(addToCart({
      sparePartId: part.id,
      quantity: 1,
    }));
    
    // Show success feedback
    console.log(`Added ${part.name} to cart`);
  };

  const renderPartItem = ({ item }: { item: SparePart }) => (
    <TouchableOpacity
      style={[
        viewMode === 'grid' ? styles.gridItem : styles.listItem,
        { backgroundColor: currentTheme.colors.surface }
      ]}
      onPress={() => handlePartPress(item)}
      activeOpacity={0.7}
    >
      {/* Product Image */}
      <View style={viewMode === 'grid' ? styles.gridImageContainer : styles.listImageContainer}>
        {item.images && item.images.length > 0 ? (
          <Image
            source={{ uri: item.images[0] }}
            style={viewMode === 'grid' ? styles.gridImage : styles.listImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[
            viewMode === 'grid' ? styles.gridImage : styles.listImage,
            styles.placeholderImage,
            { backgroundColor: currentTheme.colors.primary + '20' }
          ]}>
            <Icon name="car-wrench" size={32} color={currentTheme.colors.primary} />
          </View>
        )}
        
        {/* Quick Action Buttons */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.quickActionButton, { backgroundColor: currentTheme.colors.surface }]}
            onPress={() => console.log('Add to wishlist')}
          >
            <Icon name="heart-outline" size={16} color={currentTheme.colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Product Info */}
      <View style={styles.partInfo}>
        <Text 
          style={[styles.partName, { color: currentTheme.colors.textPrimary }]}
          numberOfLines={viewMode === 'grid' ? 2 : 1}
        >
          {item.name}
        </Text>
        
        {item.partNumber && (
          <Text style={[styles.partNumber, { color: currentTheme.colors.text }]}>
            {item.partNumber}
          </Text>
        )}
        
        <View style={styles.partMeta}>
          <Text style={[styles.price, { color: currentTheme.colors.primary }]}>
            ₹{item.price.toLocaleString()}
          </Text>
          
          {item.rating && (
            <View style={styles.rating}>
              <Icon name="star" size={14} color="#FFD700" />
              <Text style={[styles.ratingText, { color: currentTheme.colors.text }]}>
                {item.rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>

        {item.inStock ? (
          <Button
            mode="contained"
            compact
            onPress={() => handleAddToCart(item)}
            style={[styles.addToCartButton, { backgroundColor: currentTheme.colors.primary }]}
            contentStyle={styles.addToCartContent}
            labelStyle={styles.addToCartLabel}
          >
            Add to Cart
          </Button>
        ) : (
          <Button
            mode="outlined"
            compact
            disabled
            style={styles.outOfStockButton}
            contentStyle={styles.addToCartContent}
            labelStyle={[styles.addToCartLabel, { color: currentTheme.colors.text }]}
          >
            Out of Stock
          </Button>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderFilters = () => (
    <View style={styles.filtersContainer}>
      {/* Category Filters */}
      {categories.length > 0 && (
        <View style={styles.filterSection}>
          <Text style={[styles.filterTitle, { color: currentTheme.colors.textPrimary }]}>
            Category
          </Text>
          <View style={styles.filterChips}>
            <Chip
              mode={filters.category === null ? 'flat' : 'outlined'}
              selected={filters.category === null}
              onPress={() => setFilters(prev => ({ ...prev, category: null }))}
              style={styles.filterChip}
              textStyle={{ fontSize: 12 }}
            >
              All
            </Chip>
            {categories.map(category => (
              <Chip
                key={category}
                mode={filters.category === category ? 'flat' : 'outlined'}
                selected={filters.category === category}
                onPress={() => setFilters(prev => ({ 
                  ...prev, 
                  category: prev.category === category ? null : category 
                }))}
                style={styles.filterChip}
                textStyle={{ fontSize: 12 }}
              >
                {category}
              </Chip>
            ))}
          </View>
        </View>
      )}

      {/* Price Range Filters */}
      <View style={styles.filterSection}>
        <Text style={[styles.filterTitle, { color: currentTheme.colors.textPrimary }]}>
          Price Range
        </Text>
        <View style={styles.filterChips}>
          <Chip
            mode={filters.priceRange === null ? 'flat' : 'outlined'}
            selected={filters.priceRange === null}
            onPress={() => setFilters(prev => ({ ...prev, priceRange: null }))}
            style={styles.filterChip}
            textStyle={{ fontSize: 12 }}
          >
            All Prices
          </Chip>
          {priceRanges.map(range => (
            <Chip
              key={range.value}
              mode={filters.priceRange === range.value ? 'flat' : 'outlined'}
              selected={filters.priceRange === range.value}
              onPress={() => setFilters(prev => ({ 
                ...prev, 
                priceRange: prev.priceRange === range.value ? null : range.value 
              }))}
              style={styles.filterChip}
              textStyle={{ fontSize: 12 }}
            >
              {range.label}
            </Chip>
          ))}
        </View>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="car-wrench" size={64} color={currentTheme.colors.text} />
      <Text style={[styles.emptyStateTitle, { color: currentTheme.colors.textPrimary }]}>
        {searchQuery || filters.category || filters.priceRange 
          ? 'No parts found' 
          : 'No parts available'
        }
      </Text>
      <Text style={[styles.emptyStateSubtitle, { color: currentTheme.colors.text }]}>
        {searchQuery || filters.category || filters.priceRange
          ? 'Try adjusting your search or filters'
          : 'Parts for this model will be added soon'
        }
      </Text>
    </View>
  );

  const renderLoadingState = () => (
    <View style={styles.loadingState}>
      <ActivityIndicator size="large" color={currentTheme.colors.primary} />
      <Text style={[styles.loadingText, { color: currentTheme.colors.text }]}>
        Loading spare parts...
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <ResponsiveContainer>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Searchbar
            placeholder="Search parts..."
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

        {/* Filters */}
        {renderFilters()}

        {/* Results Count */}
        {!loading && (
          <View style={styles.resultsContainer}>
            <Text style={[styles.resultsText, { color: currentTheme.colors.text }]}>
              {filteredAndSortedParts.length} parts found
            </Text>
          </View>
        )}

        {/* Content */}
        {loading && spareParts.length === 0 ? (
          renderLoadingState()
        ) : filteredAndSortedParts.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={filteredAndSortedParts}
            renderItem={renderPartItem}
            keyExtractor={item => item.id}
            numColumns={viewMode === 'grid' ? 2 : 1}
            key={viewMode} // Force re-render when view mode changes
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[currentTheme.colors.primary]}
                tintColor={currentTheme.colors.primary}
              />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContainer,
              viewMode === 'grid' ? styles.gridContainer : styles.listViewContainer
            ]}
          />
        )}
      </ResponsiveContainer>

      {/* Floating Action Button for Cart */}
      <FAB
        icon="cart"
        style={[styles.fab, { backgroundColor: currentTheme.colors.primary }]}
        onPress={() => navigation.navigate('Cart')}
        color="#FFFFFF"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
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
  filterSection: {
    marginBottom: 16,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  resultsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  resultsText: {
    fontSize: 14,
    fontWeight: '500',
  },
  listContainer: {
    paddingBottom: 80, // Space for FAB
  },
  gridContainer: {
    paddingHorizontal: 8,
  },
  listViewContainer: {
    paddingHorizontal: 16,
  },
  gridItem: {
    width: ITEM_WIDTH,
    margin: 8,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  listItem: {
    flexDirection: 'row',
    marginVertical: 4,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  gridImageContainer: {
    position: 'relative',
  },
  listImageContainer: {
    position: 'relative',
    marginRight: 12,
  },
  gridImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  listImage: {
    width: 80,
    height: 80,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActions: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  quickActionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  partInfo: {
    padding: 12,
    flex: 1,
  },
  partName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  partNumber: {
    fontSize: 12,
    marginBottom: 6,
  },
  partMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 4,
  },
  addToCartButton: {
    borderRadius: 8,
  },
  outOfStockButton: {
    borderRadius: 8,
  },
  addToCartContent: {
    height: 32,
  },
  addToCartLabel: {
    fontSize: 12,
    fontWeight: '600',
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
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});

export default SparePartsListScreen;