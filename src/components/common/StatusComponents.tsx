import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { lightTheme } from '@/constants/theme';

interface StatusBadgeProps {
  status: 'success' | 'error' | 'warning' | 'info';
  text: string;
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  text,
  size = 'medium',
  style,
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'success':
        return {
          backgroundColor: lightTheme.colors.success,
          icon: 'check-circle',
          color: lightTheme.colors.white,
        };
      case 'error':
        return {
          backgroundColor: lightTheme.colors.error,
          icon: 'alert-circle',
          color: lightTheme.colors.white,
        };
      case 'warning':
        return {
          backgroundColor: lightTheme.colors.warning,
          icon: 'alert',
          color: lightTheme.colors.text,
        };
      case 'info':
        return {
          backgroundColor: lightTheme.colors.info,
          icon: 'information',
          color: lightTheme.colors.white,
        };
    }
  };

  const config = getStatusConfig();
  const sizeConfig = {
    small: { fontSize: 12, padding: 4, iconSize: 12 },
    medium: { fontSize: 14, padding: 6, iconSize: 14 },
    large: { fontSize: 16, padding: 8, iconSize: 16 },
  };

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.backgroundColor,
          paddingHorizontal: sizeConfig[size].padding * 2,
          paddingVertical: sizeConfig[size].padding,
        },
        style,
      ]}
    >
      <Icon
        name={config.icon}
        size={sizeConfig[size].iconSize}
        color={config.color}
        style={styles.icon}
      />
      <Text
        style={[
          styles.text,
          {
            fontSize: sizeConfig[size].fontSize,
            color: config.color,
          },
        ]}
      >
        {text}
      </Text>
    </View>
  );
};

interface ProgressBarProps {
  progress: number; // 0-100
  height?: number;
  color?: string;
  backgroundColor?: string;
  showPercentage?: boolean;
  style?: ViewStyle;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 8,
  color = lightTheme.colors.primary,
  backgroundColor = lightTheme.colors.background,
  showPercentage = false,
  style,
}) => {
  const clampedProgress = Math.max(0, Math.min(100, progress));

  return (
    <View style={[styles.progressContainer, style]}>
      <View
        style={[
          styles.progressBackground,
          {
            height,
            backgroundColor,
          },
        ]}
      >
        <View
          style={[
            styles.progressFill,
            {
              width: `${clampedProgress}%`,
              height,
              backgroundColor: color,
            },
          ]}
        />
      </View>
      {showPercentage && (
        <Text style={styles.progressText}>{Math.round(clampedProgress)}%</Text>
      )}
    </View>
  );
};

interface NotificationDotProps {
  count?: number;
  maxCount?: number;
  size?: number;
  color?: string;
  style?: ViewStyle;
}

export const NotificationDot: React.FC<NotificationDotProps> = ({
  count,
  maxCount = 99,
  size = 20,
  color = lightTheme.colors.error,
  style,
}) => {
  if (!count || count <= 0) return null;

  const displayCount = count > maxCount ? `${maxCount}+` : count.toString();

  return (
    <View
      style={[
        styles.notificationDot,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        style,
      ]}
    >
      <Text style={[styles.notificationText, { fontSize: size * 0.6 }]}>
        {displayCount}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontWeight: '600',
  },
  progressContainer: {
    alignItems: 'center',
  },
  progressBackground: {
    borderRadius: 4,
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    borderRadius: 4,
  },
  progressText: {
    marginTop: 4,
    fontSize: 12,
    color: lightTheme.colors.textSecondary,
  },
  notificationDot: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: -8,
    right: -8,
  },
  notificationText: {
    color: lightTheme.colors.white,
    fontWeight: 'bold',
  },
});

export default {
  StatusBadge,
  ProgressBar,
  NotificationDot,
};