import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Searchbar, ActivityIndicator, FAB } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState, AppDispatch } from '@/store';
import { fetchBrands, clearBrands } from '@/store/slices/catalogSlice';
import { setSearchQuery } from '@/store/slices/uiSlice';
import { Brand } from '@/types';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';

const BrandsListScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  
  const { brands, loading, error, theme, searchQuery } = useSelector((state: RootState) => ({
    brands: state.catalog.brands,
    loading: state.catalog.loading,
    error: state.catalog.error,
    theme: state.ui.theme,
    searchQuery: state.ui.searchQuery,
  }));

  const [refreshing, setRefreshing] = useState(false);
  const [localSearchQuery, setLocalSearchQuery] = useState('');

  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  // Filter brands based on search query
  const filteredBrands = useMemo(() => {
    if (!localSearchQuery.trim()) return brands;
    
    return brands.filter(brand =>
      brand.name.toLowerCase().includes(localSearchQuery.toLowerCase()) ||
      brand.description?.toLowerCase().includes(localSearchQuery.toLowerCase())
    );
  }, [brands, localSearchQuery]);

  // Group brands alphabetically
  const groupedBrands = useMemo(() => {
    const groups: { [key: string]: Brand[] } = {};
    
    filteredBrands.forEach(brand => {
      const firstLetter = brand.name.charAt(0).toUpperCase();
      if (!groups[firstLetter]) {
        groups[firstLetter] = [];
      }
      groups[firstLetter].push(brand);
    });
    
    // Sort brands within each group
    Object.keys(groups).forEach(letter => {
      groups[letter].sort((a, b) => a.name.localeCompare(b.name));
    });
    
    return groups;
  }, [filteredBrands]);

  const alphabetIndex = useMemo(() => {
    return Object.keys(groupedBrands).sort();
  }, [groupedBrands]);

  useEffect(() => {
    if (brands.length === 0) {
      dispatch(fetchBrands());
    }
  }, [dispatch, brands.length]);

  useEffect(() => {
    // Set up header with search
    navigation.setOptions({
      headerTitle: 'Select Brand',
      headerRight: () => (
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => setLocalSearchQuery('')}
        >
          <Icon name="close" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const handleRefresh = async () => {
    setRefreshing(true);
    dispatch(clearBrands());
    await dispatch(fetchBrands());
    setRefreshing(false);
  };

  const handleBrandSelect = (brand: Brand) => {
    navigation.navigate('ModelsList', {
      brandId: brand.id,
      brandName: brand.name,
    });
  };

  const renderBrandItem = ({ item }: { item: Brand }) => (
    <TouchableOpacity
      style={[styles.brandItem, { backgroundColor: currentTheme.colors.surface }]}
      onPress={() => handleBrandSelect(item)}
      activeOpacity={0.7}
    >
      <View style={styles.brandContent}>
        <View style={[styles.brandIcon, { backgroundColor: currentTheme.colors.primary + '20' }]}>
          <Icon name="car" size={32} color={currentTheme.colors.primary} />
        </View>
        
        <View style={styles.brandInfo}>
          <Text style={[styles.brandName, { color: currentTheme.colors.textPrimary }]}>
            {item.name}
          </Text>
          {item.description && (
            <Text style={[styles.brandDescription, { color: currentTheme.colors.text }]}>
              {item.description}
            </Text>
          )}
          {item.modelsCount && (
            <Text style={[styles.modelsCount, { color: currentTheme.colors.text }]}>
              {item.modelsCount} models available
            </Text>
          )}
        </View>
        
        <Icon name="chevron-right" size={24} color={currentTheme.colors.text} />
      </View>
    </TouchableOpacity>
  );

  const renderSectionHeader = (letter: string) => (
    <View style={[styles.sectionHeader, { backgroundColor: currentTheme.colors.background }]}>
      <Text style={[styles.sectionHeaderText, { color: currentTheme.colors.textPrimary }]}>
        {letter}
      </Text>
    </View>
  );

  const renderGroupedData = () => {
    const sections: Array<{ type: 'header' | 'item'; data: string | Brand }> = [];
    
    alphabetIndex.forEach(letter => {
      sections.push({ type: 'header', data: letter });
      groupedBrands[letter].forEach(brand => {
        sections.push({ type: 'item', data: brand });
      });
    });
    
    return sections;
  };

  const renderItem = ({ item }: { item: { type: 'header' | 'item'; data: string | Brand } }) => {
    if (item.type === 'header') {
      return renderSectionHeader(item.data as string);
    }
    return renderBrandItem({ item: item.data as Brand });
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="car-off" size={64} color={currentTheme.colors.text} />
      <Text style={[styles.emptyStateTitle, { color: currentTheme.colors.textPrimary }]}>
        {localSearchQuery ? 'No brands found' : 'No brands available'}
      </Text>
      <Text style={[styles.emptyStateSubtitle, { color: currentTheme.colors.text }]}>
        {localSearchQuery 
          ? 'Try adjusting your search terms'
          : 'Pull down to refresh and try again'
        }
      </Text>
    </View>
  );

  const renderLoadingState = () => (
    <View style={styles.loadingState}>
      <ActivityIndicator size="large" color={currentTheme.colors.primary} />
      <Text style={[styles.loadingText, { color: currentTheme.colors.text }]}>
        Loading brands...
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <ResponsiveContainer>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Searchbar
            placeholder="Search brands..."
            value={localSearchQuery}
            onChangeText={setLocalSearchQuery}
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

        {/* Content */}
        {loading && brands.length === 0 ? (
          renderLoadingState()
        ) : filteredBrands.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={renderGroupedData()}
            renderItem={renderItem}
            keyExtractor={(item, index) => 
              item.type === 'header' 
                ? `header-${item.data}` 
                : `brand-${(item.data as Brand).id}`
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
            getItemLayout={(data, index) => {
              const itemHeight = data?.[index]?.type === 'header' ? 40 : 80;
              const offset = data ? Array.from(data).slice(0, index).reduce((acc: number, item: any) => 
                acc + (item.type === 'header' ? 40 : 80), 0
              ) : 0;
              return {
                length: itemHeight,
                offset,
                index,
              };
            }}
          />
        )}

        {/* Alphabet Index */}
        {!loading && alphabetIndex.length > 0 && (
          <View style={[styles.alphabetIndex, { backgroundColor: currentTheme.colors.surface }]}>
            {alphabetIndex.map(letter => (
              <TouchableOpacity
                key={letter}
                style={styles.alphabetItem}
                onPress={() => {
                  // Scroll to section logic would go here
                }}
              >
                <Text style={[styles.alphabetText, { color: currentTheme.colors.primary }]}>
                  {letter}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ResponsiveContainer>

      {/* Floating Action Button for Vehicle Selection */}
      <FAB
        icon="car-cog"
        style={[styles.fab, { backgroundColor: currentTheme.colors.primary }]}
        onPress={() => {
          // TODO: Implement vehicle selector functionality
          Alert.alert('Vehicle Selector', 'Vehicle selector feature will be implemented.');
        }}
        color="#FFFFFF"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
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
  listContainer: {
    paddingBottom: 80, // Space for FAB
  },
  brandItem: {
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  brandContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  brandIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  brandInfo: {
    flex: 1,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  brandDescription: {
    fontSize: 14,
    marginBottom: 2,
  },
  modelsCount: {
    fontSize: 12,
    fontWeight: '500',
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sectionHeaderText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  alphabetIndex: {
    position: 'absolute',
    right: 8,
    top: '20%',
    bottom: '20%',
    width: 24,
    borderRadius: 12,
    justifyContent: 'space-around',
    paddingVertical: 8,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  alphabetItem: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 18,
  },
  alphabetText: {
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

export default BrandsListScreen;