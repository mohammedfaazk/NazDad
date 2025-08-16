import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Share,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card,
  Avatar,
  Button,
  Switch,
  Divider,
  Portal,
  Modal,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState, AppDispatch } from '@/store';
import { logout } from '@/store/slices/authSlice';
import { setTheme, setNotificationSettings } from '@/store/slices/uiSlice';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';

interface ProfileOption {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  action: () => void;
  showArrow?: boolean;
  rightComponent?: React.ReactNode;
}

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  
  const { user, theme, notificationSettings } = useSelector((state: RootState) => ({
    user: state.auth.user,
    theme: state.ui.theme,
    notificationSettings: state.ui.notificationSettings,
  }));

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  const handleLogout = () => {
    setShowLogoutModal(false);
    dispatch(logout());
  };

  const handleThemeToggle = () => {
    dispatch(setTheme(theme === 'light' ? 'dark' : 'light'));
  };

  const handleNotificationToggle = (type: keyof typeof notificationSettings) => {
    dispatch(setNotificationSettings({
      ...notificationSettings,
      [type]: !notificationSettings[type]
    }));
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: 'Check out EZ Auto Parts - the best place to find genuine spare parts for your vehicle!',
        title: 'EZ Auto Parts',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleRateApp = () => {
    Alert.alert(
      'Rate EZ Auto Parts',
      'Would you like to rate our app on the store?',
      [
        { text: 'Not Now', style: 'cancel' },
        { text: 'Rate App', onPress: () => console.log('Redirect to app store') },
      ]
    );
  };

  const handleContactSupport = () => {
    Alert.alert(
      'Contact Support',
      'Choose how you would like to contact us:',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Email', onPress: () => console.log('Open email') },
        { text: 'Phone', onPress: () => console.log('Open phone') },
        { text: 'Chat', onPress: () => console.log('Open chat') },
      ]
    );
  };

  const profileSections: Array<{
    title: string;
    options: ProfileOption[];
  }> = [
    {
      title: 'Account',
      options: [
        {
          id: 'edit-profile',
          title: 'Edit Profile',
          subtitle: 'Update your personal information',
          icon: 'account-edit',
          action: () => Alert.alert('Edit Profile', 'Edit profile functionality will be implemented.'),
          showArrow: true,
        },
        {
          id: 'my-garage',
          title: 'My Garage',
          subtitle: 'Manage your vehicles',
          icon: 'garage',
          action: () => Alert.alert('My Garage', 'My garage functionality will be implemented.'),
          showArrow: true,
        },
        {
          id: 'addresses',
          title: 'Delivery Addresses',
          subtitle: 'Manage shipping addresses',
          icon: 'map-marker',
          action: () => Alert.alert('Addresses', 'Address management will be implemented.'),
          showArrow: true,
        },
        {
          id: 'payment-methods',
          title: 'Payment Methods',
          subtitle: 'Manage cards and payment options',
          icon: 'credit-card',
          action: () => Alert.alert('Payment Methods', 'Payment methods management will be implemented.'),
          showArrow: true,
        },
      ],
    },
    {
      title: 'Orders & Activity',
      options: [
        {
          id: 'orders',
          title: 'My Orders',
          subtitle: 'Track your orders and history',
          icon: 'package-variant',
          action: () => navigation.navigate('Orders'),
          showArrow: true,
        },
        {
          id: 'wishlist',
          title: 'Wishlist',
          subtitle: 'Your saved items',
          icon: 'heart',
          action: () => Alert.alert('Wishlist', 'Wishlist functionality will be implemented.'),
          showArrow: true,
        },
        {
          id: 'reviews',
          title: 'My Reviews',
          subtitle: 'Products you have reviewed',
          icon: 'star',
          action: () => Alert.alert('My Reviews', 'Reviews functionality will be implemented.'),
          showArrow: true,
        },
      ],
    },
    {
      title: 'Preferences',
      options: [
        {
          id: 'dark-mode',
          title: 'Dark Mode',
          subtitle: theme === 'light' ? 'Light theme active' : 'Dark theme active',
          icon: theme === 'light' ? 'weather-sunny' : 'weather-night',
          action: handleThemeToggle,
          rightComponent: (
            <Switch
              value={theme === 'dark'}
              onValueChange={handleThemeToggle}
              color={currentTheme.colors.primary}
            />
          ),
        },
        {
          id: 'push-notifications',
          title: 'Push Notifications',
          subtitle: 'Order updates and promotions',
          icon: 'bell',
          action: () => handleNotificationToggle('push'),
          rightComponent: (
            <Switch
              value={notificationSettings.push}
              onValueChange={() => handleNotificationToggle('push')}
              color={currentTheme.colors.primary}
            />
          ),
        },
        {
          id: 'email-notifications',
          title: 'Email Notifications',
          subtitle: 'Marketing and updates',
          icon: 'email',
          action: () => handleNotificationToggle('email'),
          rightComponent: (
            <Switch
              value={notificationSettings.email}
              onValueChange={() => handleNotificationToggle('email')}
              color={currentTheme.colors.primary}
            />
          ),
        },
      ],
    },
    {
      title: 'Support & Info',
      options: [
        {
          id: 'help',
          title: 'Help & FAQ',
          subtitle: 'Get answers to common questions',
          icon: 'help-circle',
          action: () => Alert.alert('Help & FAQ', 'Help section will be implemented.'),
          showArrow: true,
        },
        {
          id: 'contact',
          title: 'Contact Support',
          subtitle: 'Get help from our team',
          icon: 'headset',
          action: handleContactSupport,
          showArrow: true,
        },
        {
          id: 'share',
          title: 'Share App',
          subtitle: 'Tell your friends about us',
          icon: 'share-variant',
          action: handleShare,
          showArrow: true,
        },
        {
          id: 'rate',
          title: 'Rate App',
          subtitle: 'Rate us on the app store',
          icon: 'star-outline',
          action: handleRateApp,
          showArrow: true,
        },
      ],
    },
    {
      title: 'Legal',
      options: [
        {
          id: 'privacy',
          title: 'Privacy Policy',
          subtitle: 'How we handle your data',
          icon: 'shield-account',
          action: () => Alert.alert('Privacy Policy', 'Privacy policy will be implemented.'),
          showArrow: true,
        },
        {
          id: 'terms',
          title: 'Terms of Service',
          subtitle: 'Our terms and conditions',
          icon: 'file-document',
          action: () => Alert.alert('Terms of Service', 'Terms of service will be implemented.'),
          showArrow: true,
        },
        {
          id: 'about',
          title: 'About',
          subtitle: 'App version and info',
          icon: 'information',
          action: () => Alert.alert('About', 'About section will be implemented.'),
          showArrow: true,
        },
      ],
    },
  ];

  const renderProfileHeader = () => (
    <Card style={[styles.profileCard, { backgroundColor: currentTheme.colors.surface }]}>
      <View style={styles.profileHeader}>
        <Avatar.Text
          size={80}
          label={user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'U'}
          style={{ backgroundColor: currentTheme.colors.primary }}
        />
        
        <View style={styles.profileInfo}>
          <Text style={[styles.userName, { color: currentTheme.colors.textPrimary }]}>
            {user?.firstName && user?.lastName 
              ? `${user.firstName} ${user.lastName}`
              : 'Guest User'
            }
          </Text>
          
          {user?.email && (
            <Text style={[styles.userEmail, { color: currentTheme.colors.text }]}>
              {user.email}
            </Text>
          )}
          
          {user?.phone && (
            <Text style={[styles.userPhone, { color: currentTheme.colors.text }]}>
              {user.phone}
            </Text>
          )}
          
          <View style={styles.membershipBadge}>
            <Icon name="crown" size={16} color="#FFD700" />
            <Text style={[styles.membershipText, { color: currentTheme.colors.text }]}>
              Premium Member
            </Text>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => Alert.alert('Edit Profile', 'Edit profile functionality will be implemented.')}
        >
          <Icon name="pencil" size={20} color={currentTheme.colors.primary} />
        </TouchableOpacity>
      </View>
    </Card>
  );

  const renderProfileOption = (option: ProfileOption) => (
    <TouchableOpacity
      key={option.id}
      style={[styles.optionItem, { backgroundColor: currentTheme.colors.surface }]}
      onPress={option.action}
      activeOpacity={0.7}
    >
      <View style={styles.optionLeft}>
        <View style={[styles.optionIcon, { backgroundColor: currentTheme.colors.primary + '20' }]}>
          <Icon name={option.icon} size={24} color={currentTheme.colors.primary} />
        </View>
        
        <View style={styles.optionText}>
          <Text style={[styles.optionTitle, { color: currentTheme.colors.textPrimary }]}>
            {option.title}
          </Text>
          {option.subtitle && (
            <Text style={[styles.optionSubtitle, { color: currentTheme.colors.text }]}>
              {option.subtitle}
            </Text>
          )}
        </View>
      </View>
      
      <View style={styles.optionRight}>
        {option.rightComponent || (
          option.showArrow && (
            <Icon name="chevron-right" size={20} color={currentTheme.colors.text} />
          )
        )}
      </View>
    </TouchableOpacity>
  );

  const renderLogoutModal = () => (
    <Portal>
      <Modal
        visible={showLogoutModal}
        onDismiss={() => setShowLogoutModal(false)}
        contentContainerStyle={[styles.logoutModal, { backgroundColor: currentTheme.colors.surface }]}
      >
        <View style={styles.logoutContent}>
          <Icon name="logout" size={48} color={currentTheme.colors.error} />
          <Text style={[styles.logoutTitle, { color: currentTheme.colors.textPrimary }]}>
            Sign Out
          </Text>
          <Text style={[styles.logoutMessage, { color: currentTheme.colors.text }]}>
            Are you sure you want to sign out of your account?
          </Text>
          
          <View style={styles.logoutActions}>
            <Button
              mode="outlined"
              onPress={() => setShowLogoutModal(false)}
              style={[styles.cancelButton, { borderColor: currentTheme.colors.border }]}
              labelStyle={{ color: currentTheme.colors.text }}
            >
              Cancel
            </Button>
            
            <Button
              mode="contained"
              onPress={handleLogout}
              style={[styles.logoutButton, { backgroundColor: currentTheme.colors.error }]}
            >
              Sign Out
            </Button>
          </View>
        </View>
      </Modal>
    </Portal>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ResponsiveContainer>
          {/* Profile Header */}
          {renderProfileHeader()}

          {/* Profile Sections */}
          {profileSections.map((section, index) => (
            <View key={index} style={styles.section}>
              <Text style={[styles.sectionTitle, { color: currentTheme.colors.textPrimary }]}>
                {section.title}
              </Text>
              
              <Card style={[styles.sectionCard, { backgroundColor: currentTheme.colors.surface }]}>
                {section.options.map((option, optionIndex) => (
                  <View key={option.id}>
                    {renderProfileOption(option)}
                    {optionIndex < section.options.length - 1 && (
                      <Divider style={[styles.divider, { backgroundColor: currentTheme.colors.border }]} />
                    )}
                  </View>
                ))}
              </Card>
            </View>
          ))}

          {/* Logout Button */}
          <View style={styles.logoutSection}>
            <Button
              mode="outlined"
              onPress={() => setShowLogoutModal(true)}
              style={[styles.logoutButtonMain, { borderColor: currentTheme.colors.error }]}
              labelStyle={{ color: currentTheme.colors.error }}
              contentStyle={styles.logoutButtonContent}
              icon="logout"
            >
              Sign Out
            </Button>
          </View>

          {/* App Version */}
          <View style={styles.versionInfo}>
            <Text style={[styles.versionText, { color: currentTheme.colors.text }]}>
              EZ Auto Parts v1.0.0
            </Text>
            <Text style={[styles.buildText, { color: currentTheme.colors.text }]}>
              Build 2024.01.01
            </Text>
          </View>
        </ResponsiveContainer>
      </ScrollView>

      {/* Logout Confirmation Modal */}
      {renderLogoutModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileCard: {
    margin: 16,
    borderRadius: 16,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 14,
    marginBottom: 8,
  },
  membershipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  membershipText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    marginHorizontal: 16,
  },
  sectionCard: {
    marginHorizontal: 16,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  optionSubtitle: {
    fontSize: 12,
    lineHeight: 16,
  },
  optionRight: {
    marginLeft: 12,
  },
  divider: {
    marginLeft: 80,
    height: 1,
  },
  logoutSection: {
    marginHorizontal: 16,
    marginVertical: 24,
  },
  logoutButtonMain: {
    borderRadius: 12,
    borderWidth: 2,
  },
  logoutButtonContent: {
    height: 56,
  },
  versionInfo: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  versionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  buildText: {
    fontSize: 12,
    marginTop: 4,
  },
  // Logout Modal Styles
  logoutModal: {
    margin: 20,
    borderRadius: 16,
    padding: 24,
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  logoutContent: {
    alignItems: 'center',
  },
  logoutTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  logoutMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  logoutActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    borderRadius: 12,
  },
  logoutButton: {
    flex: 1,
    borderRadius: 12,
  },
});

export default ProfileScreen;