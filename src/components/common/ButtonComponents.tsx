import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  TouchableHighlight,
  Text,
  View,
  StyleSheet,
  Animated,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState } from '@/store';
import { lightTheme, darkTheme } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'warning';
type ButtonSize = 'small' | 'medium' | 'large';

interface BaseButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  testID?: string;
}

export const ModernButton: React.FC<BaseButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  textStyle,
  testID,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;
  
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const getButtonStyle = () => {
    const baseStyle = {
      ...currentTheme.commonStyles.button,
      ...getButtonSizeStyle(),
      ...getButtonVariantStyle(),
    };

    if (fullWidth) {
      (baseStyle as any).width = '100%';
    }

    if (disabled) {
      (baseStyle as any).opacity = 0.6;
    }

    return baseStyle;
  };

  const getButtonSizeStyle = () => {
    switch (size) {
      case 'small':
        return {
          height: 36,
          paddingHorizontal: currentTheme.spacing.md,
          borderRadius: currentTheme.borderRadius.md,
        };
      case 'large':
        return {
          height: 56,
          paddingHorizontal: currentTheme.spacing.xl,
          borderRadius: currentTheme.borderRadius.xl,
        };
      default:
        return {
          height: 48,
          paddingHorizontal: currentTheme.spacing.lg,
          borderRadius: currentTheme.borderRadius.lg,
        };
    }
  };

  const getButtonVariantStyle = () => {
    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: currentTheme.colors.backgroundSecondary,
          borderWidth: 1,
          borderColor: currentTheme.colors.border,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: currentTheme.colors.primary,
        };
      case 'danger':
        return {
          backgroundColor: currentTheme.colors.error,
          ...currentTheme.shadows.button,
        };
      case 'success':
        return {
          backgroundColor: currentTheme.colors.success,
          ...currentTheme.shadows.button,
        };
      case 'warning':
        return {
          backgroundColor: currentTheme.colors.warning,
          ...currentTheme.shadows.button,
        };
      default:
        return {
          backgroundColor: currentTheme.colors.primary,
          ...currentTheme.shadows.button,
        };
    }
  };

  const getTextStyle = () => {
    const baseTextStyle = {
      fontSize: size === 'small' ? 14 : size === 'large' ? 18 : 16,
      fontWeight: '600' as const,
    };

    switch (variant) {
      case 'secondary':
        return {
          ...baseTextStyle,
          color: currentTheme.colors.textPrimary,
        };
      case 'ghost':
        return {
          ...baseTextStyle,
          color: currentTheme.colors.primary,
        };
      default:
        return {
          ...baseTextStyle,
          color: currentTheme.colors.white,
        };
    }
  };

  const getIconSize = () => {
    return size === 'small' ? 16 : size === 'large' ? 24 : 20;
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    if (!disabled && !loading) {
      onPress();
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[getButtonStyle() as any, style]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.8}
        testID={testID}
      >
        <View style={styles.buttonContent}>
          {loading ? (
            <ActivityIndicator
              size="small"
              color={variant === 'secondary' || variant === 'ghost' 
                ? currentTheme.colors.primary 
                : currentTheme.colors.white
              }
            />
          ) : (
            <>
              {icon && iconPosition === 'left' && (
                <Icon
                  name={icon}
                  size={getIconSize()}
                  color={getTextStyle().color}
                  style={styles.leftIcon}
                />
              )}
              <Text style={[getTextStyle(), textStyle]}>{title}</Text>
              {icon && iconPosition === 'right' && (
                <Icon
                  name={icon}
                  size={getIconSize()}
                  color={getTextStyle().color}
                  style={styles.rightIcon}
                />
              )}
            </>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

interface GradientButtonProps extends Omit<BaseButtonProps, 'variant'> {
  gradientColors?: string[];
  gradientDirection?: 'horizontal' | 'vertical' | 'diagonal';
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  gradientColors,
  gradientDirection = 'horizontal',
  style,
  textStyle,
  testID,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  const defaultGradient = currentTheme.colors.gradients.primary;
  const colors = gradientColors || defaultGradient;

  const getGradientProps = () => {
    switch (gradientDirection) {
      case 'vertical':
        return { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } };
      case 'diagonal':
        return { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };
      default:
        return { start: { x: 0, y: 0 }, end: { x: 1, y: 0 } };
    }
  };

  const getButtonSizeStyle = () => {
    switch (size) {
      case 'small':
        return {
          height: 36,
          paddingHorizontal: currentTheme.spacing.md,
          borderRadius: currentTheme.borderRadius.md,
        };
      case 'large':
        return {
          height: 56,
          paddingHorizontal: currentTheme.spacing.xl,
          borderRadius: currentTheme.borderRadius.xl,
        };
      default:
        return {
          height: 48,
          paddingHorizontal: currentTheme.spacing.lg,
          borderRadius: currentTheme.borderRadius.lg,
        };
    }
  };

  const getIconSize = () => {
    return size === 'small' ? 16 : size === 'large' ? 24 : 20;
  };

  const getTextStyle = () => {
    return {
      fontSize: size === 'small' ? 14 : size === 'large' ? 18 : 16,
      fontWeight: '600' as const,
      color: currentTheme.colors.white,
    };
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    if (!disabled && !loading) {
      onPress();
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.8}
        testID={testID}
        style={[
          getButtonSizeStyle(),
          {
            width: fullWidth ? '100%' : undefined,
            opacity: disabled ? 0.6 : 1,
            ...currentTheme.shadows.button,
          },
          style,
        ]}
      >
        <View
          style={[
            styles.gradientContainer,
            getButtonSizeStyle(),
            {
              backgroundColor: colors[0] || currentTheme.colors.primary,
            },
          ]}
        >
          <View style={styles.buttonContent}>
            {loading ? (
              <ActivityIndicator size="small" color={currentTheme.colors.white} />
            ) : (
              <>
                {icon && iconPosition === 'left' && (
                  <Icon
                    name={icon}
                    size={getIconSize()}
                    color={currentTheme.colors.white}
                    style={styles.leftIcon}
                  />
                )}
                <Text style={[getTextStyle(), textStyle]}>{title}</Text>
                {icon && iconPosition === 'right' && (
                  <Icon
                    name={icon}
                    size={getIconSize()}
                    color={currentTheme.colors.white}
                    style={styles.rightIcon}
                  />
                )}
              </>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

interface IconButtonProps {
  icon: string;
  onPress: () => void;
  size?: ButtonSize;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
  badge?: number;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onPress,
  size = 'medium',
  variant = 'ghost',
  disabled = false,
  style,
  testID,
  badge,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;
  
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const getButtonSize = () => {
    switch (size) {
      case 'small':
        return 36;
      case 'large':
        return 56;
      default:
        return 48;
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'small':
        return 16;
      case 'large':
        return 28;
      default:
        return 24;
    }
  };

  const getButtonStyle = () => {
    const buttonSize = getButtonSize();
    const baseStyle = {
      width: buttonSize,
      height: buttonSize,
      borderRadius: buttonSize / 2,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
    };

    switch (variant) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: currentTheme.colors.primary,
          ...currentTheme.shadows.sm,
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: currentTheme.colors.backgroundSecondary,
          borderWidth: 1,
          borderColor: currentTheme.colors.border,
        };
      case 'danger':
        return {
          ...baseStyle,
          backgroundColor: currentTheme.colors.error,
          ...currentTheme.shadows.sm,
        };
      case 'success':
        return {
          ...baseStyle,
          backgroundColor: currentTheme.colors.success,
          ...currentTheme.shadows.sm,
        };
      default:
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
        };
    }
  };

  const getIconColor = () => {
    switch (variant) {
      case 'primary':
      case 'danger':
      case 'success':
        return currentTheme.colors.white;
      case 'secondary':
        return currentTheme.colors.textPrimary;
      default:
        return currentTheme.colors.primary;
    }
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    if (!disabled) {
      onPress();
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          getButtonStyle(),
          { opacity: disabled ? 0.6 : 1 },
          style,
        ]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        activeOpacity={0.8}
        testID={testID}
      >
        <Icon
          name={icon}
          size={getIconSize()}
          color={getIconColor()}
        />
        {badge && badge > 0 && (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: currentTheme.colors.error,
                borderColor: currentTheme.colors.surface,
              },
            ]}
          >
            <Text style={[styles.badgeText, { color: currentTheme.colors.white }]}>
              {badge > 99 ? '99+' : badge.toString()}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

interface FABProps {
  icon: string;
  onPress: () => void;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  variant?: 'primary' | 'secondary';
  size?: 'normal' | 'small' | 'large';
  style?: ViewStyle;
  testID?: string;
}

export const FloatingActionButton: React.FC<FABProps> = ({
  icon,
  onPress,
  position = 'bottom-right',
  variant = 'primary',
  size = 'normal',
  style,
  testID,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;
  
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const getFABSize = () => {
    switch (size) {
      case 'small':
        return 40;
      case 'large':
        return 72;
      default:
        return 56;
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'small':
        return 20;
      case 'large':
        return 32;
      default:
        return 24;
    }
  };

  const getPositionStyle = () => {
    const margin = 16;
    switch (position) {
      case 'bottom-left':
        return {
          position: 'absolute' as const,
          bottom: margin,
          left: margin,
        };
      case 'bottom-center':
        return {
          position: 'absolute' as const,
          bottom: margin,
          alignSelf: 'center',
        };
      default:
        return {
          position: 'absolute' as const,
          bottom: margin,
          right: margin,
        };
    }
  };

  const getFABStyle = () => {
    const fabSize = getFABSize();
    return {
      width: fabSize,
      height: fabSize,
      borderRadius: fabSize / 2,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      backgroundColor: variant === 'primary' 
        ? currentTheme.colors.primary 
        : currentTheme.colors.secondary,
      ...currentTheme.shadows.floating,
    };
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[getPositionStyle() as any, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={[getFABStyle(), style]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.8}
        testID={testID}
      >
        <Icon
          name={icon}
          size={getIconSize()}
          color={currentTheme.colors.white}
        />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  leftIcon: {
    marginRight: 8,
  },
  
  rightIcon: {
    marginLeft: 8,
  },
  
  gradientContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default {
  ModernButton,
  GradientButton,
  IconButton,
  FloatingActionButton,
};