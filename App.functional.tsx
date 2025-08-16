import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Modal, Image } from 'react-native';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './src/store';

// Mock Data
const AUTO_PARTS = [
  { id: '1', name: 'Brake Pads', price: 2500, brand: 'Bosch', category: 'Brakes', image: '🔧', description: 'High quality brake pads for all vehicles' },
  { id: '2', name: 'Air Filter', price: 800, brand: 'Mann', category: 'Engine', image: '🌀', description: 'Premium air filter for better performance' },
  { id: '3', name: 'Engine Oil', price: 1200, brand: 'Castrol', category: 'Engine', image: '🛢️', description: '5W-30 synthetic engine oil' },
  { id: '4', name: 'Headlight Bulb', price: 450, brand: 'Philips', category: 'Lighting', image: '💡', description: 'LED headlight bulb set' },
  { id: '5', name: 'Spark Plug', price: 600, brand: 'NGK', category: 'Engine', image: '⚡', description: 'Iridium spark plug set' },
  { id: '6', name: 'Battery', price: 4500, brand: 'Exide', category: 'Electrical', image: '🔋', description: '12V car battery 65Ah' },
];

const BRANDS = [
  { id: '1', name: 'Bosch', logo: '🔧', partsCount: 156 },
  { id: '2', name: 'Mann', logo: '🌀', partsCount: 89 },
  { id: '3', name: 'Castrol', logo: '🛢️', partsCount: 45 },
  { id: '4', name: 'Philips', logo: '💡', partsCount: 78 },
  { id: '5', name: 'NGK', logo: '⚡', partsCount: 34 },
  { id: '6', name: 'Exide', logo: '🔋', partsCount: 23 },
];

// Navigation Component
const Navigation: React.FC<{ currentPage: string; onNavigate: (page: string) => void }> = ({ currentPage, onNavigate }) => {
  return (
    <View style={styles.navigation}>
      <TouchableOpacity 
        style={[styles.navButton, currentPage === 'home' && styles.navButtonActive]} 
        onPress={() => onNavigate('home')}
      >
        <Text style={styles.navIcon}>🏠</Text>
        <Text style={styles.navText}>Home</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.navButton, currentPage === 'catalog' && styles.navButtonActive]} 
        onPress={() => onNavigate('catalog')}
      >
        <Text style={styles.navIcon}>📋</Text>
        <Text style={styles.navText}>Catalog</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.navButton, currentPage === 'brands' && styles.navButtonActive]} 
        onPress={() => onNavigate('brands')}
      >
        <Text style={styles.navIcon}>🏭</Text>
        <Text style={styles.navText}>Brands</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.navButton, currentPage === 'cart' && styles.navButtonActive]} 
        onPress={() => onNavigate('cart')}
      >
        <Text style={styles.navIcon}>🛒</Text>
        <Text style={styles.navText}>Cart</Text>
      </TouchableOpacity>
    </View>
  );
};

// Product Card Component
const ProductCard: React.FC<{ product: any; onAddToCart: (product: any) => void }> = ({ product, onAddToCart }) => {
  return (
    <View style={styles.productCard}>
      <Text style={styles.productImage}>{product.image}</Text>
      <Text style={styles.productName}>{product.name}</Text>
      <Text style={styles.productBrand}>{product.brand}</Text>
      <Text style={styles.productPrice}>₹{product.price}</Text>
      <Text style={styles.productDescription}>{product.description}</Text>
      <TouchableOpacity style={styles.addToCartButton} onPress={() => onAddToCart(product)}>
        <Text style={styles.addToCartText}>Add to Cart</Text>
      </TouchableOpacity>
    </View>
  );
};

// Main App Component
const FunctionalApp: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showSuccess, setShowSuccess] = useState(false);

  const categories = ['All', 'Engine', 'Brakes', 'Lighting', 'Electrical'];

  const filteredProducts = AUTO_PARTS.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         product.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product: any) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      setCart(cart.map(item => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity === 0) {
      removeFromCart(productId);
    } else {
      setCart(cart.map(item => 
        item.id === productId ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const renderHomePage = () => (
    <ScrollView style={styles.page}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>🚗 Welcome to eAutoSpares</Text>
        <Text style={styles.heroSubtitle}>Your one-stop shop for quality auto parts</Text>
        <TouchableOpacity style={styles.heroButton} onPress={() => setCurrentPage('catalog')}>
          <Text style={styles.heroButtonText}>Shop Now</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔥 Featured Products</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {AUTO_PARTS.slice(0, 3).map(product => (
            <View key={product.id} style={styles.featuredProduct}>
              <Text style={styles.featuredProductImage}>{product.image}</Text>
              <Text style={styles.featuredProductName}>{product.name}</Text>
              <Text style={styles.featuredProductPrice}>₹{product.price}</Text>
              <TouchableOpacity style={styles.featuredProductButton} onPress={() => addToCart(product)}>
                <Text style={styles.featuredProductButtonText}>Add to Cart</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Quick Stats</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>500+</Text>
            <Text style={styles.statLabel}>Products</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>50+</Text>
            <Text style={styles.statLabel}>Brands</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>10k+</Text>
            <Text style={styles.statLabel}>Customers</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderCatalogPage = () => (
    <ScrollView style={styles.page}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search parts or brands..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.searchButton}>
          <Text style={styles.searchButtonText}>🔍</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
        {categories.map(category => (
          <TouchableOpacity
            key={category}
            style={[styles.categoryButton, selectedCategory === category && styles.categoryButtonActive]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text style={[styles.categoryButtonText, selectedCategory === category && styles.categoryButtonTextActive]}>
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.resultsText}>
        {filteredProducts.length} products found
      </Text>

      <View style={styles.productsGrid}>
        {filteredProducts.map(product => (
          <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
        ))}
      </View>
    </ScrollView>
  );

  const renderBrandsPage = () => (
    <ScrollView style={styles.page}>
      <Text style={styles.pageTitle}>🏭 Our Brands</Text>
      {BRANDS.map(brand => (
        <View key={brand.id} style={styles.brandCard}>
          <Text style={styles.brandLogo}>{brand.logo}</Text>
          <View style={styles.brandInfo}>
            <Text style={styles.brandName}>{brand.name}</Text>
            <Text style={styles.brandParts}>{brand.partsCount} parts available</Text>
          </View>
          <TouchableOpacity style={styles.viewBrandButton}>
            <Text style={styles.viewBrandText}>View Products</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );

  const renderCartPage = () => (
    <ScrollView style={styles.page}>
      <Text style={styles.pageTitle}>🛒 Shopping Cart ({cart.length} items)</Text>
      
      {cart.length === 0 ? (
        <View style={styles.emptyCart}>
          <Text style={styles.emptyCartIcon}>🛒</Text>
          <Text style={styles.emptyCartText}>Your cart is empty</Text>
          <TouchableOpacity style={styles.shopNowButton} onPress={() => setCurrentPage('catalog')}>
            <Text style={styles.shopNowText}>Shop Now</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {cart.map(item => (
            <View key={item.id} style={styles.cartItem}>
              <Text style={styles.cartItemImage}>{item.image}</Text>
              <View style={styles.cartItemInfo}>
                <Text style={styles.cartItemName}>{item.name}</Text>
                <Text style={styles.cartItemBrand}>{item.brand}</Text>
                <Text style={styles.cartItemPrice}>₹{item.price} each</Text>
              </View>
              <View style={styles.quantityControls}>
                <TouchableOpacity 
                  style={styles.quantityButton} 
                  onPress={() => updateQuantity(item.id, item.quantity - 1)}
                >
                  <Text style={styles.quantityButtonText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.quantity}>{item.quantity}</Text>
                <TouchableOpacity 
                  style={styles.quantityButton} 
                  onPress={() => updateQuantity(item.id, item.quantity + 1)}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity 
                style={styles.removeButton} 
                onPress={() => removeFromCart(item.id)}
              >
                <Text style={styles.removeButtonText}>❌</Text>
              </TouchableOpacity>
            </View>
          ))}

          <View style={styles.cartSummary}>
            <Text style={styles.totalText}>Total: ₹{getTotalPrice()}</Text>
            <TouchableOpacity style={styles.checkoutButton}>
              <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home': return renderHomePage();
      case 'catalog': return renderCatalogPage();
      case 'brands': return renderBrandsPage();
      case 'cart': return renderCartPage();
      default: return renderHomePage();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🚗 eAutoSpares</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.cartIcon} onPress={() => setCurrentPage('cart')}>
            <Text style={styles.cartIconText}>🛒</Text>
            {cart.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cart.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {renderCurrentPage()}

      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />

      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successModal}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successText}>Added to Cart!</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <FunctionalApp />
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    backgroundColor: '#e05c0b',
    paddingHorizontal: 20,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartIcon: {
    position: 'relative',
  },
  cartIconText: {
    fontSize: 24,
  },
  cartBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#ff4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  page: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  hero: {
    backgroundColor: '#ffffff',
    padding: 30,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 20,
    textAlign: 'center',
  },
  heroButton: {
    backgroundColor: '#e05c0b',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 6,
  },
  heroButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  section: {
    backgroundColor: '#ffffff',
    margin: 10,
    padding: 20,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 15,
  },
  featuredProduct: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    marginRight: 15,
    borderRadius: 8,
    alignItems: 'center',
    width: 150,
  },
  featuredProductImage: {
    fontSize: 30,
    marginBottom: 8,
  },
  featuredProductName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
    marginBottom: 4,
  },
  featuredProductPrice: {
    fontSize: 16,
    color: '#e05c0b',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  featuredProductButton: {
    backgroundColor: '#e05c0b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  featuredProductButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e05c0b',
  },
  statLabel: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#ffffff',
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
  },
  searchButton: {
    backgroundColor: '#e05c0b',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonText: {
    fontSize: 16,
  },
  categoryContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 15,
    paddingBottom: 15,
  },
  categoryButton: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  categoryButtonActive: {
    backgroundColor: '#e05c0b',
  },
  categoryButtonText: {
    color: '#666666',
    fontSize: 14,
  },
  categoryButtonTextActive: {
    color: '#ffffff',
  },
  resultsText: {
    padding: 15,
    fontSize: 14,
    color: '#666666',
  },
  productsGrid: {
    padding: 10,
  },
  productCard: {
    backgroundColor: '#ffffff',
    margin: 5,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  productImage: {
    fontSize: 40,
    marginBottom: 10,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
    textAlign: 'center',
  },
  productBrand: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 18,
    color: '#e05c0b',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  productDescription: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 12,
  },
  addToCartButton: {
    backgroundColor: '#e05c0b',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addToCartText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212121',
    padding: 20,
    backgroundColor: '#ffffff',
    textAlign: 'center',
  },
  brandCard: {
    backgroundColor: '#ffffff',
    margin: 10,
    padding: 20,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandLogo: {
    fontSize: 30,
    marginRight: 15,
  },
  brandInfo: {
    flex: 1,
  },
  brandName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  brandParts: {
    fontSize: 14,
    color: '#666666',
  },
  viewBrandButton: {
    backgroundColor: '#e05c0b',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  viewBrandText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  emptyCart: {
    alignItems: 'center',
    padding: 50,
  },
  emptyCartIcon: {
    fontSize: 60,
    marginBottom: 20,
  },
  emptyCartText: {
    fontSize: 18,
    color: '#666666',
    marginBottom: 20,
  },
  shopNowButton: {
    backgroundColor: '#e05c0b',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 6,
  },
  shopNowText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cartItem: {
    backgroundColor: '#ffffff',
    margin: 10,
    padding: 15,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartItemImage: {
    fontSize: 30,
    marginRight: 15,
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  cartItemBrand: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  cartItemPrice: {
    fontSize: 14,
    color: '#e05c0b',
    fontWeight: 'bold',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
  },
  quantityButton: {
    backgroundColor: '#f8f9fa',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e05c0b',
  },
  quantity: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 15,
    minWidth: 20,
    textAlign: 'center',
  },
  removeButton: {
    padding: 5,
  },
  removeButtonText: {
    fontSize: 16,
  },
  cartSummary: {
    backgroundColor: '#ffffff',
    margin: 10,
    padding: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  totalText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 15,
  },
  checkoutButton: {
    backgroundColor: '#e05c0b',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 6,
  },
  checkoutButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  navigation: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
  },
  navButtonActive: {
    backgroundColor: '#e05c0b',
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  navText: {
    fontSize: 12,
    color: '#666666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successModal: {
    backgroundColor: '#ffffff',
    padding: 30,
    borderRadius: 10,
    alignItems: 'center',
  },
  successIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  successText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
});

export default App;