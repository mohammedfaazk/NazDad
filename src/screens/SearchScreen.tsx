import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Dimensions,
  TextInput,
  Keyboard,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import {
  Searchbar,
  ActivityIndicator,
  Chip,
  Card,
  Button,
  Modal,
  Portal,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState, AppDispatch } from '@/store';
import { searchSpareParts, clearSearchResults } from '@/store/slices/catalogSlice';
import { addRecentSearch, clearRecentSearches } from '@/store/slices/uiSlice';
import { addToCart } from '@/store/slices/cartSlice';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';
import { SparePart } from '@/types';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = (width - 48) / 2;

interface FilterOptions {
  category: string | null;
  priceRange: { min: number; max: number } | null;
  brand: string | null;
  inStock: boolean | null;
  rating: number | null;
}

const SearchScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const searchInputRef = useRef<TextInput>(null);
  
  const {
    searchResults,
    searchLoading,
    recentSearches,
    theme,
  } = useSelector((state: RootState) => ({
    searchResults: state.catalog.searchResults,
    searchLoading: state.catalog.searchLoading,
    recentSearches: state.ui.recentSearches,
    theme: state.ui.theme,
  }));

  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'relevance' | 'price' | 'rating' | 'name'>('relevance');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  const [filters, setFilters] = useState<FilterOptions>({
    category: null,
    priceRange: null,
    brand: null,
    inStock: null,
    rating: null,
  });

  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  // Sample categories and brands for filtering
  const categories = ['Engine Parts', 'Brake System', 'Suspension', 'Electrical', 'Body Parts'];
  const brands = ['Original', 'Aftermarket', 'OEM', 'Premium'];
  const priceRanges = [
    { label: 'Under ₹1,000', min: 0, max: 1000 },
    { label: '₹1,000 - ₹5,000', min: 1000, max: 5000 },
    { label: '₹5,000 - ₹10,000', min: 5000, max: 10000 },
    { label: 'Above ₹10,000', min: 10000, max: 999999 },
  ];

  // Filter and sort results
  const filteredAndSortedResults = useMemo(() => {
    let filtered = [...searchResults];

    // Apply filters
    if (filters.category) {
      filtered = filtered.filter(item => item.category === filters.category);
    }
    if (filters.priceRange) {
      filtered = filtered.filter(item => 
        item.price >= filters.priceRange!.min && item.price <= filters.priceRange!.max
      );
    }
    if (filters.brand) {
      filtered = filtered.filter(item => item.brand === filters.brand);
    }
    if (filters.inStock !== null) {
      filtered = filtered.filter(item => item.inStock === filters.inStock);
    }
    if (filters.rating) {
      filtered = filtered.filter(item => (item.rating || 0) >= filters.rating!);
    }

    // Sort results
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'rating':
          comparison = (b.rating || 0) - (a.rating || 0);
          break;
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'relevance':
        default:
          // For relevance, we could implement a scoring system
          // For now, just maintain original order
          return 0;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [searchResults, filters, sortBy, sortOrder]);

  useEffect(() => {
    // Focus search input when screen loads
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  const handleSearch = (query: string) => {
    if (query.trim()) {
      dispatch(addRecentSearch(query.trim()));
      dispatch(searchSpareParts(query.trim()));
      Keyboard.dismiss();
    }
  };

  const handleRecentSearchPress = (query: string) => {
    setSearchQuery(query);
    handleSearch(query);
  };

  const handleClearRecentSearches = () => {
    dispatch(clearRecentSearches());
  };

  const handleProductPress = (product: SparePart) => {
    navigation.navigate('SparePartDetail', {
      sparePartId: product.id,
      brandName: product.brand || '',
      modelName: '',
    });
  };

  const handleAddToCart = (product: SparePart) => {
    dispatch(addToCart({
      sparePartId: product.id,
      quantity: 1,
    }));
  };

  const clearFilters = () => {
    setFilters({
      category: null,
      priceRange: null,
      brand: null,
      inStock: null,
      rating: null,
    });
  };

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter(value => value !== null).length;
  };

  const renderFilterModal = () => (
    <Portal>
      <Modal
        visible={showFilters}
        onDismiss={() => setShowFilters(false)}
        contentContainerStyle={[styles.filterModal, { backgroundColor: currentTheme.colors.background }]}
      >
        <View style={styles.filterHeader}>
          <Text style={[styles.filterTitle, { color: currentTheme.colors.textPrimary }]}>
            Filters
          </Text>
          <TouchableOpacity onPress={() => setShowFilters(false)}>
            <Icon name="close" size={24} color={currentTheme.colors.text} />
          </TouchableOpacity>
        </View>

        <FlatList
          showsVerticalScrollIndicator={false}
          data={[
            { type: 'category', title: 'Category', options: categories },
            { type: 'brand', title: 'Brand', options: brands },
            { type: 'priceRange', title: 'Price Range', options: priceRanges },
            { type: 'stock', title: 'Availability', options: ['In Stock', 'All'] },
            { type: 'rating', title: 'Rating', options: ['4+ Stars', '3+ Stars', 'All'] },
          ]}
          renderItem={({ item }) => (
            <View style={styles.filterSection}>
              <Text style={[styles.filterSectionTitle, { color: currentTheme.colors.textPrimary }]}>
                {item.title}
              </Text>
              <View style={styles.filterOptions}>
                {item.type === 'priceRange' ? (
                  priceRanges.map((range, index) => (
                    <Chip
                      key={index}
                      mode={filters.priceRange?.min === range.min ? 'flat' : 'outlined'}
                      selected={filters.priceRange?.min === range.min}
                      onPress={() => setFilters(prev => ({
                        ...prev,
                        priceRange: prev.priceRange?.min === range.min ? null : range
                      }))}
                      style={styles.filterChip}
                    >
                      {range.label}
                    </Chip>
                  ))
                ) : item.type === 'stock' ? (
                  ['In Stock', 'All'].map((option, index) => (
                    <Chip
                      key={index}
                      mode={
                        (option === 'In Stock' && filters.inStock === true) ||
                        (option === 'All' && filters.inStock === null)
                          ? 'flat' : 'outlined'
                      }
                      selected={
                        (option === 'In Stock' && filters.inStock === true) ||
                        (option === 'All' && filters.inStock === null)
                      }
                      onPress={() => setFilters(prev => ({
                        ...prev,
                        inStock: option === 'In Stock' ? true : null
                      }))}
                      style={styles.filterChip}
                    >
                      {option}
                    </Chip>
                  ))
                ) : item.type === 'rating' ? (
                  ['4+ Stars', '3+ Stars', 'All'].map((option, index) => (
                    <Chip
                      key={index}
                      mode={
                        (option === '4+ Stars' && filters.rating === 4) ||
                        (option === '3+ Stars' && filters.rating === 3) ||
                        (option === 'All' && filters.rating === null)
                          ? 'flat' : 'outlined'
                      }
                      selected={
                        (option === '4+ Stars' && filters.rating === 4) ||
                        (option === '3+ Stars' && filters.rating === 3) ||
                        (option === 'All' && filters.rating === null)
                      }
                      onPress={() => setFilters(prev => ({
                        ...prev,
                        rating: option === '4+ Stars' ? 4 : option === '3+ Stars' ? 3 : null
                      }))}
                      style={styles.filterChip}
                    >
                      {option}
                    </Chip>
                  ))
                ) : (
                  (item.options as string[]).map((option: string, index: number) => (
                    <Chip
                      key={index}
                      mode={
                        (item.type === 'category' && filters.category === option) ||
                        (item.type === 'brand' && filters.brand === option)
                          ? 'flat' : 'outlined'
                      }
                      selected={
                        (item.type === 'category' && filters.category === option) ||
                        (item.type === 'brand' && filters.brand === option)
                      }
                      onPress={() => setFilters(prev => ({
                        ...prev,
                        [item.type]: prev[item.type as keyof FilterOptions] === option ? null : option
                      }))}
                      style={styles.filterChip}
                    >
                      {option}
                    </Chip>
                  ))
                )}
              </View>
            </View>
          )}
          keyExtractor={(item, index) => `${item.type}-${index}`}
        />

        <View style={styles.filterActions}>
          <Button
            mode="outlined"
            onPress={clearFilters}
            style={styles.clearFiltersButton}
          >
            Clear All
          </Button>
          <Button
            mode="contained"
            onPress={() => setShowFilters(false)}
            style={[styles.applyFiltersButton, { backgroundColor: currentTheme.colors.primary }]}
          >
            Apply Filters
          </Button>
        </View>
      </Modal>
    </Portal>
  );

  const renderProductItem = ({ item }: { item: SparePart }) => (
    <TouchableOpacity
      style={[
        viewMode === 'grid' ? styles.gridItem : styles.listItem,
        { backgroundColor: currentTheme.colors.surface }
      ]}
      onPress={() => handleProductPress(item)}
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
            <Icon name="car-wrench" size={24} color={currentTheme.colors.primary} />
          </View>
        )}
      </View>

      {/* Product Info */}
      <View style={styles.productInfo}>
        <Text 
          style={[styles.productName, { color: currentTheme.colors.textPrimary }]}
          numberOfLines={viewMode === 'grid' ? 2 : 1}
        >
          {item.name}
        </Text>
        
        {item.partNumber && (
          <Text style={[styles.partNumber, { color: currentTheme.colors.text }]}>
            {item.partNumber}
          </Text>
        )}
        
        <View style={styles.productMeta}>
          <Text style={[styles.price, { color: currentTheme.colors.primary }]}>
            ₹{item.price.toLocaleString()}
          </Text>
          
          {item.rating && (
            <View style={styles.rating}>
              <Icon name="star" size={12} color="#FFD700" />
              <Text style={[styles.ratingText, { color: currentTheme.colors.text }]}>
                {item.rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>

        <Button
          mode="contained"
          compact
          onPress={() => handleAddToCart(item)}
          style={[styles.addButton, { backgroundColor: currentTheme.colors.primary }]}
          contentStyle={styles.addButtonContent}
          labelStyle={styles.addButtonLabel}
        >
          Add to Cart
        </Button>
      </View>
    </TouchableOpacity>
  );

  const renderRecentSearches = () => (
    <View style={styles.recentSearches}>
      <View style={styles.recentHeader}>
        <Text style={[styles.recentTitle, { color: currentTheme.colors.textPrimary }]}>
          Recent Searches
        </Text>
        {recentSearches.length > 0 && (
          <TouchableOpacity onPress={handleClearRecentSearches}>
            <Text style={[styles.clearText, { color: currentTheme.colors.primary }]}>
              Clear All
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      {recentSearches.length > 0 ? (
        <View style={styles.recentList}>
          {recentSearches.slice(0, 5).map((search, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.recentItem, { borderColor: currentTheme.colors.border }]}
              onPress={() => handleRecentSearchPress(search)}
            >
              <Icon name="history" size={20} color={currentTheme.colors.text} />
              <Text style={[styles.recentText, { color: currentTheme.colors.text }]}>
                {search}
              </Text>
              <Icon name="arrow-up-left" size={16} color={currentTheme.colors.text} />
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <Text style={[styles.noRecentText, { color: currentTheme.colors.text }]}>
          No recent searches
        </Text>
      )}
    </View>
  );

  const renderSearchResults = () => {
    if (searchLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={currentTheme.colors.primary} />
          <Text style={[styles.loadingText, { color: currentTheme.colors.text }]}>
            Searching...
          </Text>
        </View>
      );
    }

    if (filteredAndSortedResults.length === 0 && searchQuery) {
      return (
        <View style={styles.emptyContainer}>
          <Icon name="magnify-close" size={64} color={currentTheme.colors.text} />
          <Text style={[styles.emptyTitle, { color: currentTheme.colors.textPrimary }]}>
            No results found
          </Text>
          <Text style={[styles.emptySubtitle, { color: currentTheme.colors.text }]}>
            Try adjusting your search terms or filters
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={filteredAndSortedResults}
        renderItem={renderProductItem}
        keyExtractor={item => item.id}
        numColumns={viewMode === 'grid' ? 2 : 1}
        key={viewMode}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.resultsContainer}
      />
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <ResponsiveContainer>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Searchbar
            ref={searchInputRef as any}
            placeholder="Search for spare parts..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => handleSearch(searchQuery)}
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

        {/* Search Controls */}
        {searchResults.length > 0 && (
          <View style={styles.searchControls}>
            <View style={styles.controlsLeft}>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  { borderColor: currentTheme.colors.border },
                  getActiveFiltersCount() > 0 && { backgroundColor: currentTheme.colors.primary }
                ]}
                onPress={() => setShowFilters(true)}
              >
                <Icon 
                  name="filter-variant" 
                  size={16} 
                  color={getActiveFiltersCount() > 0 ? '#FFFFFF' : currentTheme.colors.text} 
                />
                <Text style={[
                  styles.filterButtonText,
                  { color: getActiveFiltersCount() > 0 ? '#FFFFFF' : currentTheme.colors.text }
                ]}>
                  Filters {getActiveFiltersCount() > 0 && `(${getActiveFiltersCount()})`}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.viewModeButton, { borderColor: currentTheme.colors.border }]}
                onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              >
                <Icon 
                  name={viewMode === 'grid' ? 'view-list' : 'view-grid'} 
                  size={16} 
                  color={currentTheme.colors.text} 
                />
              </TouchableOpacity>
            </View>

            <Text style={[styles.resultsCount, { color: currentTheme.colors.text }]}>
              {filteredAndSortedResults.length} results
            </Text>
          </View>
        )}

        {/* Content */}
        {searchQuery ? renderSearchResults() : renderRecentSearches()}
      </ResponsiveContainer>

      {/* Filter Modal */}
      {renderFilterModal()}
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
  searchControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  controlsLeft: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  viewModeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultsCount: {
    fontSize: 12,
    fontWeight: '500',
  },
  recentSearches: {
    padding: 16,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recentTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  clearText: {
    fontSize: 14,
    fontWeight: '500',
  },
  recentList: {
    gap: 12,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  recentText: {
    flex: 1,
    fontSize: 14,
    marginLeft: 12,
  },
  noRecentText: {
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  resultsContainer: {
    paddingHorizontal: 8,
    paddingBottom: 20,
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
    marginHorizontal: 8,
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
  productInfo: {
    padding: 12,
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  partNumber: {
    fontSize: 12,
    marginBottom: 6,
  },
  productMeta: {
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
  addButton: {
    borderRadius: 8,
  },
  addButtonContent: {
    height: 28,
  },
  addButtonLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  // Filter Modal Styles
  filterModal: {
    margin: 20,
    borderRadius: 16,
    padding: 20,
    maxHeight: '80%',
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  filterTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    marginBottom: 8,
  },
  filterActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  clearFiltersButton: {
    flex: 1,
    borderRadius: 12,
  },
  applyFiltersButton: {
    flex: 1,
    borderRadius: 12,
  },
});

export default SearchScreen;