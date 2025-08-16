import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ViewStyle,
} from 'react-native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button } from 'react-native-paper';

import { RootState } from '@/store';
import { lightTheme, darkTheme } from '@/constants/theme';

const { width, height } = Dimensions.get('window');

interface ErrorMessageProps {
  title?: string;
  message: string;
  icon?: string;
  actionTitle?: string;
  onAction?: () => void;
  style?: ViewStyle;
  compact?: boolean;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  title = 'Something went wrong',
  message,
  icon = 'alert-circle-outline',
  actionTitle,
  onAction,
  style,
  compact = false,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  return (
    <View style={[styles.container, compact && styles.compactContainer, style]}>
      <View
        style={[
          styles.errorCard,
          {
            backgroundColor: currentTheme.colors.surface,
            borderColor: currentTheme.colors.errorLight,
            ...currentTheme.shadows.card,
          },
        ]}
      >
        <View style={styles.iconContainer}>
          <Icon
            name={icon}
            size={compact ? 32 : 48}
            color={currentTheme.colors.error}
          />
        </View>
        
        <Text
          style={[
            compact ? styles.compactTitle : styles.title,
            { color: currentTheme.colors.textPrimary },
          ]}
        >
          {title}
        </Text>
        
        <Text
          style={[
            compact ? styles.compactMessage : styles.message,
            { color: currentTheme.colors.text },
          ]}
        >
          {message}
        </Text>
        
        {actionTitle && onAction && (
          <Button
            mode="contained"
            onPress={onAction}
            style={[
              styles.actionButton,
              { backgroundColor: currentTheme.colors.primary },
            ]}
            contentStyle={compact ? styles.compactButtonContent : styles.buttonContent}
            labelStyle={compact ? styles.compactButtonLabel : styles.buttonLabel}
          >
            {actionTitle}
          </Button>
        )}
      </View>
    </View>
  );
};

interface NetworkErrorProps {
  onRetry?: () => void;
  style?: ViewStyle;
}

export const NetworkError: React.FC<NetworkErrorProps> = ({
  onRetry,
  style,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  return (
    <ErrorMessage
      title="Connection Error"
      message="Please check your internet connection and try again."
      icon="wifi-off"
      actionTitle={onRetry ? "Try Again" : undefined}
      onAction={onRetry}
      style={style}
    />
  );
};

interface EmptyStateProps {
  title?: string;
  message: string;
  icon?: string;
  actionTitle?: string;
  onAction?: () => void;
  style?: ViewStyle;
  illustration?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Nothing here yet',
  message,
  icon = 'inbox-outline',
  actionTitle,
  onAction,
  style,
  illustration,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  return (
    <View style={[styles.emptyContainer, style]}>
      <View style={styles.emptyContent}>
        {illustration || (
          <View
            style={[
              styles.emptyIconContainer,
              { backgroundColor: currentTheme.colors.primaryAlpha },
            ]}
          >
            <Icon
              name={icon}
              size={64}
              color={currentTheme.colors.primary}
            />
          </View>
        )}
        
        <Text
          style={[
            styles.emptyTitle,
            { color: currentTheme.colors.textPrimary },
          ]}
        >
          {title}
        </Text>
        
        <Text
          style={[
            styles.emptyMessage,
            { color: currentTheme.colors.text },
          ]}
        >
          {message}
        </Text>
        
        {actionTitle && onAction && (
          <Button
            mode="contained"
            onPress={onAction}
            style={[
              styles.emptyActionButton,
              { backgroundColor: currentTheme.colors.primary },
            ]}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            {actionTitle}
          </Button>
        )}
      </View>
    </View>
  );
};

interface NotFoundProps {
  title?: string;
  message?: string;
  onGoBack?: () => void;
  style?: ViewStyle;
}

export const NotFound: React.FC<NotFoundProps> = ({
  title = '404 - Not Found',
  message = 'The page you are looking for does not exist.',
  onGoBack,
  style,
}) => {
  return (
    <EmptyState
      title={title}
      message={message}
      icon="file-search-outline"
      actionTitle={onGoBack ? "Go Back" : undefined}
      onAction={onGoBack}
      style={style}
    />
  );
};

interface NoSearchResultsProps {
  query: string;
  onClearSearch?: () => void;
  style?: ViewStyle;
}

export const NoSearchResults: React.FC<NoSearchResultsProps> = ({
  query,
  onClearSearch,
  style,
}) => {
  return (
    <EmptyState
      title="No results found"
      message={`We couldn't find any results for "${query}". Try adjusting your search.`}
      icon="magnify-remove-outline"
      actionTitle={onClearSearch ? "Clear Search" : undefined}
      onAction={onClearSearch}
      style={style}
    />
  );
};

interface MaintenanceModeProps {
  style?: ViewStyle;
}

export const MaintenanceMode: React.FC<MaintenanceModeProps> = ({ style }) => {
  return (
    <EmptyState
      title="Under Maintenance"
      message="We're currently performing some updates. Please check back soon."
      icon="wrench-outline"
      style={style}
    />
  );
};

interface OfflineIndicatorProps {
  onRetry?: () => void;
  style?: ViewStyle;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  onRetry,
  style,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  return (
    <View
      style={[
        styles.offlineContainer,
        {
          backgroundColor: currentTheme.colors.error,
        },
        style,
      ]}
    >
      <View style={styles.offlineContent}>
        <Icon name="wifi-off" size={20} color={currentTheme.colors.white} />
        <Text style={[styles.offlineText, { color: currentTheme.colors.white }]}>
          You're offline
        </Text>
        {onRetry && (
          <TouchableOpacity onPress={onRetry} style={styles.offlineRetry}>
            <Text style={[styles.offlineRetryText, { color: currentTheme.colors.white }]}>
              Retry
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

interface ErrorBoundaryFallbackProps {
  error: Error;
  resetError: () => void;
  style?: ViewStyle;
}

export const ErrorBoundaryFallback: React.FC<ErrorBoundaryFallbackProps> = ({
  error,
  resetError,
  style,
}) => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  return (
    <View style={[styles.boundaryContainer, style]}>
      <View style={styles.boundaryContent}>
        <Icon
          name="alert-octagon-outline"
          size={80}
          color={currentTheme.colors.error}
        />
        <Text
          style={[
            styles.boundaryTitle,
            { color: currentTheme.colors.textPrimary },
          ]}
        >
          Oops! Something went wrong
        </Text>
        <Text
          style={[
            styles.boundaryMessage,
            { color: currentTheme.colors.text },
          ]}
        >
          The app has encountered an unexpected error. Please try restarting the app.
        </Text>
        
        {__DEV__ && (
          <View
            style={[
              styles.errorDetails,
              {
                backgroundColor: currentTheme.colors.backgroundSecondary,
                borderColor: currentTheme.colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.errorDetailsTitle,
                { color: currentTheme.colors.textPrimary },
              ]}
            >
              Error Details:
            </Text>
            <Text
              style={[
                styles.errorDetailsText,
                { color: currentTheme.colors.text },
              ]}
            >
              {error.message}
            </Text>
          </View>
        )}
        
        <Button
          mode="contained"
          onPress={resetError}
          style={[
            styles.boundaryButton,
            { backgroundColor: currentTheme.colors.primary },
          ]}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
        >
          Try Again
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  
  compactContainer: {
    padding: 16,
  },
  
  errorCard: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    maxWidth: width - 40,
  },
  
  iconContainer: {
    marginBottom: 16,
  },
  
  title: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  
  compactTitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,
  },
  
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  
  compactMessage: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  
  actionButton: {
    borderRadius: 12,
    minWidth: 120,
  },
  
  buttonContent: {
    height: 48,
    paddingHorizontal: 24,
  },
  
  compactButtonContent: {
    height: 40,
    paddingHorizontal: 20,
  },
  
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  
  compactButtonLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  
  emptyContent: {
    alignItems: 'center',
    maxWidth: width - 64,
  },
  
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  
  emptyMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  
  emptyActionButton: {
    borderRadius: 12,
    minWidth: 160,
  },
  
  offlineContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  
  offlineContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  offlineText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    marginRight: 16,
  },
  
  offlineRetry: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  
  offlineRetryText: {
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  
  boundaryContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  
  boundaryContent: {
    alignItems: 'center',
    maxWidth: width - 64,
  },
  
  boundaryTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 12,
  },
  
  boundaryMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  
  errorDetails: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 24,
    width: '100%',
  },
  
  errorDetailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  
  errorDetailsText: {
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 16,
  },
  
  boundaryButton: {
    borderRadius: 12,
    minWidth: 160,
  },
});

export default {
  ErrorMessage,
  NetworkError,
  EmptyState,
  NotFound,
  NoSearchResults,
  MaintenanceMode,
  OfflineIndicator,
  ErrorBoundaryFallback,
};