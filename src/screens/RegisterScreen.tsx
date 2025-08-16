import React, { useState } from 'react';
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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { TextInput, Button, Checkbox, Divider } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState, AppDispatch } from '@/store';
import { register } from '@/store/slices/authSlice';
import { lightTheme, darkTheme } from '@/constants/theme';
import ResponsiveContainer from '@/components/common/ResponsiveContainer';

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  
  const { loading, error, theme } = useSelector((state: RootState) => ({
    loading: state.auth.loading,
    error: state.auth.error,
    theme: state.ui.theme,
  }));
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // First name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }

    // Last name validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone validation
    const phoneRegex = /^[+]?[\d\s\-\(\)]{10,}$/;
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, and number';
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Terms validation
    if (!agreeToTerms) {
      newErrors.terms = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const result = await dispatch(register({
        name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
        email: formData.email.toLowerCase().trim(),
        phone: formData.phone.trim(),
        password: formData.password,
      })).unwrap();
      
      // Show success message
      Alert.alert(
        'Registration Successful',
        'Welcome to EZ Auto Parts! Please verify your email address.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message || 'Please try again.');
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    try {
      // TODO: Implement social login functionality
      console.log('Social login with', provider);
      Alert.alert('Social Login', 'Social login feature is not yet implemented.');
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <Icon name="arrow-left" size={24} color={currentTheme.colors.text} />
              </TouchableOpacity>
              <Text style={[styles.title, { color: currentTheme.colors.textPrimary }]}>
                Create Account
              </Text>
              <Text style={[styles.subtitle, { color: currentTheme.colors.text }]}>
                Join EZ Auto Parts today
              </Text>
            </View>

            {/* Registration Form */}
            <View style={styles.form}>
              {/* Name Fields */}
              <View style={styles.nameRow}>
                <View style={styles.nameField}>
                  <TextInput
                    label="First Name"
                    value={formData.firstName}
                    onChangeText={(text) => handleInputChange('firstName', text)}
                    autoCapitalize="words"
                    autoComplete="given-name"
                    error={!!errors.firstName}
                    mode="outlined"
                    style={styles.input}
                    theme={{
                      colors: {
                        primary: currentTheme.colors.primary,
                        background: currentTheme.colors.surface,
                      }
                    }}
                  />
                  {errors.firstName ? (
                    <Text style={[styles.errorText, { color: currentTheme.colors.error }]}>
                      {errors.firstName}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.nameField}>
                  <TextInput
                    label="Last Name"
                    value={formData.lastName}
                    onChangeText={(text) => handleInputChange('lastName', text)}
                    autoCapitalize="words"
                    autoComplete="family-name"
                    error={!!errors.lastName}
                    mode="outlined"
                    style={styles.input}
                    theme={{
                      colors: {
                        primary: currentTheme.colors.primary,
                        background: currentTheme.colors.surface,
                      }
                    }}
                  />
                  {errors.lastName ? (
                    <Text style={[styles.errorText, { color: currentTheme.colors.error }]}>
                      {errors.lastName}
                    </Text>
                  ) : null}
                </View>
              </View>

              {/* Email Field */}
              <TextInput
                label="Email"
                value={formData.email}
                onChangeText={(text) => handleInputChange('email', text)}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                error={!!errors.email}
                mode="outlined"
                style={styles.input}
                theme={{
                  colors: {
                    primary: currentTheme.colors.primary,
                    background: currentTheme.colors.surface,
                  }
                }}
                left={<TextInput.Icon icon="email" />}
              />
              {errors.email ? (
                <Text style={[styles.errorText, { color: currentTheme.colors.error }]}>
                  {errors.email}
                </Text>
              ) : null}

              {/* Phone Field */}
              <TextInput
                label="Phone Number"
                value={formData.phone}
                onChangeText={(text) => handleInputChange('phone', text)}
                keyboardType="phone-pad"
                autoComplete="tel"
                error={!!errors.phone}
                mode="outlined"
                style={styles.input}
                theme={{
                  colors: {
                    primary: currentTheme.colors.primary,
                    background: currentTheme.colors.surface,
                  }
                }}
                left={<TextInput.Icon icon="phone" />}
              />
              {errors.phone ? (
                <Text style={[styles.errorText, { color: currentTheme.colors.error }]}>
                  {errors.phone}
                </Text>
              ) : null}

              {/* Password Field */}
              <TextInput
                label="Password"
                value={formData.password}
                onChangeText={(text) => handleInputChange('password', text)}
                secureTextEntry={!showPassword}
                autoComplete="new-password"
                error={!!errors.password}
                mode="outlined"
                style={styles.input}
                theme={{
                  colors: {
                    primary: currentTheme.colors.primary,
                    background: currentTheme.colors.surface,
                  }
                }}
                left={<TextInput.Icon icon="lock" />}
                right={
                  <TextInput.Icon
                    icon={showPassword ? "eye-off" : "eye"}
                    onPress={() => setShowPassword(!showPassword)}
                  />
                }
              />
              {errors.password ? (
                <Text style={[styles.errorText, { color: currentTheme.colors.error }]}>
                  {errors.password}
                </Text>
              ) : null}

              {/* Confirm Password Field */}
              <TextInput
                label="Confirm Password"
                value={formData.confirmPassword}
                onChangeText={(text) => handleInputChange('confirmPassword', text)}
                secureTextEntry={!showConfirmPassword}
                autoComplete="new-password"
                error={!!errors.confirmPassword}
                mode="outlined"
                style={styles.input}
                theme={{
                  colors: {
                    primary: currentTheme.colors.primary,
                    background: currentTheme.colors.surface,
                  }
                }}
                left={<TextInput.Icon icon="lock-check" />}
                right={
                  <TextInput.Icon
                    icon={showConfirmPassword ? "eye-off" : "eye"}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  />
                }
              />
              {errors.confirmPassword ? (
                <Text style={[styles.errorText, { color: currentTheme.colors.error }]}>
                  {errors.confirmPassword}
                </Text>
              ) : null}

              {/* Terms and Conditions */}
              <View style={styles.termsContainer}>
                <Checkbox
                  status={agreeToTerms ? 'checked' : 'unchecked'}
                  onPress={() => {
                    setAgreeToTerms(!agreeToTerms);
                    if (errors.terms) {
                      setErrors(prev => ({ ...prev, terms: undefined }));
                    }
                  }}
                  color={currentTheme.colors.primary}
                />
                <Text style={[styles.termsText, { color: currentTheme.colors.text }]}>
                  I agree to the{' '}
                  <Text style={{ color: currentTheme.colors.primary, fontWeight: '600' }}>
                    Terms of Service
                  </Text>
                  {' '}and{' '}
                  <Text style={{ color: currentTheme.colors.primary, fontWeight: '600' }}>
                    Privacy Policy
                  </Text>
                </Text>
              </View>
              {errors.terms ? (
                <Text style={[styles.errorText, { color: currentTheme.colors.error }]}>
                  {errors.terms}
                </Text>
              ) : null}

              <Button
                mode="contained"
                onPress={handleRegister}
                loading={loading}
                disabled={loading}
                style={[styles.registerButton, { backgroundColor: currentTheme.colors.primary }]}
                contentStyle={styles.buttonContent}
                labelStyle={styles.buttonLabel}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </View>

            {/* Social Registration */}
            <View style={styles.socialSection}>
              <View style={styles.dividerContainer}>
                <Divider style={{ backgroundColor: currentTheme.colors.border, flex: 1 }} />
                <Text style={[styles.dividerText, { color: currentTheme.colors.text }]}>
                  Or register with
                </Text>
                <Divider style={{ backgroundColor: currentTheme.colors.border, flex: 1 }} />
              </View>

              <View style={styles.socialButtons}>
                <TouchableOpacity
                  style={[styles.socialButton, { borderColor: currentTheme.colors.border }]}
                  onPress={() => handleSocialLogin('google')}
                  disabled={loading}
                >
                  <Icon name="google" size={24} color="#DB4437" />
                  <Text style={[styles.socialButtonText, { color: currentTheme.colors.text }]}>
                    Google
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.socialButton, { borderColor: currentTheme.colors.border }]}
                  onPress={() => handleSocialLogin('facebook')}
                  disabled={loading}
                >
                  <Icon name="facebook" size={24} color="#4267B2" />
                  <Text style={[styles.socialButtonText, { color: currentTheme.colors.text }]}>
                    Facebook
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Sign In Link */}
            <View style={styles.signinSection}>
              <Text style={[styles.signinText, { color: currentTheme.colors.text }]}>
                Already have an account?{' '}
                <Text
                  style={{ color: currentTheme.colors.primary, fontWeight: '600' }}
                  onPress={() => navigation.navigate('Login')}
                >
                  Sign In
                </Text>
              </Text>
            </View>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    paddingTop: 20,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 20,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  form: {
    marginBottom: 32,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nameField: {
    flex: 1,
    marginRight: 8,
  },
  input: {
    marginBottom: 8,
  },
  errorText: {
    fontSize: 12,
    marginBottom: 16,
    marginLeft: 16,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 8,
  },
  registerButton: {
    borderRadius: 12,
  },
  buttonContent: {
    height: 56,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  socialSection: {
    marginBottom: 32,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dividerText: {
    fontSize: 14,
    marginHorizontal: 16,
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderWidth: 1,
    borderRadius: 12,
    marginHorizontal: 6,
  },
  socialButtonText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 12,
  },
  signinSection: {
    alignItems: 'center',
  },
  signinText: {
    fontSize: 16,
  },
});

export default RegisterScreen;