import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Share,
  Linking,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card,
  Chip,
  Button,
  Divider,
  ActivityIndicator,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState, AppDispatch } from '@/store';
import { fetchOrderDetails, cancelOrder } from '@/store/slices/orderSlice';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';
import { Order, OrderStatus } from '@/types';

type OrderDetailRouteProp = RouteProp<{
  params: {
    orderId: string;
  };
}, 'params'>;

const ORDER_STATUS_CONFIG = {
  pending: {
    label: 'Order Placed',
    color: '#FF9800',
    icon: 'check-circle',
    description: 'Your order has been placed and is being processed.',
  },
  confirmed: {
    label: 'Order Confirmed',
    color: '#2196F3',
    icon: 'check-circle',
    description: 'Your order has been confirmed and will be processed soon.',
  },
  processing: {
    label: 'Processing',
    color: '#9C27B0',
    icon: 'cog',
    description: 'Your order is being prepared for shipment.',
  },
  shipped: {
    label: 'Shipped',
    color: '#FF5722',
    icon: 'truck',
    description: 'Your order has been shipped and is on the way.',
  },
  delivered: {
    label: 'Delivered',
    color: '#4CAF50',
    icon: 'check-circle',
    description: 'Your order has been delivered successfully.',
  },
  cancelled: {
    label: 'Cancelled',
    color: '#F44336',
    icon: 'close-circle',
    description: 'Your order has been cancelled.',
  },
};

const OrderDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<OrderDetailRouteProp>();
  const dispatch = useDispatch<AppDispatch>();
  
  const { orderId } = route.params;
  
  const { selectedOrder, loading, theme } = useSelector((state: RootState) => ({
    selectedOrder: state.orders.selectedOrder,
    loading: state.orders.loading,
    theme: state.ui.theme,
  }));

  const [trackingExpanded, setTrackingExpanded] = useState(false);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  useEffect(() => {
    dispatch(fetchOrderDetails(orderId));
  }, [dispatch, orderId]);

  useEffect(() => {
    if (selectedOrder) {
      navigation.setOptions({
        headerTitle: `Order #${selectedOrder.orderNumber}`,
        headerRight: () => (
          <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
            <Icon name="share-variant" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        ),
      });
    }
  }, [navigation, selectedOrder]);

  const handleShare = async () => {
    if (selectedOrder) {
      try {
        await Share.share({
          message: `Order #${selectedOrder.orderNumber} - ₹${selectedOrder.total?.toLocaleString() || '0'} - Status: ${ORDER_STATUS_CONFIG[selectedOrder.status].label}`,
          title: `Order #${selectedOrder.orderNumber}`,
        });
      } catch (error) {
        console.error('Error sharing order:', error);
      }
    }
  };

  const handleCancelOrder = () => {
    if (selectedOrder) {
      Alert.alert(
        'Cancel Order',
        'Are you sure you want to cancel this order? This action cannot be undone.',
        [
          { text: 'No', style: 'cancel' },
          {
            text: 'Yes, Cancel',
            style: 'destructive',
            onPress: () => dispatch(cancelOrder(selectedOrder.id)),
          },
        ]
      );
    }
  };

  const handleCallSupport = () => {
    Linking.openURL('tel:+918000000000');
  };

  const handleTrackPackage = () => {
    if (selectedOrder?.trackingNumber) {
      // Open tracking URL or show tracking details
      Linking.openURL(`https://tracking.example.com/${selectedOrder.trackingNumber}`);
    }
  };

  const handleReorder = () => {
    if (selectedOrder) {
      // Add all items to cart and navigate
      console.log('Reorder items:', selectedOrder.items);
      navigation.navigate('Cart');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusProgress = (status: OrderStatus) => {
    const statusOrder = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(status);
    return currentIndex >= 0 ? currentIndex + 1 : 0;
  };

  const renderStatusTimeline = () => {
    if (!selectedOrder) return null;

    const statusOrder = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(selectedOrder.status);
    
    return (
      <Card style={[styles.timelineCard, { backgroundColor: currentTheme.colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: currentTheme.colors.textPrimary }]}>
          Order Status
        </Text>
        
        <View style={styles.timeline}>
          {statusOrder.map((status, index) => {
            const isCompleted = index <= currentIndex;
            const isCurrent = index === currentIndex;
            
            return (
              <View key={status} style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <View style={[
                    styles.timelineIcon,
                    {
                      backgroundColor: isCompleted 
                        ? currentTheme.colors.primary 
                        : currentTheme.colors.border
                    }
                  ]}>
                    <Icon
                      name={ORDER_STATUS_CONFIG[status as OrderStatus].icon}
                      size={16}
                      color={isCompleted ? '#FFFFFF' : currentTheme.colors.text}
                    />
                  </View>
                  {index < statusOrder.length - 1 && (
                    <View style={[
                      styles.timelineLine,
                      {
                        backgroundColor: isCompleted 
                          ? currentTheme.colors.primary 
                          : currentTheme.colors.border
                      }
                    ]} />
                  )}
                </View>
                
                <View style={styles.timelineContent}>
                  <Text style={[
                    styles.timelineTitle,
                    {
                      color: isCurrent 
                        ? currentTheme.colors.primary 
                        : isCompleted 
                          ? currentTheme.colors.textPrimary 
                          : currentTheme.colors.text,
                      fontWeight: isCurrent ? 'bold' : 'normal',
                    }
                  ]}>
                    {ORDER_STATUS_CONFIG[status as OrderStatus].label}
                  </Text>
                  
                  {isCompleted && (
                    <Text style={[styles.timelineDate, { color: currentTheme.colors.text }]}>
                      {formatDate((selectedOrder.statusHistory as any)?.[status] || selectedOrder.orderDate || selectedOrder.createdAt)}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </Card>
    );
  };

  const renderOrderItems = () => {
    if (!selectedOrder) return null;

    return (
      <Card style={[styles.itemsCard, { backgroundColor: currentTheme.colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: currentTheme.colors.textPrimary }]}>
          Order Items ({selectedOrder.items.length})
        </Text>
        
        {selectedOrder.items.map((item, index) => (
          <View key={index} style={styles.orderItem}>
            <View style={styles.itemImageContainer}>
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  style={styles.itemImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.placeholderImage, { backgroundColor: currentTheme.colors.primary + '20' }]}>
                  <Icon name="car-wrench" size={24} color={currentTheme.colors.primary} />
                </View>
              )}
            </View>
            
            <View style={styles.itemDetails}>
              <Text style={[styles.itemName, { color: currentTheme.colors.textPrimary }]}>
                {item.name}
              </Text>
              
              {item.partNumber && (
                <Text style={[styles.itemPartNumber, { color: currentTheme.colors.text }]}>
                  Part #: {item.partNumber}
                </Text>
              )}
              
              <View style={styles.itemMeta}>
                <Text style={[styles.itemQuantity, { color: currentTheme.colors.text }]}>
                  Qty: {item.quantity}
                </Text>
                <Text style={[styles.itemPrice, { color: currentTheme.colors.primary }]}>
                  ₹{item.price.toLocaleString()}
                </Text>
              </View>
              
              <Text style={[styles.itemTotal, { color: currentTheme.colors.textPrimary }]}>
                Total: ₹{(item.price * item.quantity).toLocaleString()}
              </Text>
            </View>
          </View>
        ))}
      </Card>
    );
  };

  const renderDeliveryInfo = () => {
    if (!selectedOrder) return null;

    return (
      <Card style={[styles.deliveryCard, { backgroundColor: currentTheme.colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: currentTheme.colors.textPrimary }]}>
          Delivery Information
        </Text>
        
        <View style={styles.deliveryDetails}>
          <View style={styles.addressSection}>
            <Icon name="map-marker" size={20} color={currentTheme.colors.primary} />
            <View style={styles.addressText}>
              <Text style={[styles.addressTitle, { color: currentTheme.colors.textPrimary }]}>
                Delivery Address
              </Text>
              <Text style={[styles.addressLine, { color: currentTheme.colors.text }]}>
                {selectedOrder.deliveryAddress?.name || selectedOrder.deliveryAddress?.street}
              </Text>
              <Text style={[styles.addressLine, { color: currentTheme.colors.text }]}>
                {selectedOrder.deliveryAddress?.address || selectedOrder.deliveryAddress?.street}
              </Text>
              <Text style={[styles.addressLine, { color: currentTheme.colors.text }]}>
                {selectedOrder.deliveryAddress?.city}, {selectedOrder.deliveryAddress?.state} {selectedOrder.deliveryAddress?.pincode}
              </Text>
              {selectedOrder.deliveryAddress?.phone && (
                <Text style={[styles.addressLine, { color: currentTheme.colors.text }]}>
                  Phone: {selectedOrder.deliveryAddress.phone}
                </Text>
              )}
            </View>
          </View>
          
          {selectedOrder.trackingNumber && (
            <View style={styles.trackingSection}>
              <TouchableOpacity
                style={styles.trackingHeader}
                onPress={() => setTrackingExpanded(!trackingExpanded)}
              >
                <Icon name="truck" size={20} color={currentTheme.colors.primary} />
                <Text style={[styles.trackingTitle, { color: currentTheme.colors.textPrimary }]}>
                  Tracking Information
                </Text>
                <Icon
                  name={trackingExpanded ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={currentTheme.colors.text}
                />
              </TouchableOpacity>
              
              {trackingExpanded && (
                <View style={styles.trackingContent}>
                  <Text style={[styles.trackingNumber, { color: currentTheme.colors.text }]}>
                    Tracking Number: {selectedOrder.trackingNumber}
                  </Text>
                  <Button
                    mode="outlined"
                    onPress={handleTrackPackage}
                    style={[styles.trackButton, { borderColor: currentTheme.colors.primary }]}
                    labelStyle={{ color: currentTheme.colors.primary }}
                  >
                    Track Package
                  </Button>
                </View>
              )}
            </View>
          )}
        </View>
      </Card>
    );
  };

  const renderOrderSummary = () => {
    if (!selectedOrder) return null;

    return (
      <Card style={[styles.summaryCard, { backgroundColor: currentTheme.colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: currentTheme.colors.textPrimary }]}>
          Order Summary
        </Text>
        
        <View style={styles.summaryDetails}>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: currentTheme.colors.text }]}>
              Subtotal
            </Text>
            <Text style={[styles.summaryValue, { color: currentTheme.colors.textPrimary }]}>
              ₹{selectedOrder.subtotal?.toLocaleString() || '0'}
            </Text>
          </View>
          
          {(selectedOrder.discount && selectedOrder.discount > 0) && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: currentTheme.colors.success }]}>
                Discount
              </Text>
              <Text style={[styles.summaryValue, { color: currentTheme.colors.success }]}>
                -₹{selectedOrder.discount?.toLocaleString() || '0'}
              </Text>
            </View>
          )}
          
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: currentTheme.colors.text }]}>
              Shipping
            </Text>
            <Text style={[styles.summaryValue, { color: currentTheme.colors.success }]}>
              FREE
            </Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: currentTheme.colors.text }]}>
              Tax
            </Text>
            <Text style={[styles.summaryValue, { color: currentTheme.colors.textPrimary }]}>
              ₹{selectedOrder.tax?.toLocaleString() || '0'}
            </Text>
          </View>
          
          <Divider style={{ backgroundColor: currentTheme.colors.border, marginVertical: 12 }} />
          
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: currentTheme.colors.textPrimary }]}>
              Total
            </Text>
            <Text style={[styles.totalValue, { color: currentTheme.colors.primary }]}>
              ₹{selectedOrder.total?.toLocaleString() || '0'}
            </Text>
          </View>
        </View>
      </Card>
    );
  };

  const renderActionButtons = () => {
    if (!selectedOrder) return null;

    const canCancel = ['pending', 'confirmed'].includes(selectedOrder.status);
    const canTrack = selectedOrder.trackingNumber && ['shipped'].includes(selectedOrder.status);
    const canReorder = selectedOrder.status === 'delivered';

    return (
      <View style={styles.actionButtons}>
        {canCancel && (
          <Button
            mode="outlined"
            onPress={handleCancelOrder}
            style={[styles.actionButton, { borderColor: currentTheme.colors.error }]}
            labelStyle={{ color: currentTheme.colors.error }}
          >
            Cancel Order
          </Button>
        )}
        
        {canTrack && (
          <Button
            mode="outlined"
            onPress={handleTrackPackage}
            style={[styles.actionButton, { borderColor: currentTheme.colors.primary }]}
            labelStyle={{ color: currentTheme.colors.primary }}
          >
            Track Package
          </Button>
        )}
        
        {canReorder && (
          <Button
            mode="contained"
            onPress={handleReorder}
            style={[styles.actionButton, { backgroundColor: currentTheme.colors.primary }]}
          >
            Reorder
          </Button>
        )}
        
        <Button
          mode="outlined"
          onPress={handleCallSupport}
          style={[styles.actionButton, { borderColor: currentTheme.colors.border }]}
          labelStyle={{ color: currentTheme.colors.text }}
          icon="phone"
        >
          Contact Support
        </Button>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={currentTheme.colors.primary} />
          <Text style={[styles.loadingText, { color: currentTheme.colors.text }]}>
            Loading order details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!selectedOrder) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={64} color={currentTheme.colors.error} />
          <Text style={[styles.errorTitle, { color: currentTheme.colors.textPrimary }]}>
            Order Not Found
          </Text>
          <Text style={[styles.errorText, { color: currentTheme.colors.text }]}>
            The requested order could not be found.
          </Text>
          <Button
            mode="contained"
            onPress={() => navigation.goBack()}
            style={{ backgroundColor: currentTheme.colors.primary, marginTop: 16 }}
          >
            Go Back
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ResponsiveContainer>
          {/* Status Timeline */}
          {renderStatusTimeline()}
          
          {/* Order Items */}
          {renderOrderItems()}
          
          {/* Delivery Information */}
          {renderDeliveryInfo()}
          
          {/* Order Summary */}
          {renderOrderSummary()}
          
          {/* Action Buttons */}
          {renderActionButtons()}
        </ResponsiveContainer>
      </ScrollView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  // Status Timeline Styles
  timelineCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  timeline: {
    paddingLeft: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 60,
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: 16,
  },
  timelineIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 8,
  },
  timelineContent: {
    flex: 1,
    paddingTop: 4,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  timelineDate: {
    fontSize: 12,
  },
  // Order Items Styles
  itemsCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderItem: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemImageContainer: {
    marginRight: 16,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  placeholderImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemPartNumber: {
    fontSize: 12,
    marginBottom: 8,
  },
  itemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 14,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Delivery Info Styles
  deliveryCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  deliveryDetails: {
    gap: 20,
  },
  addressSection: {
    flexDirection: 'row',
  },
  addressText: {
    flex: 1,
    marginLeft: 12,
  },
  addressTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  addressLine: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 2,
  },
  trackingSection: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  trackingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  trackingTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginLeft: 12,
  },
  trackingContent: {
    marginLeft: 32,
    gap: 12,
  },
  trackingNumber: {
    fontSize: 14,
    fontFamily: 'monospace',
  },
  trackButton: {
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  // Summary Styles
  summaryCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryDetails: {
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  // Action Buttons
  actionButtons: {
    margin: 16,
    gap: 12,
  },
  actionButton: {
    borderRadius: 12,
  },
});

export default OrderDetailScreen;