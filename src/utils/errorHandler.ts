import { Alert } from 'react-native';

import { ERROR_MESSAGES } from '@/constants/config';

export interface ErrorDetails {
  message: string;
  stack?: string;
  code?: string | number;
  statusCode?: number;
  url?: string;
  method?: string;
  timestamp: number;
  userId?: string;
  context?: Record<string, any>;
}

class GlobalErrorHandler {
  private static instance: GlobalErrorHandler;
  private errorQueue: ErrorDetails[] = [];
  private maxQueueSize = 50;

  private constructor() {
    this.setupGlobalErrorHandlers();
  }

  public static getInstance(): GlobalErrorHandler {
    if (!GlobalErrorHandler.instance) {
      GlobalErrorHandler.instance = new GlobalErrorHandler();
    }
    return GlobalErrorHandler.instance;
  }

  private setupGlobalErrorHandlers(): void {
    // Handle unhandled promise rejections
    const originalHandler = (global as any).ErrorUtils?.getGlobalHandler?.();
    
    (global as any).ErrorUtils?.setGlobalHandler?.((error: Error, isFatal?: boolean) => {
      this.handleError(error, {
        context: { isFatal, source: 'global' },
        severity: isFatal ? 'fatal' : 'error',
      });

      // Call original handler if it exists
      if (originalHandler) {
        originalHandler(error, isFatal);
      }
    });

    // Handle unhandled promise rejections (if Promise polyfill is available)
    if (global.Promise) {
      const originalRejectionHandler = Promise.prototype.catch;
      
      // Log unhandled rejections
      global.addEventListener?.('unhandledrejection', (event) => {
        this.handleError(new Error(`Unhandled Promise Rejection: ${event.reason}`), {
          context: { reason: event.reason, source: 'promise' },
          severity: 'warning',
        });
      });
    }

    // Network error handling
    this.setupNetworkErrorHandling();
  }

  private setupNetworkErrorHandling(): void {
    // Intercept fetch requests for global error handling
    const originalFetch = global.fetch;
    
    global.fetch = async (...args): Promise<Response> => {
      try {
        const response = await originalFetch(...args);
        
        // Log HTTP errors
        if (!response.ok) {
          this.handleNetworkError({
            url: args[0] as string,
            method: (args[1] as RequestInit)?.method || 'GET',
            statusCode: response.status,
            statusText: response.statusText,
          });
        }
        
        return response;
      } catch (error) {
        this.handleNetworkError({
          url: args[0] as string,
          method: (args[1] as RequestInit)?.method || 'GET',
          error: error as Error,
        });
        throw error;
      }
    };
  }

  public handleError(
    error: Error,
    options: {
      context?: Record<string, any>;
      severity?: 'low' | 'warning' | 'error' | 'fatal';
      showAlert?: boolean;
      userId?: string;
    } = {}
  ): void {
    const {
      context = {},
      severity = 'error',
      showAlert = false,
      userId,
    } = options;

    const errorDetails: ErrorDetails = {
      message: error.message,
      stack: error.stack,
      timestamp: Date.now(),
      userId,
      context: {
        ...context,
        severity,
      },
    };

    // Add to error queue
    this.addToErrorQueue(errorDetails);

    // Log to console in development
    if (__DEV__) {
      console.error('GlobalErrorHandler:', error, context);
    }

    // Send to Crashlytics
    this.sendToCrashlytics(error, errorDetails);

    // Show alert if requested
    if (showAlert) {
      this.showErrorAlert(error);
    }

    // Send to analytics
    this.sendToAnalytics(errorDetails);
  }

  public handleNetworkError(details: {
    url: string;
    method: string;
    statusCode?: number;
    statusText?: string;
    error?: Error;
  }): void {
    const { url, method, statusCode, statusText, error } = details;

    const errorMessage = error 
      ? `Network Error: ${error.message}`
      : `HTTP Error: ${statusCode} ${statusText}`;

    const errorDetails: ErrorDetails = {
      message: errorMessage,
      stack: error?.stack,
      code: statusCode,
      url,
      method,
      timestamp: Date.now(),
      context: {
        type: 'network',
        statusCode,
        statusText,
      },
    };

    this.addToErrorQueue(errorDetails);

    if (__DEV__) {
      console.error('Network Error:', errorDetails);
    }

    this.sendToCrashlytics(error || new Error(errorMessage), errorDetails);
    this.sendToAnalytics(errorDetails);
  }

  private addToErrorQueue(error: ErrorDetails): void {
    this.errorQueue.unshift(error);
    
    // Maintain queue size
    if (this.errorQueue.length > this.maxQueueSize) {
      this.errorQueue = this.errorQueue.slice(0, this.maxQueueSize);
    }
  }

  private sendToCrashlytics(error: Error, details: ErrorDetails): void {
    try {
      // Crashlytics integration removed - add your preferred crash reporting service here
      if (__DEV__) {
        console.log('Crash report would be sent:', {
          error: error.message,
          details,
        });
      }
    } catch (crashlyticsError) {
      console.error('Failed to send to crash reporting service:', crashlyticsError);
    }
  }

  private sendToAnalytics(details: ErrorDetails): void {
    try {
      // You can integrate with your analytics service here
      // For example, Firebase Analytics, Mixpanel, etc.
      
      if (__DEV__) {
        console.log('Analytics - Error:', {
          event: 'error_occurred',
          properties: {
            error_message: details.message,
            error_context: details.context,
            timestamp: details.timestamp,
          },
        });
      }
    } catch (analyticsError) {
      console.error('Failed to send to Analytics:', analyticsError);
    }
  }

  private showErrorAlert(error: Error): void {
    const errorMessage = this.getErrorMessage(error);
    
    Alert.alert(
      'Error',
      errorMessage,
      [
        { text: 'OK', style: 'default' },
        { 
          text: 'Report', 
          style: 'default',
          onPress: () => this.reportError(error),
        },
      ],
      { cancelable: true }
    );
  }

  private getErrorMessage(error: Error): string {
    // Network errors
    if (error.message.includes('Network')) {
      return ERROR_MESSAGES.network;
    }
    
    // Server errors
    if (error.message.includes('500') || error.message.includes('Server')) {
      return ERROR_MESSAGES.server;
    }
    
    // Authentication errors
    if (error.message.includes('401') || error.message.includes('Unauthorized')) {
      return ERROR_MESSAGES.unauthorized;
    }
    
    // Not found errors
    if (error.message.includes('404') || error.message.includes('Not Found')) {
      return ERROR_MESSAGES.notFound;
    }
    
    // Timeout errors
    if (error.message.includes('timeout')) {
      return ERROR_MESSAGES.timeout;
    }
    
    // Validation errors
    if (error.message.includes('validation') || error.message.includes('invalid')) {
      return ERROR_MESSAGES.validation;
    }
    
    // Default error
    return ERROR_MESSAGES.unknown;
  }

  private reportError(error: Error): void {
    // Implement error reporting functionality
    // This could open an email client, show a feedback form, etc.
    console.log('User requested to report error:', error.message);
    
    // Log user report for debugging
    if (__DEV__) {
      console.log('User reported error manually:', error.message);
    }
  }

  public getErrorQueue(): ErrorDetails[] {
    return [...this.errorQueue];
  }

  public clearErrorQueue(): void {
    this.errorQueue = [];
  }

  public getErrorStats(): {
    totalErrors: number;
    recentErrors: number;
    networkErrors: number;
    fatalErrors: number;
  } {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);

    const recentErrors = this.errorQueue.filter(error => error.timestamp > oneHourAgo);
    const networkErrors = this.errorQueue.filter(error => 
      error.context?.type === 'network' || error.url
    );
    const fatalErrors = this.errorQueue.filter(error => 
      error.context?.severity === 'fatal'
    );

    return {
      totalErrors: this.errorQueue.length,
      recentErrors: recentErrors.length,
      networkErrors: networkErrors.length,
      fatalErrors: fatalErrors.length,
    };
  }
}

// Export singleton instance
export const globalErrorHandler = GlobalErrorHandler.getInstance();

// Utility functions for easy usage
export const handleError = (error: Error, context?: Record<string, any>): void => {
  globalErrorHandler.handleError(error, { context });
};

export const handleErrorWithAlert = (error: Error, context?: Record<string, any>): void => {
  globalErrorHandler.handleError(error, { context, showAlert: true });
};

export const handleFatalError = (error: Error, context?: Record<string, any>): void => {
  globalErrorHandler.handleError(error, { 
    context, 
    severity: 'fatal', 
    showAlert: true 
  });
};

export default globalErrorHandler;