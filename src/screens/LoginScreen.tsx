import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { TextInput, Button, ActivityIndicator, Divider } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Import our new components
import { ModernButton, GradientButton } from '@/components/common/ButtonComponents';
import { LoadingOverlay } from '@/components/common/LoadingComponents';

import { RootState, AppDispatch } from '@/store';
import { login } from '@/store/slices/authSlice';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';

const { width, height } = Dimensions.get('window');

const LoginScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  
  const { loading, error, theme } = useSelector((state: RootState) => ({
    loading: state.auth.loading,
    error: state.auth.error,
    theme: state.ui.theme,
  }));
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoAnim = useRef(new Animated.Value(0)).current;

  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  useEffect(() => {
    // Start animations when component mounts
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        delay: 200,
        useNativeDriver: true,
      }),
      Animated.spring(logoAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        delay: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError('Email is required');
      return false;
    }
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  };

  const validatePassword = (password: string): boolean => {
    if (!password) {
      setPasswordError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return false;
    }
    setPasswordError('');
    return true;
  };

  const handleLogin = async () => {
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    try {
      const result = await dispatch(login({ email, password })).unwrap();
      // Navigation will be handled by AppNavigator based on auth state
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Please check your credentials and try again.');
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    try {
      // TODO: Implement social login functionality
      console.log('Social login with', provider);
      Alert.alert('Social Login', 'Social login feature is not yet implemented.');
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Something went wrong. Please try again.');
    }
  };

  const handleForgotPassword = () => {
    if (!email) {
      Alert.alert('Email Required', 'Please enter your email address first.');
      return;
    }
    if (!validateEmail(email)) {
      return;
    }
    
    // Navigate to forgot password screen or show modal
    Alert.alert(
      'Reset Password',
      'Password reset instructions will be sent to your email.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send', 
          onPress: () => {
            // Dispatch forgot password action
            console.log('Sending password reset to:', email);
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <StatusBar
        barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={currentTheme.colors.background}
      />
      
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Background */}
        <View style={styles.backgroundGradient}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <ResponsiveContainer>
              {/* Enhanced Header */}
              <Animated.View
                style={[
                  styles.header,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                  },
                ]}
              >
                <TouchableOpacity
                  style={[
                    styles.backButton,
                    {
                      backgroundColor: currentTheme.colors.surface,
                      ...currentTheme.shadows.sm,
                    },
                  ]}
                  onPress={() => navigation.goBack()}
                >
                  <Icon name="arrow-left" size={20} color={currentTheme.colors.textPrimary} />
                </TouchableOpacity>
                
                {/* App Logo/Brand */}
                <Animated.View
                  style={[
                    styles.brandContainer,
                    {
                      transform: [{ scale: logoAnim }],
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.logoContainer,
                      {
                        backgroundColor: currentTheme.colors.primary,
                        ...currentTheme.shadows.lg,
                      },
                    ]}
                  >
                    <Icon name="car-wrench" size={32} color={currentTheme.colors.white} />
                  </View>
                  <Text
                    style={[
                      styles.brandName,
                      currentTheme.commonStyles.headingMD,
                      { color: currentTheme.colors.textPrimary },
                    ]}
                  >
                    eAutoSpares
                  </Text>
                </Animated.View>
                
                <Text
                  style={[
                    styles.title,
                    currentTheme.commonStyles.headingLG,
                    { color: currentTheme.colors.textPrimary },
                  ]}
                >
                  Welcome Back! 👋
                </Text>
                <Text
                  style={[
                    styles.subtitle,
                    currentTheme.commonStyles.bodyLarge,
                    { color: currentTheme.colors.textSecondary },
                  ]}
                >
                  Sign in to access your account and continue shopping
                </Text>
              </Animated.View>

              {/* Enhanced Login Form */}
              <Animated.View
                style={[
                  styles.form,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                  },
                ]}
              >
                <View
                  style={[
                    styles.formCard,
                    {
                      backgroundColor: currentTheme.colors.surface,
                      borderColor: currentTheme.colors.borderLight,
                      ...currentTheme.shadows.lg,
                    },
                  ]}
                >
                  {/* Email Input */}
                  <View style={styles.inputContainer}>
                    <Text
                      style={[
                        styles.inputLabel,
                        currentTheme.commonStyles.bodyText,
                        { color: currentTheme.colors.textPrimary },
                      ]}
                    >
                      Email Address
                    </Text>
                    <View
                      style={[
                        styles.inputWrapper,
                        {
                          borderColor: emailError
                            ? currentTheme.colors.error
                            : currentTheme.colors.border,
                          backgroundColor: currentTheme.colors.backgroundSecondary,
                        },
                      ]}
                    >
                      <Icon
                        name="email-outline"
                        size={20}
                        color={currentTheme.colors.textSecondary}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        value={email}
                        onChangeText={(text) => {
                          setEmail(text);
                          if (emailError) validateEmail(text);
                        }}
                        onBlur={() => validateEmail(email)}
                        placeholder="Enter your email"
                        placeholderTextColor={currentTheme.colors.textSecondary}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoComplete="email"
                        style={[
                          styles.textInput,
                          currentTheme.commonStyles.bodyText,
                          { color: currentTheme.colors.textPrimary },
                        ]}
                      />
                    </View>
                    {emailError ? (
                      <Text style={[styles.errorText, { color: currentTheme.colors.error }]}>
                        {emailError}
                      </Text>
                    ) : null}
                  </View>

                  {/* Password Input */}
                  <View style={styles.inputContainer}>
                    <Text
                      style={[
                        styles.inputLabel,
                        currentTheme.commonStyles.bodyText,
                        { color: currentTheme.colors.textPrimary },
                      ]}
                    >
                      Password
                    </Text>
                    <View
                      style={[
                        styles.inputWrapper,
                        {
                          borderColor: passwordError
                            ? currentTheme.colors.error
                            : currentTheme.colors.border,
                          backgroundColor: currentTheme.colors.backgroundSecondary,
                        },
                      ]}
                    >
                      <Icon
                        name="lock-outline"
                        size={20}
                        color={currentTheme.colors.textSecondary}
                        style={styles.inputIcon}
                      />
                      <TextInput
                        value={password}
                        onChangeText={(text) => {
                          setPassword(text);
                          if (passwordError) validatePassword(text);
                        }}
                        onBlur={() => validatePassword(password)}
                        placeholder="Enter your password"
                        placeholderTextColor={currentTheme.colors.textSecondary}
                        secureTextEntry={!showPassword}
                        autoComplete="password"
                        style={[
                          styles.textInput,
                          currentTheme.commonStyles.bodyText,
                          { color: currentTheme.colors.textPrimary },
                        ]}
                      />
                      <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                        style={styles.passwordToggle}
                      >
                        <Icon
                          name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={20}
                          color={currentTheme.colors.textSecondary}
                        />
                      </TouchableOpacity>
                    </View>
                    {passwordError ? (
                      <Text style={[styles.errorText, { color: currentTheme.colors.error }]}>
                        {passwordError}
                      </Text>
                    ) : null}
                  </View>

                  {/* Remember Me & Forgot Password */}
                  <View style={styles.formOptions}>
                    <TouchableOpacity
                      style={styles.rememberMeContainer}
                      onPress={() => setRememberMe(!rememberMe)}
                    >
                      <Icon
                        name={rememberMe ? 'checkbox-marked' : 'checkbox-blank-outline'}
                        size={20}
                        color={currentTheme.colors.primary}
                      />
                      <Text
                        style={[
                          styles.rememberMeText,
                          currentTheme.commonStyles.bodySmall,
                          { color: currentTheme.colors.textSecondary },
                        ]}
                      >
                        Remember me
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity onPress={handleForgotPassword}>
                      <Text
                        style={[
                          styles.forgotPasswordText,
                          currentTheme.commonStyles.bodySmall,
                          { color: currentTheme.colors.primary },
                        ]}
                      >
                        Forgot Password?
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Enhanced Login Button */}
                  <GradientButton
                    title={loading ? 'Signing In...' : 'Sign In'}
                    onPress={handleLogin}
                    loading={loading}
                    disabled={loading}
                    fullWidth
                    size="large"
                    gradientColors={currentTheme.colors.gradients.primary}
                    style={styles.loginButton}
                  />
                </View>
              </Animated.View>

              {/* Enhanced Social Login */}
              <Animated.View
                style={[
                  styles.socialSection,
                  {
                    opacity: fadeAnim,
                  },
                ]}
              >
                <View style={styles.dividerContainer}>
                  <View
                    style={[
                      styles.dividerLine,
                      { backgroundColor: currentTheme.colors.border },
                    ]}
                  />
                  <Text
                    style={[
                      styles.dividerText,
                      currentTheme.commonStyles.bodySmall,
                      { color: currentTheme.colors.textSecondary },
                    ]}
                  >
                    Or continue with
                  </Text>
                  <View
                    style={[
                      styles.dividerLine,
                      { backgroundColor: currentTheme.colors.border },
                    ]}
                  />
                </View>

                <View style={styles.socialButtons}>
                  <TouchableOpacity
                    style={[
                      styles.socialButton,
                      {
                        backgroundColor: currentTheme.colors.surface,
                        borderColor: currentTheme.colors.border,
                        ...currentTheme.shadows.sm,
                      },
                    ]}
                    onPress={() => handleSocialLogin('google')}
                    disabled={loading}
                    activeOpacity={0.8}
                  >
                    <Icon name="google" size={20} color="#DB4437" />
                    <Text
                      style={[
                        styles.socialButtonText,
                        currentTheme.commonStyles.bodyText,
                        { color: currentTheme.colors.textPrimary },
                      ]}
                    >
                      Google
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.socialButton,
                      {
                        backgroundColor: currentTheme.colors.surface,
                        borderColor: currentTheme.colors.border,
                        ...currentTheme.shadows.sm,
                      },
                    ]}
                    onPress={() => handleSocialLogin('facebook')}
                    disabled={loading}
                    activeOpacity={0.8}
                  >
                    <Icon name="facebook" size={20} color="#4267B2" />
                    <Text
                      style={[
                        styles.socialButtonText,
                        currentTheme.commonStyles.bodyText,
                        { color: currentTheme.colors.textPrimary },
                      ]}
                    >
                      Facebook
                    </Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>

              {/* Enhanced Sign Up Link */}
              <Animated.View
                style={[
                  styles.signupSection,
                  {
                    opacity: fadeAnim,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.signupText,
                    currentTheme.commonStyles.bodyText,
                    { color: currentTheme.colors.textSecondary },
                  ]}
                >
                  Don't have an account?{' '}
                  <Text
                    style={[
                      styles.signupLink,
                      {
                        color: currentTheme.colors.primary,
                        fontWeight: '600' as const,
                      },
                    ]}
                    onPress={() => navigation.navigate('Register')}
                  >
                    Sign Up
                  </Text>
                </Text>
              </Animated.View>
            </ResponsiveContainer>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
      
      {/* Loading Overlay */}
      <LoadingOverlay
        visible={loading}
        message="Signing you in..."
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  backgroundGradient: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  
  keyboardView: {
    flex: 1,
  },
  
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 20,
    paddingHorizontal: 0,
  },
  
  header: {
    alignItems: 'center',
    marginBottom: 40,
    paddingTop: 20,
    paddingHorizontal: 24,
  },
  
  backButton: {
    position: 'absolute',
    left: 24,
    top: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  brandContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  
  logoContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  
  brandName: {
    letterSpacing: 0.5,
  },
  
  title: {
    textAlign: 'center',
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  
  subtitle: {
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  form: {
    marginBottom: 32,
    paddingHorizontal: 24,
  },
  
  formCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
  },
  
  inputContainer: {
    marginBottom: 20,
  },
  
  inputLabel: {
    marginBottom: 8,
    fontWeight: '600' as const,
  },
  
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
  },
  
  inputIcon: {
    marginRight: 12,
  },
  
  textInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  
  passwordToggle: {
    padding: 4,
  },
  
  errorText: {
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  
  formOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  rememberMeText: {
    marginLeft: 8,
  },
  
  forgotPasswordText: {
    fontWeight: '600' as const,
  },
  
  loginButton: {
    borderRadius: 16,
  },
  socialSection: {
    marginBottom: 32,
    paddingHorizontal: 24,
  },
  
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  
  dividerLine: {
    flex: 1,
    height: 1,
  },
  
  dividerText: {
    marginHorizontal: 16,
    fontWeight: '500' as const,
  },
  
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderWidth: 1,
    borderRadius: 16,
  },
  
  socialButtonText: {
    fontWeight: '600' as const,
    marginLeft: 8,
  },
  signupSection: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  
  signupText: {
    textAlign: 'center',
    lineHeight: 22,
  },
  
  signupLink: {
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;