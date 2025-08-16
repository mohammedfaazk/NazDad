import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Dimensions,
  ViewStyle,
} from 'react-native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState } from '@/store';
import { lightTheme, darkTheme } from '@/constants/theme';

const { width } = Dimensions.get('window');

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  style?: ViewStyle;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  color,
  style,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;
  
  const spinnerColor = color || currentTheme.colors.primary;
  const spinnerSize = size === 'small' ? 20 : size === 'large' ? 40 : 30;

  return (
    <View style={[styles.spinnerContainer, style]}>
      <ActivityIndicator size={spinnerSize} color={spinnerColor} />
    </View>
  );
};

interface PulseLoadingProps {
  size?: number;
  color?: string;
  style?: ViewStyle;
}

export const PulseLoading: React.FC<PulseLoadingProps> = ({
  size = 60,
  color,
  style,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;
  
  const pulseColor = color || currentTheme.colors.primary;
  const pulse = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, [pulse]);

  return (
    <View style={[styles.pulseContainer, style]}>
      <Animated.View
        style={[
          styles.pulseCircle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: pulseColor,
            opacity: pulse,
          },
        ]}
      />
    </View>
  );
};

interface SkeletonLoadingProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonLoading: React.FC<SkeletonLoadingProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;
  
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      })
    );

    shimmerAnimation.start();

    return () => shimmerAnimation.stop();
  }, [shimmer]);

  const numericWidth = typeof width === 'number' ? width : 100; // fallback to 100 for string widths
  const translateX = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-numericWidth, numericWidth],
  });

  return (
    <View
      style={[
        styles.skeletonContainer,
        {
          width,
          height,
          borderRadius,
          backgroundColor: currentTheme.colors.borderLight,
        } as any,
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.skeletonShimmer,
          {
            transform: [{ translateX }],
            backgroundColor: currentTheme.colors.surface,
          },
        ]}
      />
    </View>
  );
};

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
  style?: ViewStyle;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  message = 'Loading...',
  style,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [visible, opacity]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.overlayContainer,
        {
          backgroundColor: currentTheme.colors.overlay,
          opacity,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.overlayContent,
          {
            backgroundColor: currentTheme.colors.surface,
            ...currentTheme.shadows.lg,
          },
        ]}
      >
        <ActivityIndicator
          size="large"
          color={currentTheme.colors.primary}
          style={styles.overlaySpinner}
        />
        <Text
          style={[
            styles.overlayMessage,
            currentTheme.commonStyles.bodyText,
            { color: currentTheme.colors.textPrimary },
          ] as any}
        >
          {message}
        </Text>
      </View>
    </Animated.View>
  );
};

interface ContentLoadingProps {
  lines?: number;
  showAvatar?: boolean;
  style?: ViewStyle;
}

export const ContentLoading: React.FC<ContentLoadingProps> = ({
  lines = 3,
  showAvatar = false,
  style,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  return (
    <View style={[styles.contentContainer, style]}>
      {showAvatar && (
        <SkeletonLoading
          width={50}
          height={50}
          borderRadius={25}
          style={styles.avatarSkeleton}
        />
      )}
      <View style={styles.textContainer}>
        {Array.from({ length: lines }, (_, index) => (
          <SkeletonLoading
            key={index}
            width={index === lines - 1 ? '70%' : '100%'}
            height={16}
            style={styles.lineSkeleton}
          />
        ))}
      </View>
    </View>
  );
};

interface CardLoadingProps {
  style?: ViewStyle;
}

export const CardLoading: React.FC<CardLoadingProps> = ({ style }) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  return (
    <View
      style={[
        styles.cardContainer,
        {
          backgroundColor: currentTheme.colors.surface,
          borderColor: currentTheme.colors.border,
          ...currentTheme.shadows.card,
        },
        style,
      ]}
    >
      <SkeletonLoading
        width="100%"
        height={120}
        borderRadius={8}
        style={styles.cardImageSkeleton}
      />
      <View style={styles.cardContent}>
        <SkeletonLoading width="80%" height={20} style={styles.cardTitleSkeleton} />
        <SkeletonLoading width="60%" height={16} style={styles.cardSubtitleSkeleton} />
        <View style={styles.cardFooter}>
          <SkeletonLoading width="40%" height={24} />
          <SkeletonLoading width="30%" height={32} borderRadius={16} />
        </View>
      </View>
    </View>
  );
};

interface ListLoadingProps {
  itemCount?: number;
  showAvatar?: boolean;
  style?: ViewStyle;
}

export const ListLoading: React.FC<ListLoadingProps> = ({
  itemCount = 5,
  showAvatar = false,
  style,
}) => {
  return (
    <View style={[styles.listContainer, style]}>
      {Array.from({ length: itemCount }, (_, index) => (
        <ContentLoading
          key={index}
          lines={2}
          showAvatar={showAvatar}
          style={styles.listItem}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  spinnerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  pulseContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  pulseCircle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  skeletonContainer: {
    overflow: 'hidden',
  },
  
  skeletonShimmer: {
    width: '50%',
    height: '100%',
    opacity: 0.5,
  },
  
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  
  overlayContent: {
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 200,
  },
  
  overlaySpinner: {
    marginBottom: 16,
  },
  
  overlayMessage: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
  },
  
  contentContainer: {
    flexDirection: 'row',
    padding: 16,
  },
  
  avatarSkeleton: {
    marginRight: 16,
  },
  
  textContainer: {
    flex: 1,
  },
  
  lineSkeleton: {
    marginBottom: 8,
  },
  
  cardContainer: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    margin: 8,
  },
  
  cardImageSkeleton: {
    marginBottom: 16,
  },
  
  cardContent: {
    flex: 1,
  },
  
  cardTitleSkeleton: {
    marginBottom: 8,
  },
  
  cardSubtitleSkeleton: {
    marginBottom: 16,
  },
  
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  listContainer: {
    flex: 1,
  },
  
  listItem: {
    marginBottom: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
});

export default {
  LoadingSpinner,
  PulseLoading,
  SkeletonLoading,
  LoadingOverlay,
  ContentLoading,
  CardLoading,
  ListLoading,
};