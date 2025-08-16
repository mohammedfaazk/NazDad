import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState } from '@/store';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';

const AuthScreen: React.FC = () => {
  const navigation = useNavigation();
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <StatusBar
        barStyle={theme === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={currentTheme.colors.background}
      />
      
      <ResponsiveContainer style={styles.content}>
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View style={[styles.logoContainer, { backgroundColor: currentTheme.colors.primary }]}>
            <Icon name="car-wrench" size={60} color="#FFFFFF" />
          </View>
          <Text style={[styles.appName, { color: currentTheme.colors.textPrimary }]}>
            EZ Auto Parts
          </Text>
          <Text style={[styles.tagline, { color: currentTheme.colors.text }]}>
            Find the right parts for your vehicle
          </Text>
        </View>

        {/* Features Section */}
        <View style={styles.featuresSection}>
          <View style={styles.feature}>
            <Icon name="car-multiple" size={24} color={currentTheme.colors.primary} />
            <Text style={[styles.featureText, { color: currentTheme.colors.text }]}>
              Browse thousands of auto parts
            </Text>
          </View>
          <View style={styles.feature}>
            <Icon name="shield-check" size={24} color={currentTheme.colors.primary} />
            <Text style={[styles.featureText, { color: currentTheme.colors.text }]}>
              Genuine & quality assured parts
            </Text>
          </View>
          <View style={styles.feature}>
            <Icon name="truck-delivery" size={24} color={currentTheme.colors.primary} />
            <Text style={[styles.featureText, { color: currentTheme.colors.text }]}>
              Fast & reliable delivery
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: currentTheme.colors.primary }]}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Sign In</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.secondaryButton,
              {
                borderColor: currentTheme.colors.primary,
                backgroundColor: 'transparent',
              }
            ]}
            onPress={() => navigation.navigate('Register')}
            activeOpacity={0.8}
          >
            <Text style={[styles.secondaryButtonText, { color: currentTheme.colors.primary }]}>
              Create Account
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipButton}
            onPress={() => {
              // TODO: Implement guest mode functionality
              Alert.alert('Guest Mode', 'Guest mode functionality will be implemented in future updates.');
            }}
            activeOpacity={0.8}
          >
            <Text style={[styles.skipButtonText, { color: currentTheme.colors.text }]}>
              Continue as Guest
            </Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: currentTheme.colors.text }]}>
            By continuing, you agree to our{' '}
            <Text style={{ color: currentTheme.colors.primary }}>Terms of Service</Text>
            {' '}and{' '}
            <Text style={{ color: currentTheme.colors.primary }}>Privacy Policy</Text>
          </Text>
        </View>
      </ResponsiveContainer>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginTop: 60,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  featuresSection: {
    paddingHorizontal: 20,
    marginVertical: 40,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  featureText: {
    fontSize: 16,
    marginLeft: 16,
    flex: 1,
  },
  actionsSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  primaryButton: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  secondaryButton: {
    height: 56,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
  },
  skipButton: {
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default AuthScreen;