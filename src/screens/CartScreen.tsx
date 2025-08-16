import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FastImage from 'react-native-fast-image';

import { RootState } from '@/store';
import { lightTheme, darkTheme } from '@/constants/theme';
import { removeFromCart, updateCartItem, clearCart, selectCartItem } from '@/store/slices/cartSlice';
import { CartItem } from '@/types';

const CartScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  
  const { items, totalAmount, selectedItems } = useSelector((state: RootState) => state.cart);
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  const [promoCode, setPromoCode] = useState('');
  const [isPromoApplied, setIsPromoApplied] = useState(false);

  const selectedItemsData = useMemo(() => {
    return items.filter(item => selectedItems.includes(item.id));
  }, [items, selectedItems]);

  const selectedTotal = useMemo(() => {
    return selectedItemsData.reduce((total, item) => total + (item.price * item.quantity), 0);
  }, [selectedItemsData]);

  const handleRemoveItem = useCallback((itemId: string) => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => dispatch(removeFromCart(itemId) as any) },
      ]
    );
  }, [dispatch]);

  const handleUpdateQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(itemId);
    } else {
      dispatch(updateCartItem({ itemId, quantity }) as any);
    }
  }, [dispatch, handleRemoveItem]);

  const handleSelectItem = useCallback((itemId: string) => {
    dispatch(selectCartItem(itemId));
  }, [dispatch]);

  const handleSelectAll = useCallback(() => {
    const allItemIds = items.map(item => item.id);
    const allSelected = allItemIds.every(id => selectedItems.includes(id));
    
    if (allSelected) {
      // Deselect all
      allItemIds.forEach(id => {
        if (selectedItems.includes(id)) {
          dispatch(selectCartItem(id));
        }
      });
    } else {
      // Select all
      allItemIds.forEach(id => {
        if (!selectedItems.includes(id)) {
          dispatch(selectCartItem(id));
        }
      });
    }
  }, [items, selectedItems, dispatch]);

  const handleCheckout = useCallback(() => {
    if (selectedItemsData.length === 0) {
      Alert.alert('No Items Selected', 'Please select items to proceed with checkout.');
      return;
    }
    
    // Navigate to checkout screen (placeholder)
    Alert.alert('Checkout', 'Checkout functionality will be implemented soon!');
  }, [selectedItemsData]);

  const handleApplyPromo = useCallback(() => {
    if (!promoCode.trim()) {
      Alert.alert('Error', 'Please enter a promo code');
      return;
    }
    
    // Apply promo code logic
    setIsPromoApplied(true);
    Alert.alert('Success', 'Promo code applied successfully!');
  }, [promoCode]);

  const renderCartItem = useCallback(({ item }: { item: CartItem }) => {
    const isSelected = selectedItems.includes(item.id);
    
    return (
      <View style={[
        styles.cartItem,
        { 
          backgroundColor: currentTheme.colors.surface,
          borderColor: isSelected ? currentTheme.colors.primary : currentTheme.colors.border,
        }
      ]}>
        <TouchableOpacity
          style={[
            styles.checkbox,
            {
              backgroundColor: isSelected ? currentTheme.colors.primary : 'transparent',
              borderColor: currentTheme.colors.primary,
            }
          ]}
          onPress={() => handleSelectItem(item.id)}
        >
          {isSelected && (
            <Icon name="check" size={16} color={currentTheme.colors.white} />
          )}
        </TouchableOpacity>

        <FastImage
          source={{ uri: item.image || 'https://via.placeholder.com/80' }}
          style={styles.itemImage}
          resizeMode={FastImage.resizeMode.cover}
        />

        <View style={styles.itemDetails}>
          <Text style={[styles.itemName, { color: currentTheme.colors.text }]} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={[styles.partNumber, { color: currentTheme.colors.textSecondary }]}>
            Part #: {item.partNumber}
          </Text>
          <Text style={[styles.itemPrice, { color: currentTheme.colors.primary }]}>
            ₹{item.price.toLocaleString()}
          </Text>
        </View>

        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={[styles.quantityButton, { borderColor: currentTheme.colors.border }]}
            onPress={() => handleUpdateQuantity(item.id, item.quantity - 1)}
          >
            <Icon name="minus" size={16} color={currentTheme.colors.text} />
          </TouchableOpacity>
          
          <Text style={[styles.quantity, { color: currentTheme.colors.text }]}>
            {item.quantity}
          </Text>
          
          <TouchableOpacity
            style={[styles.quantityButton, { borderColor: currentTheme.colors.border }]}
            onPress={() => handleUpdateQuantity(item.id, item.quantity + 1)}
          >
            <Icon name="plus" size={16} color={currentTheme.colors.text} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveItem(item.id)}
        >
          <Icon name="delete" size={20} color={currentTheme.colors.error} />
        </TouchableOpacity>
      </View>
    );
  }, [currentTheme, selectedItems, handleSelectItem, handleUpdateQuantity, handleRemoveItem]);

  const renderEmptyCart = () => (
    <View style={styles.emptyContainer}>
      <Icon 
        name="cart-outline" 
        size={100} 
        color={currentTheme.colors.textSecondary} 
      />
      <Text style={[styles.emptyTitle, { color: currentTheme.colors.text }]}>
        Your cart is empty
      </Text>
      <Text style={[styles.emptyMessage, { color: currentTheme.colors.textSecondary }]}>
        Add some auto parts to get started
      </Text>
      <TouchableOpacity
        style={[styles.shopButton, { backgroundColor: currentTheme.colors.primary }]}
        onPress={() => navigation.navigate('Home' as never)}
      >
        <Text style={[styles.shopButtonText, { color: currentTheme.colors.white }]}>
          Continue Shopping
        </Text>
      </TouchableOpacity>
    </View>
  );

  if (items.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
        {renderEmptyCart()}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: currentTheme.colors.surface }]}>
        <TouchableOpacity
          style={styles.selectAllButton}
          onPress={handleSelectAll}
        >
          <Icon 
            name={selectedItems.length === items.length ? "checkbox-marked" : "checkbox-blank-outline"} 
            size={20} 
            color={currentTheme.colors.primary} 
          />
          <Text style={[styles.selectAllText, { color: currentTheme.colors.text }]}>
            Select All ({items.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => {
            Alert.alert(
              'Clear Cart',
              'Are you sure you want to remove all items?',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: () => dispatch(clearCart() as any) },
              ]
            );
          }}
        >
          <Text style={[styles.clearText, { color: currentTheme.colors.error }]}>
            Clear Cart
          </Text>
        </TouchableOpacity>
      </View>

      {/* Cart Items */}
      <FlatList
        data={items}
        renderItem={renderCartItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Checkout Section */}
      <View style={[styles.checkoutSection, { backgroundColor: currentTheme.colors.surface }]}>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: currentTheme.colors.text }]}>
            Selected Items ({selectedItemsData.length})
          </Text>
          <Text style={[styles.summaryValue, { color: currentTheme.colors.text }]}>
            ₹{selectedTotal.toLocaleString()}
          </Text>
        </View>
        
        <TouchableOpacity
          style={[
            styles.checkoutButton,
            { 
              backgroundColor: selectedItemsData.length > 0 
                ? currentTheme.colors.primary 
                : currentTheme.colors.disabled 
            }
          ]}
          onPress={handleCheckout}
          disabled={selectedItemsData.length === 0}
        >
          <Text style={[styles.checkoutButtonText, { color: currentTheme.colors.white }]}>
            Proceed to Checkout
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectAllText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    padding: 8,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  partNumber: {
    fontSize: 12,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantity: {
    marginHorizontal: 12,
    fontSize: 16,
    fontWeight: '600',
    minWidth: 24,
    textAlign: 'center',
  },
  removeButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  shopButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  checkoutSection: {
    padding: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  checkoutButton: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CartScreen;