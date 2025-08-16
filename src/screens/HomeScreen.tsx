import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Searchbar, Card, Button, ActivityIndicator } from 'react-native-paper';
import FastImage from 'react-native-fast-image';

import { RootState } from '@/store';
import { lightTheme, darkTheme } from '@/constants/theme';
import { fetchBrands } from '@/store/slices/catalogSlice';
import { Brand } from '@/types';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const { brands, loading } = useSelector((state: RootState) => state.catalog);
  const { theme } = useSelector((state: RootState) => state.ui);
  const { user } = useSelector((state: RootState) => state.auth);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchBrands() as any);
  }, [dispatch]);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigation.navigate('Search' as never, { query: searchQuery } as never);
    }
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'scan':
        Alert.alert('QR Scanner', 'QR code scanning will be implemented soon!');
        break;
      case 'emergency':
        Alert.alert('Emergency Parts', 'Emergency parts locator will be implemented soon!');
        break;
      case 'compare':
        Alert.alert('Compare Parts', 'Parts comparison tool will be implemented soon!');
        break;
      case 'garage':
        Alert.alert('My Garage', 'Garage management will be implemented soon!');
        break;
      default:
        Alert.alert('Feature', 'This feature will be implemented soon!');
    }
  };

  const renderBrandCard = ({ item: brand }: { item: Brand }) => (
    <TouchableOpacity
      style={[
        styles.brandCard,
        {
          backgroundColor: currentTheme.colors.surface,
          borderColor: currentTheme.colors.border,
        },
      ]}
      onPress={() => navigation.navigate('ModelsList' as never, {
        brandId: brand.id,
        brandName: brand.name,
      } as never)}
    >
      <FastImage
        source={{ uri: brand.logo || 'https://via.placeholder.com/60' }}
        style={styles.brandLogo}
        resizeMode={FastImage.resizeMode.contain}
      />
      <Text style={[styles.brandName, { color: currentTheme.colors.text }]}>
        {brand.name}
      </Text>
      <Text style={[styles.brandModels, { color: currentTheme.colors.textSecondary }]}>
        {brand.modelsCount || 0} models
      </Text>
    </TouchableOpacity>
  );

  const quickActions = [
    { id: 'scan', title: 'QR Scanner', icon: 'qrcode-scan', color: currentTheme.colors.primary },
    { id: 'emergency', title: 'Emergency', icon: 'alert-circle', color: currentTheme.colors.error },
    { id: 'compare', title: 'Compare', icon: 'compare', color: currentTheme.colors.info },
    { id: 'garage', title: 'My Garage', icon: 'garage', color: currentTheme.colors.success },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: currentTheme.colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: currentTheme.colors.primary }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Welcome back!</Text>
            <Text style={styles.userName}>{user?.name || 'Guest'}</Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile' as never)}
          >
            <Icon name="account-circle" size={32} color={currentTheme.colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search auto parts..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          onSubmitEditing={handleSearch}
          style={[styles.searchBar, { backgroundColor: currentTheme.colors.surface }]}
          inputStyle={{ color: currentTheme.colors.text }}
          iconColor={currentTheme.colors.textSecondary}
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
          Quick Actions
        </Text>
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={[
                styles.quickActionCard,
                { backgroundColor: currentTheme.colors.surface }
              ]}
              onPress={() => handleQuickAction(action.id)}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: action.color }]}>
                <Icon name={action.icon} size={24} color={currentTheme.colors.white} />
              </View>
              <Text style={[styles.quickActionTitle, { color: currentTheme.colors.text }]}>
                {action.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Popular Brands */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
            Popular Brands
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('BrandsList' as never)}
          >
            <Text style={[styles.seeAllText, { color: currentTheme.colors.primary }]}>
              See All
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={currentTheme.colors.primary} />
          </View>
        ) : (
          <FlatList
            data={brands.slice(0, 6)}
            renderItem={renderBrandCard}
            keyExtractor={(item) => item.id}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
            columnWrapperStyle={styles.brandRow}
          />
        )}
      </View>

      {/* Featured Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>
          Featured Services
        </Text>
        <View style={styles.featuredGrid}>
          <TouchableOpacity
            style={[styles.featuredCard, { backgroundColor: currentTheme.colors.surface }]}
            onPress={() => Alert.alert('Installation', 'Installation service will be available soon!')}
          >
            <Icon name="tools" size={32} color={currentTheme.colors.primary} />
            <Text style={[styles.featuredTitle, { color: currentTheme.colors.text }]}>
              Installation Service
            </Text>
            <Text style={[styles.featuredSubtitle, { color: currentTheme.colors.textSecondary }]}>
              Professional installation
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.featuredCard, { backgroundColor: currentTheme.colors.surface }]}
            onPress={() => Alert.alert('Support', '24/7 support will be available soon!')}
          >
            <Icon name="headset" size={32} color={currentTheme.colors.primary} />
            <Text style={[styles.featuredTitle, { color: currentTheme.colors.text }]}>
              24/7 Support
            </Text>
            <Text style={[styles.featuredSubtitle, { color: currentTheme.colors.textSecondary }]}>
              Expert assistance
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  profileButton: {
    padding: 4,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginTop: -10,
    marginBottom: 20,
  },
  searchBar: {
    elevation: 4,
    borderRadius: 12,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  brandRow: {
    justifyContent: 'space-between',
  },
  brandCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  brandLogo: {
    width: 60,
    height: 60,
    marginBottom: 8,
  },
  brandName: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  brandModels: {
    fontSize: 12,
    textAlign: 'center',
  },
  featuredGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  featuredCard: {
    width: '48%',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  featuredTitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  featuredSubtitle: {
    fontSize: 12,
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 20,
  },
});

export default HomeScreen;