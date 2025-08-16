import React, { Component, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Button } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state to trigger the error UI
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Log error to state for display
    this.setState({
      error,
      errorInfo,
    });

    // Log to crash reporting service if available
    if (__DEV__) {
      console.log('ErrorBoundary crash report:', {
        component: errorInfo.componentStack?.split('\n')[1] || 'Unknown',
        errorMessage: error.message,
        errorStack: error.stack || 'No stack trace',
      });
    }

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  handleReportError = (): void => {
    const { error, errorInfo } = this.state;
    if (!error) return;

    // You can implement your error reporting logic here
    // For example, send to your backend, show a feedback form, etc.
    console.log('Reporting error:', {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo?.componentStack,
    });

    // Log user report for debugging
    if (__DEV__) {
      console.log('User reported error from ErrorBoundary');
    }
  };

  render(): ReactNode {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <View style={styles.container}>
          <View style={styles.errorContainer}>
            <Icon name="alert-circle-outline" size={64} color="#f44336" />
            
            <Text style={styles.title}>Oops! Something went wrong</Text>
            
            <Text style={styles.subtitle}>
              We're sorry for the inconvenience. The app encountered an unexpected error.
            </Text>

            {__DEV__ && this.state.error && (
              <View style={styles.errorDetails}>
                <Text style={styles.errorTitle}>Error Details (Debug Mode):</Text>
                <Text style={styles.errorMessage}>{this.state.error.message}</Text>
                {this.state.error.stack && (
                  <Text style={styles.errorStack} numberOfLines={10}>
                    {this.state.error.stack}
                  </Text>
                )}
              </View>
            )}

            <View style={styles.buttonContainer}>
              <Button
                mode="contained"
                onPress={this.handleRetry}
                style={styles.retryButton}
                icon="refresh"
              >
                Try Again
              </Button>

              <Button
                mode="outlined"
                onPress={this.handleReportError}
                style={styles.reportButton}
                icon="bug-outline"
              >
                Report Issue
              </Button>
            </View>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

// Hook version for functional components
export const useErrorHandler = () => {
  const handleError = (error: Error, errorInfo?: any) => {
    console.error('Error caught by useErrorHandler:', error);
    
    // Log to crash reporting service if available
    if (__DEV__) {
      console.log('useErrorHandler crash report:', {
        error: error.message,
        errorInfo: errorInfo ? JSON.stringify(errorInfo) : undefined,
      });
    }
  };

  return { handleError };
};

// Network Error Boundary Component
export class NetworkErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Only catch network-related errors
    if (error.message.includes('Network') || error.message.includes('fetch')) {
      return { hasError: true, error };
    }
    // Re-throw other errors to be caught by parent error boundaries
    throw error;
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    if (error.message.includes('Network') || error.message.includes('fetch')) {
      console.error('NetworkErrorBoundary caught a network error:', error);
      
      this.setState({ error, errorInfo });

      // Log to crash reporting service if available
      if (__DEV__) {
        console.log('NetworkErrorBoundary crash report:', {
          errorType: 'network',
          component: 'NetworkErrorBoundary',
          error: error.message,
        });
      }
    }
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <View style={styles.errorContainer}>
            <Icon name="wifi-off" size={64} color="#ff9800" />
            
            <Text style={styles.title}>Connection Problem</Text>
            
            <Text style={styles.subtitle}>
              Please check your internet connection and try again.
            </Text>

            <Button
              mode="contained"
              onPress={this.handleRetry}
              style={styles.retryButton}
              icon="refresh"
            >
              Try Again
            </Button>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  errorContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    maxWidth: 400,
    width: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  errorDetails: {
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
    width: '100%',
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#d32f2f',
    marginBottom: 8,
    fontFamily: 'monospace',
  },
  errorStack: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'monospace',
    lineHeight: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  retryButton: {
    flex: 1,
  },
  reportButton: {
    flex: 1,
  },
});

export default ErrorBoundary;