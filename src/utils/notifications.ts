import { Platform, Alert, Linking } from 'react-native';
import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NotificationData {
  title: string;
  body: string;
  data?: { [key: string]: string };
  type?: 'order' | 'promotion' | 'general';
  orderId?: string;
  productId?: string;
}

export interface NotificationSettings {
  push: boolean;
  email: boolean;
  sms: boolean;
  orderUpdates: boolean;
  promotions: boolean;
  newProducts: boolean;
}

class NotificationService {
  private isInitialized = false;
  private fcmToken: string | null = null;

  public async initialize(): Promise<void> {
    try {
      if (this.isInitialized) return;

      // Request permission for notifications
      const hasPermission = await this.requestNotificationPermission();
      
      if (!hasPermission) {
        console.log('Notification permission not granted');
        return;
      }

      // Get FCM token
      await this.getFCMToken();

      // Set up message handlers
      this.setupMessageHandlers();

      this.isInitialized = true;
      console.log('Notification service initialized successfully');
    } catch (error) {
      console.error('Error initializing notification service:', error);
    }
  }

  private async requestNotificationPermission(): Promise<boolean> {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        Alert.alert(
          'Notifications Disabled',
          'Enable notifications to get order updates and special offers.',
          [
            { text: 'Not Now', style: 'cancel' },
            { 
              text: 'Enable', 
              onPress: () => {
                if (Platform.OS === 'ios') {
                  Linking.openURL('app-settings:');
                } else {
                  Linking.openSettings();
                }
              }
            }
          ]
        );
      }

      return enabled;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  private async getFCMToken(): Promise<string | null> {
    try {
      const token = await messaging().getToken();
      this.fcmToken = token;
      
      // Store token for API calls
      await AsyncStorage.setItem('fcm_token', token);
      
      console.log('FCM Token:', token);
      return token;
    } catch (error) {
      console.error('Error getting FCM token:', error);
      return null;
    }
  }

  private setupMessageHandlers(): void {
    // Handle background messages
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      console.log('Message handled in the background!', remoteMessage);
      await this.processNotification(remoteMessage);
    });

    // Handle foreground messages
    messaging().onMessage(async (remoteMessage) => {
      console.log('A new FCM message arrived!', remoteMessage);
      await this.showInAppNotification(remoteMessage);
    });

    // Handle notification open events
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log('Notification caused app to open from background state:', remoteMessage);
      this.handleNotificationPress(remoteMessage);
    });

    // Check if app was opened from a notification
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          console.log('Notification caused app to open from quit state:', remoteMessage);
          this.handleNotificationPress(remoteMessage);
        }
      });
  }

  private async processNotification(
    remoteMessage: FirebaseMessagingTypes.RemoteMessage
  ): Promise<void> {
    try {
      // Store notification in local storage for history
      const notifications = await this.getStoredNotifications();
      const newNotification = {
        id: Date.now().toString(),
        title: remoteMessage.notification?.title || '',
        body: remoteMessage.notification?.body || '',
        data: remoteMessage.data || {},
        timestamp: Date.now(),
        read: false,
      };

      notifications.unshift(newNotification);
      
      // Keep only last 50 notifications
      const trimmedNotifications = notifications.slice(0, 50);
      
      await AsyncStorage.setItem('notifications', JSON.stringify(trimmedNotifications));
    } catch (error) {
      console.error('Error processing notification:', error);
    }
  }

  private async showInAppNotification(
    remoteMessage: FirebaseMessagingTypes.RemoteMessage
  ): Promise<void> {
    const title = remoteMessage.notification?.title || 'New Notification';
    const body = remoteMessage.notification?.body || '';

    Alert.alert(
      title,
      body,
      [
        { text: 'Dismiss', style: 'cancel' },
        { 
          text: 'View', 
          onPress: () => this.handleNotificationPress(remoteMessage)
        }
      ]
    );
  }

  private handleNotificationPress(
    remoteMessage: FirebaseMessagingTypes.RemoteMessage
  ): void {
    const data = remoteMessage.data;
    
    if (data?.type === 'order' && data?.orderId) {
      // Navigate to order detail screen
      console.log('Navigate to order:', data.orderId);
    } else if (data?.type === 'product' && data?.productId) {
      // Navigate to product detail screen
      console.log('Navigate to product:', data.productId);
    } else if (data?.type === 'promotion') {
      // Navigate to promotions or specific product category
      console.log('Navigate to promotion');
    }
  }

  public async getStoredNotifications(): Promise<any[]> {
    try {
      const stored = await AsyncStorage.getItem('notifications');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error getting stored notifications:', error);
      return [];
    }
  }

  public async markNotificationAsRead(notificationId: string): Promise<void> {
    try {
      const notifications = await this.getStoredNotifications();
      const updatedNotifications = notifications.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      );
      
      await AsyncStorage.setItem('notifications', JSON.stringify(updatedNotifications));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  public async clearAllNotifications(): Promise<void> {
    try {
      await AsyncStorage.removeItem('notifications');
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }

  public async getNotificationSettings(): Promise<NotificationSettings> {
    try {
      const stored = await AsyncStorage.getItem('notification_settings');
      const defaultSettings: NotificationSettings = {
        push: true,
        email: true,
        sms: false,
        orderUpdates: true,
        promotions: true,
        newProducts: false,
      };

      return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
    } catch (error) {
      console.error('Error getting notification settings:', error);
      return {
        push: true,
        email: true,
        sms: false,
        orderUpdates: true,
        promotions: true,
        newProducts: false,
      };
    }
  }

  public async updateNotificationSettings(settings: Partial<NotificationSettings>): Promise<void> {
    try {
      const currentSettings = await this.getNotificationSettings();
      const updatedSettings = { ...currentSettings, ...settings };
      
      await AsyncStorage.setItem('notification_settings', JSON.stringify(updatedSettings));
      
      // Update server-side preferences
      await this.syncSettingsWithServer(updatedSettings);
    } catch (error) {
      console.error('Error updating notification settings:', error);
    }
  }

  private async syncSettingsWithServer(settings: NotificationSettings): Promise<void> {
    try {
      // In a real implementation, send settings to your backend
      console.log('Syncing notification settings with server:', settings);
      
      // Example API call:
      // await api.post('/user/notification-settings', {
      //   fcmToken: this.fcmToken,
      //   settings
      // });
    } catch (error) {
      console.error('Error syncing settings with server:', error);
    }
  }

  // Send local notification (for testing or app-specific events)
  public async sendLocalNotification(notification: NotificationData): Promise<void> {
    try {
      // For local notifications, you might want to use a different library
      // like @react-native-async-storage/async-storage or react-native-push-notification
      
      console.log('Sending local notification:', notification);
      
      // Store as if it were received
      await this.processNotification({
        notification: {
          title: notification.title,
          body: notification.body,
        },
        data: notification.data || {},
      } as FirebaseMessagingTypes.RemoteMessage);
    } catch (error) {
      console.error('Error sending local notification:', error);
    }
  }

  // Subscribe to topic for targeted notifications
  public async subscribeToTopic(topic: string): Promise<void> {
    try {
      await messaging().subscribeToTopic(topic);
      console.log(`Subscribed to topic: ${topic}`);
    } catch (error) {
      console.error(`Error subscribing to topic ${topic}:`, error);
    }
  }

  public async unsubscribeFromTopic(topic: string): Promise<void> {
    try {
      await messaging().unsubscribeFromTopic(topic);
      console.log(`Unsubscribed from topic: ${topic}`);
    } catch (error) {
      console.error(`Error unsubscribing from topic ${topic}:`, error);
    }
  }

  // Get badge count for notifications
  public async getUnreadCount(): Promise<number> {
    try {
      const notifications = await this.getStoredNotifications();
      return notifications.filter(notification => !notification.read).length;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  public getCurrentFCMToken(): string | null {
    return this.fcmToken;
  }
}

export const notificationService = new NotificationService();