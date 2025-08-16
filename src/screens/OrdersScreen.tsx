import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card,
  Chip,
  Button,
  ActivityIndicator,
  Searchbar,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState, AppDispatch } from '@/store';
import { fetchOrders, trackOrder } from '@/store/slices/orderSlice';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';
import { Order, OrderStatus } from '@/types';

const ORDER_STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    color: '#FF9800',
    icon: 'clock-outline',
    bgColor: '#FFF3E0',
  },
  confirmed: {
    label: 'Confirmed',
    color: '#2196F3',
    icon: 'check-circle',
    bgColor: '#E3F2FD',
  },
  processing: {
    label: 'Processing',
    color: '#9C27B0',
    icon: 'cog',
    bgColor: '#F3E5F5',
  },
  shipped: {
    label: 'Shipped',
    color: '#FF5722',
    icon: 'truck',
    bgColor: '#FBE9E7',
  },
  delivered: {
    label: 'Delivered',
    color: '#4CAF50',
    icon: 'check-circle',
    bgColor: '#E8F5E8',
  },
  cancelled: {
    label: 'Cancelled',
    color: '#F44336',
    icon: 'close-circle',
    bgColor: '#FFEBEE',
  },
};

const OrdersScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  
  const { orders, loading, theme } = useSelector((state: RootState) => ({
    orders: state.orders.orders,
    loading: state.orders.loading,
    theme: state.ui.theme,
  }));

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'all'>('all');

  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  // Filter orders based on search and status
  const filteredOrders = useMemo(() => {
    let filtered = orders;

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(order =>
        order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.items.some(item =>
          item.name?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(order => order.status === selectedStatus);
    }

    // Sort by date (newest first)
    return filtered.sort((a, b) => 
      new Date(b.orderDate || b.createdAt).getTime() - new Date(a.orderDate || a.createdAt).getTime()
    );
  }, [orders, searchQuery, selectedStatus]);

  // Get order status counts
  const statusCounts = useMemo(() => {
    const counts = {
      all: orders.length,
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };

    orders.forEach(order => {
      counts[order.status]++;
    });

    return counts;
  }, [orders]);

  useEffect(() => {
    if (orders.length === 0) {
      dispatch(fetchOrders());
    }
  }, [dispatch, orders.length]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchOrders());
    setRefreshing(false);
  };

  const handleOrderPress = (order: Order) => {
    navigation.navigate('OrderDetail', { orderId: order.id || '' });
  };

  const handleTrackOrder = (orderId: string) => {
    dispatch(trackOrder(orderId));
  };

  const handleReorder = (order: Order) => {
    // Add all items from the order back to cart
    console.log('Reorder items:', order.items);
    // Navigate to cart
    navigation.navigate('Cart');
  };

  const getStatusConfig = (status: OrderStatus) => {
    return ORDER_STATUS_CONFIG[status] || ORDER_STATUS_CONFIG.pending;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderStatusFilter = () => (
    <View style={styles.statusFilters}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={[
          { key: 'all', label: `All (${statusCounts.all})` },
          { key: 'pending', label: `Pending (${statusCounts.pending})` },
          { key: 'confirmed', label: `Confirmed (${statusCounts.confirmed})` },
          { key: 'processing', label: `Processing (${statusCounts.processing})` },
          { key: 'shipped', label: `Shipped (${statusCounts.shipped})` },
          { key: 'delivered', label: `Delivered (${statusCounts.delivered})` },
        ].filter(item => item.key === 'all' || statusCounts[item.key as keyof typeof statusCounts] > 0)}
        renderItem={({ item }) => (
          <Chip
            mode={selectedStatus === item.key ? 'flat' : 'outlined'}
            selected={selectedStatus === item.key}
            onPress={() => setSelectedStatus(item.key as OrderStatus | 'all')}
            style={styles.statusChip}
            textStyle={{ fontSize: 12 }}
          >
            {item.label}
          </Chip>
        )}
        keyExtractor={item => item.key}
        contentContainerStyle={styles.statusFiltersContent}
      />
    </View>
  );

  const renderOrderItem = ({ item }: { item: Order }) => {
    const statusConfig = getStatusConfig(item.status);
    
    return (
      <Card style={[styles.orderCard, { backgroundColor: currentTheme.colors.surface }]}>
        <TouchableOpacity
          onPress={() => handleOrderPress(item)}
          activeOpacity={0.7}
        >
          <View style={styles.orderHeader}>
            <View style={styles.orderHeaderLeft}>
              <Text style={[styles.orderNumber, { color: currentTheme.colors.textPrimary }]}>
                #{item.orderNumber}
              </Text>
              <Text style={[styles.orderDate, { color: currentTheme.colors.text }]}>
                {formatDate(item.orderDate || item.createdAt)}
              </Text>
            </View>
            
            <View style={[
              styles.statusBadge,
              { backgroundColor: statusConfig.bgColor }
            ]}>
              <Icon name={statusConfig.icon} size={16} color={statusConfig.color} />
              <Text style={[styles.statusText, { color: statusConfig.color }]}>
                {statusConfig.label}
              </Text>
            </View>
          </View>

          {/* Order Items Preview */}
          <View style={styles.orderItems}>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={item.items.slice(0, 3)}
              renderItem={({ item: orderItem }) => (
                <View style={styles.orderItemPreview}>
                  {orderItem.image ? (
                    <Image
                      source={{ uri: orderItem.image }}
                      style={styles.itemImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={[styles.placeholderImage, { backgroundColor: currentTheme.colors.primary + '20' }]}>
                      <Icon name="car-wrench" size={20} color={currentTheme.colors.primary} />
                    </View>
                  )}
                </View>
              )}
              keyExtractor={(orderItem, index) => index.toString()}
            />
            
            {item.items.length > 3 && (
              <View style={[styles.moreItems, { backgroundColor: currentTheme.colors.background }]}>
                <Text style={[styles.moreItemsText, { color: currentTheme.colors.text }]}>
                  +{item.items.length - 3}
                </Text>
              </View>
            )}
          </View>

          {/* Order Summary */}
          <View style={styles.orderSummary}>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: currentTheme.colors.text }]}>
                Items: {item.items.length}
              </Text>
              <Text style={[styles.summaryValue, { color: currentTheme.colors.textPrimary }]}>
                ₹{item.total?.toLocaleString() || item.totalAmount?.toLocaleString() || '0'}
              </Text>
            </View>
            
            {item.trackingNumber && (
              <View style={styles.trackingInfo}>
                <Icon name="truck" size={16} color={currentTheme.colors.text} />
                <Text style={[styles.trackingText, { color: currentTheme.colors.text }]}>
                  Tracking: {item.trackingNumber}
                </Text>
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.orderActions}>
            <Button
              mode="outlined"
              compact
              onPress={() => handleOrderPress(item)}
              style={[styles.actionButton, { borderColor: currentTheme.colors.border }]}
              labelStyle={{ color: currentTheme.colors.primary, fontSize: 12 }}
            >
              View Details
            </Button>
            
            {item.trackingNumber && (
              <Button
                mode="outlined"
                compact
                onPress={() => handleTrackOrder(item.id)}
                style={[styles.actionButton, { borderColor: currentTheme.colors.border }]}
                labelStyle={{ color: currentTheme.colors.primary, fontSize: 12 }}
              >
                Track Order
              </Button>
            )}
            
            {item.status === 'delivered' && (
              <Button
                mode="contained"
                compact
                onPress={() => handleReorder(item)}
                style={[styles.actionButton, { backgroundColor: currentTheme.colors.primary }]}
                labelStyle={{ fontSize: 12 }}
              >
                Reorder
              </Button>
            )}
          </View>
        </TouchableOpacity>
      </Card>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="package-variant-closed" size={80} color={currentTheme.colors.text} />
      <Text style={[styles.emptyTitle, { color: currentTheme.colors.textPrimary }]}>
        {searchQuery || selectedStatus !== 'all' 
          ? 'No orders found' 
          : 'No orders yet'
        }
      </Text>
      <Text style={[styles.emptySubtitle, { color: currentTheme.colors.text }]}>
        {searchQuery || selectedStatus !== 'all'
          ? 'Try adjusting your search or filters'
          : 'Start shopping to see your orders here'
        }
      </Text>
      {!searchQuery && selectedStatus === 'all' && (
        <Button
          mode="contained"
          onPress={() => navigation.navigate('Home')}
          style={[styles.shopButton, { backgroundColor: currentTheme.colors.primary }]}
        >
          Start Shopping
        </Button>
      )}
    </View>
  );

  const renderLoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={currentTheme.colors.primary} />
      <Text style={[styles.loadingText, { color: currentTheme.colors.text }]}>
        Loading your orders...
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <ResponsiveContainer>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Searchbar
            placeholder="Search orders..."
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

        {/* Status Filters */}
        {!loading && orders.length > 0 && renderStatusFilter()}

        {/* Orders List */}
        {loading && orders.length === 0 ? (
          renderLoadingState()
        ) : filteredOrders.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={filteredOrders}
            renderItem={renderOrderItem}
            keyExtractor={item => item.id}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[currentTheme.colors.primary]}
                tintColor={currentTheme.colors.primary}
              />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.ordersList}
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
  statusFilters: {
    marginBottom: 16,
  },
  statusFiltersContent: {
    paddingHorizontal: 16,
  },
  statusChip: {
    marginRight: 8,
  },
  ordersList: {
    paddingBottom: 20,
  },
  orderCard: {
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 12,
  },
  orderHeaderLeft: {
    flex: 1,
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  orderItems: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  orderItemPreview: {
    marginRight: 8,
  },
  itemImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  placeholderImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreItems: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
  },
  moreItemsText: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderSummary: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  trackingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  trackingText: {
    fontSize: 12,
    marginLeft: 6,
  },
  orderActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 8,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  shopButton: {
    borderRadius: 12,
    paddingHorizontal: 32,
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
});

export default OrdersScreen;