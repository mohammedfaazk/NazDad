import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { PaperProvider } from 'react-native-paper';
import SplashScreen from 'react-native-splash-screen';

import { store } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import ErrorBoundary, { NetworkErrorBoundary } from './src/components/common/ErrorBoundary';
import { globalErrorHandler } from './src/utils/errorHandler';
import { notificationService } from './src/utils/notifications';

const App: React.FC = () => {
  useEffect(() => {
    // Initialize services
    const initializeApp = async () => {
      try {
        // Initialize error handler
        globalErrorHandler;

        // Initialize notification service
        await notificationService.initialize();

        // Hide splash screen
        SplashScreen.hide();
      } catch (error) {
        console.error('App initialization error:', error);
        SplashScreen.hide();
      }
    };

    initializeApp();
  }, []);

  return (
    <ErrorBoundary>
      <Provider store={store}>
        <PaperProvider>
          <NetworkErrorBoundary>
            <AppNavigator />
          </NetworkErrorBoundary>
        </PaperProvider>
      </Provider>
    </ErrorBoundary>
  );
};

export default App;