import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Dimensions,
  Animated,
  Share,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import {
  Button,
  Card,
  Chip,
  Divider,
  Portal,
  Modal,
  ActivityIndicator,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState, AppDispatch } from '@/store';
import { fetchSparePartDetails } from '@/store/slices/catalogSlice';
import { addToCart } from '@/store/slices/cartSlice';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';

const { width, height } = Dimensions.get('window');

type SparePartDetailRouteProp = RouteProp<{
  params: {
    partId: string;
    brandName: string;
    modelName: string;
  };
}, 'params'>;

interface ImageViewerProps {
  images: string[];
  visible: boolean;
  initialIndex: number;
  onClose: () => void;
}

const ImageViewer: React.FC<ImageViewerProps> = ({
  images,
  visible,
  initialIndex,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (visible && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        x: currentIndex * width,
        animated: false,
      });
    }
  }, [visible, currentIndex]);

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onClose}
        contentContainerStyle={styles.imageViewerContainer}
      >
        <View style={styles.imageViewerHeader}>
          <Text style={styles.imageCounter}>
            {currentIndex + 1} of {images.length}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Icon name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const newIndex = Math.round(event.nativeEvent.contentOffset.x / width);
            setCurrentIndex(newIndex);
          }}
        >
          {images.map((image, index) => (
            <View key={index} style={styles.imageViewerSlide}>
              <Image
                source={{ uri: image }}
                style={styles.fullscreenImage}
                resizeMode="contain"
              />
            </View>
          ))}
        </ScrollView>
        
        <View style={styles.imageViewerDots}>
          {images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex && styles.activeDot,
              ]}
            />
          ))}
        </View>
      </Modal>
    </Portal>
  );
};

const SparePartDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<SparePartDetailRouteProp>();
  const dispatch = useDispatch<AppDispatch>();
  
  const { partId, brandName, modelName } = route.params;
  
  const { selectedPart, loading, theme } = useSelector((state: RootState) => ({
    selectedPart: state.catalog.selectedPart,
    loading: state.catalog.loading,
    theme: state.ui.theme,
  }));

  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'description' | 'specs' | 'reviews' | 'compatibility'>('description');
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  useEffect(() => {
    dispatch(fetchSparePartDetails(partId));
  }, [dispatch, partId]);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: selectedPart?.name || 'Part Details',
      headerRight: () => (
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
            <Icon name="share-variant" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={handleWishlist}>
            <Icon name="heart-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, selectedPart]);

  const handleQuantityChange = (increment: boolean) => {
    if (increment) {
      setQuantity(prev => Math.min(prev + 1, selectedPart?.stock || 99));
    } else {
      setQuantity(prev => Math.max(prev - 1, 1));
    }
    
    // Add haptic feedback animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleAddToCart = () => {
    if (selectedPart) {
      dispatch(addToCart({
        sparePartId: selectedPart.id,
        quantity,
      }));
      
      navigation.navigate('Cart');
    }
  };

  const handleBuyNow = () => {
    if (selectedPart) {
      dispatch(addToCart({
        sparePartId: selectedPart.id,
        quantity,
      }));
      
      navigation.navigate('Cart');
    }
  };

  const handleShare = async () => {
    if (selectedPart) {
      try {
        await Share.share({
          message: `Check out this ${selectedPart.name} for ${brandName} ${modelName} - ₹${selectedPart.price.toLocaleString()}`,
          title: selectedPart.name,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    }
  };

  const handleWishlist = () => {
    // Implement wishlist functionality
    console.log('Add to wishlist');
  };

  const renderImageCarousel = () => {
    if (!selectedPart?.images || selectedPart.images.length === 0) {
      return (
        <View style={[styles.placeholderImage, { backgroundColor: currentTheme.colors.surface }]}>
          <Icon name="car-wrench" size={64} color={currentTheme.colors.primary} />
        </View>
      );
    }

    return (
      <View style={styles.imageCarouselContainer}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const newIndex = Math.round(event.nativeEvent.contentOffset.x / width);
            setSelectedImageIndex(newIndex);
          }}
        >
          {selectedPart.images.map((image, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => {
                setSelectedImageIndex(index);
                setImageViewerVisible(true);
              }}
              activeOpacity={0.9}
            >
              <Image
                source={{ uri: image }}
                style={styles.carouselImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        {selectedPart.images.length > 1 && (
          <View style={styles.imageIndicators}>
            {selectedPart.images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.indicator,
                  {
                    backgroundColor: index === selectedImageIndex 
                      ? currentTheme.colors.primary 
                      : currentTheme.colors.border
                  }
                ]}
              />
            ))}
          </View>
        )}
      </View>
    );
  };

  const renderTabContent = () => {
    if (!selectedPart) return null;

    switch (selectedTab) {
      case 'description':
        return (
          <View style={styles.tabContent}>
            <Text style={[styles.contentText, { color: currentTheme.colors.text }]}>
              {selectedPart.description || 'No description available for this part.'}
            </Text>
            {selectedPart.features && selectedPart.features.length > 0 && (
              <View style={styles.featuresContainer}>
                <Text style={[styles.sectionTitle, { color: currentTheme.colors.textPrimary }]}>
                  Key Features
                </Text>
                {selectedPart.features.map((feature, index) => (
                  <View key={index} style={styles.featureItem}>
                    <Icon name="check-circle" size={16} color={currentTheme.colors.primary} />
                    <Text style={[styles.featureText, { color: currentTheme.colors.text }]}>
                      {feature}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        );

      case 'specs':
        return (
          <View style={styles.tabContent}>
            {selectedPart.specifications ? (
              Object.entries(selectedPart.specifications).map(([key, value]) => (
                <View key={key} style={styles.specRow}>
                  <Text style={[styles.specLabel, { color: currentTheme.colors.text }]}>
                    {key}
                  </Text>
                  <Text style={[styles.specValue, { color: currentTheme.colors.textPrimary }]}>
                    {String(value)}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={[styles.contentText, { color: currentTheme.colors.text }]}>
                No specifications available.
              </Text>
            )}
          </View>
        );

      case 'reviews':
        return (
          <View style={styles.tabContent}>
            {selectedPart.reviews && selectedPart.reviews.length > 0 ? (
              selectedPart.reviews.map((review, index) => (
                <Card key={index} style={[styles.reviewCard, { backgroundColor: currentTheme.colors.surface }]}>
                  <View style={styles.reviewHeader}>
                    <Text style={[styles.reviewerName, { color: currentTheme.colors.textPrimary }]}>
                      {review.reviewerName}
                    </Text>
                    <View style={styles.ratingContainer}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Icon
                          key={star}
                          name="star"
                          size={14}
                          color={star <= review.rating ? '#FFD700' : currentTheme.colors.border}
                        />
                      ))}
                    </View>
                  </View>
                  <Text style={[styles.reviewText, { color: currentTheme.colors.text }]}>
                    {review.comment}
                  </Text>
                  <Text style={[styles.reviewDate, { color: currentTheme.colors.text }]}>
                    {new Date(review.date).toLocaleDateString()}
                  </Text>
                </Card>
              ))
            ) : (
              <Text style={[styles.contentText, { color: currentTheme.colors.text }]}>
                No reviews yet. Be the first to review this part!
              </Text>
            )}
          </View>
        );

      case 'compatibility':
        return (
          <View style={styles.tabContent}>
            {selectedPart.compatibility && selectedPart.compatibility.length > 0 ? (
              selectedPart.compatibility.map((vehicle, index) => (
                <View key={index} style={[styles.compatibilityItem, { borderColor: currentTheme.colors.border }]}>
                  <Icon name="car" size={20} color={currentTheme.colors.primary} />
                  <Text style={[styles.compatibilityText, { color: currentTheme.colors.textPrimary }]}>
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={[styles.contentText, { color: currentTheme.colors.text }]}>
                Compatibility information not available.
              </Text>
            )}
          </View>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={currentTheme.colors.primary} />
          <Text style={[styles.loadingText, { color: currentTheme.colors.text }]}>
            Loading part details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!selectedPart) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={64} color={currentTheme.colors.error} />
          <Text style={[styles.errorTitle, { color: currentTheme.colors.textPrimary }]}>
            Part Not Found
          </Text>
          <Text style={[styles.errorText, { color: currentTheme.colors.text }]}>
            The requested part could not be found.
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
          {/* Image Carousel */}
          {renderImageCarousel()}

          {/* Product Info */}
          <View style={styles.productInfo}>
            <Text style={[styles.productName, { color: currentTheme.colors.textPrimary }]}>
              {selectedPart.name}
            </Text>
            
            {selectedPart.partNumber && (
              <Text style={[styles.partNumber, { color: currentTheme.colors.text }]}>
                Part #: {selectedPart.partNumber}
              </Text>
            )}

            <View style={styles.priceContainer}>
              <Text style={[styles.price, { color: currentTheme.colors.primary }]}>
                ₹{selectedPart.price.toLocaleString()}
              </Text>
              
              {selectedPart.originalPrice && selectedPart.originalPrice > selectedPart.price && (
                <Text style={[styles.originalPrice, { color: currentTheme.colors.text }]}>
                  ₹{selectedPart.originalPrice.toLocaleString()}
                </Text>
              )}
            </View>

            {selectedPart.rating && (
              <View style={styles.ratingSection}>
                <View style={styles.ratingContainer}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Icon
                      key={star}
                      name="star"
                      size={16}
                      color={star <= selectedPart.rating! ? '#FFD700' : currentTheme.colors.border }
                    />
                  ))}
                </View>
                <Text style={[styles.ratingText, { color: currentTheme.colors.text }]}>
                  {selectedPart.rating.toFixed(1)} ({selectedPart.reviewCount || 0} reviews)
                </Text>
              </View>
            )}

            <View style={styles.stockContainer}>
              <Icon 
                name={selectedPart.inStock ? "check-circle" : "alert-circle"} 
                size={16} 
                color={selectedPart.inStock ? currentTheme.colors.success : currentTheme.colors.error}
              />
              <Text style={[
                styles.stockText, 
                { color: selectedPart.inStock ? currentTheme.colors.success : currentTheme.colors.error }
              ]}>
                {selectedPart.inStock ? `In Stock (${selectedPart.stock} available)` : 'Out of Stock'}
              </Text>
            </View>
          </View>

          {/* Quantity Selector */}
          <View style={[styles.quantitySection, { backgroundColor: currentTheme.colors.surface }]}>
            <Text style={[styles.quantityLabel, { color: currentTheme.colors.textPrimary }]}>
              Quantity
            </Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={[styles.quantityButton, { borderColor: currentTheme.colors.border }]}
                onPress={() => handleQuantityChange(false)}
                disabled={quantity <= 1}
              >
                <Icon name="minus" size={20} color={currentTheme.colors.primary} />
              </TouchableOpacity>
              
              <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Text style={[styles.quantityText, { color: currentTheme.colors.textPrimary }]}>
                  {quantity}
                </Text>
              </Animated.View>
              
              <TouchableOpacity
                style={[styles.quantityButton, { borderColor: currentTheme.colors.border }]}
                onPress={() => handleQuantityChange(true)}
                disabled={quantity >= (selectedPart.stock || 99)}
              >
                <Icon name="plus" size={20} color={currentTheme.colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[
                { key: 'description', label: 'Description' },
                { key: 'specs', label: 'Specifications' },
                { key: 'reviews', label: 'Reviews' },
                { key: 'compatibility', label: 'Compatibility' },
              ].map((tab) => (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.tab,
                    selectedTab === tab.key && { borderBottomColor: currentTheme.colors.primary }
                  ]}
                  onPress={() => setSelectedTab(tab.key as any)}
                >
                  <Text style={[
                    styles.tabText,
                    { color: selectedTab === tab.key ? currentTheme.colors.primary : currentTheme.colors.text }
                  ]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <Divider style={{ backgroundColor: currentTheme.colors.border }} />

          {/* Tab Content */}
          {renderTabContent()}
        </ResponsiveContainer>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={[styles.bottomBar, { backgroundColor: currentTheme.colors.surface }]}>
        <View style={styles.totalContainer}>
          <Text style={[styles.totalLabel, { color: currentTheme.colors.text }]}>
            Total
          </Text>
          <Text style={[styles.totalPrice, { color: currentTheme.colors.primary }]}>
            ₹{(selectedPart.price * quantity).toLocaleString()}
          </Text>
        </View>

        <View style={styles.actionButtons}>
          <Button
            mode="outlined"
            onPress={handleAddToCart}
            disabled={!selectedPart.inStock}
            style={[styles.addToCartButton, { borderColor: currentTheme.colors.primary }]}
            labelStyle={{ color: currentTheme.colors.primary }}
          >
            Add to Cart
          </Button>
          
          <Button
            mode="contained"
            onPress={handleBuyNow}
            disabled={!selectedPart.inStock}
            style={[styles.buyNowButton, { backgroundColor: currentTheme.colors.primary }]}
          >
            Buy Now
          </Button>
        </View>
      </View>

      {/* Image Viewer Modal */}
      {selectedPart.images && (
        <ImageViewer
          images={selectedPart.images}
          visible={imageViewerVisible}
          initialIndex={selectedImageIndex}
          onClose={() => setImageViewerVisible(false)}
        />
      )}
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
  imageCarouselContainer: {
    position: 'relative',
  },
  carouselImage: {
    width,
    height: width * 0.8,
  },
  placeholderImage: {
    width,
    height: width * 0.8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageIndicators: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  productInfo: {
    padding: 16,
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  partNumber: {
    fontSize: 14,
    marginBottom: 12,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    marginRight: 12,
  },
  originalPrice: {
    fontSize: 18,
    textDecorationLine: 'line-through',
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  quantitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 20,
    minWidth: 30,
    textAlign: 'center',
  },
  tabsContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
  },
  tabContent: {
    padding: 16,
    minHeight: 200,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
  },
  featuresContainer: {
    marginTop: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    marginLeft: 12,
    flex: 1,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  specLabel: {
    fontSize: 14,
    flex: 1,
  },
  specValue: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  reviewCard: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  reviewText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewDate: {
    fontSize: 12,
  },
  compatibilityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
  },
  compatibilityText: {
    fontSize: 14,
    marginLeft: 12,
  },
  bottomBar: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 16,
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  addToCartButton: {
    flex: 1,
    borderRadius: 12,
  },
  buyNowButton: {
    flex: 1,
    borderRadius: 12,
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
  // Image Viewer Styles
  imageViewerContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
  },
  imageViewerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
  },
  imageCounter: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageViewerSlide: {
    width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: width * 0.9,
    height: height * 0.7,
  },
  imageViewerDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#FFFFFF',
  },
});

export default SparePartDetailScreen;