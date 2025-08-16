import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

/**
 * Security utilities for React Native application
 */

// Secure storage utilities
export class SecureStorage {
  private static readonly PREFIX = '@eAutoSpares_';
  private static readonly ENCRYPTION_KEY = 'eAutoSpares_2024_SecureKey';

  // Simple encryption/decryption (for production, use react-native-keychain)
  private static encrypt(text: string): string {
    try {
      // In production, use proper encryption like react-native-keychain
      // This is a simple obfuscation for demo purposes
      return Buffer.from(text, 'utf8').toString('base64');
    } catch (error) {
      console.error('Encryption failed:', error);
      return text;
    }
  }

  private static decrypt(encryptedText: string): string {
    try {
      return Buffer.from(encryptedText, 'base64').toString('utf8');
    } catch (error) {
      console.error('Decryption failed:', error);
      return encryptedText;
    }
  }

  static async setSecureItem(key: string, value: string): Promise<void> {
    try {
      const encryptedValue = this.encrypt(value);
      await AsyncStorage.setItem(this.PREFIX + key, encryptedValue);
    } catch (error) {
      console.error('Failed to store secure item:', error);
      throw new Error('Failed to store secure data');
    }
  }

  static async getSecureItem(key: string): Promise<string | null> {
    try {
      const encryptedValue = await AsyncStorage.getItem(this.PREFIX + key);
      if (!encryptedValue) return null;
      return this.decrypt(encryptedValue);
    } catch (error) {
      console.error('Failed to retrieve secure item:', error);
      return null;
    }
  }

  static async removeSecureItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.PREFIX + key);
    } catch (error) {
      console.error('Failed to remove secure item:', error);
    }
  }

  static async clearSecureStorage(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const secureKeys = keys.filter(key => key.startsWith(this.PREFIX));
      await AsyncStorage.multiRemove(secureKeys);
    } catch (error) {
      console.error('Failed to clear secure storage:', error);
    }
  }
}

// Input validation utilities
export class InputValidator {
  // Email validation
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim().toLowerCase());
  }

  // Phone number validation (Indian format)
  static isValidPhoneNumber(phone: string): boolean {
    const phoneRegex = /^[+]?[91]?[6-9]\d{9}$/;
    return phoneRegex.test(phone.replace(/[\s-]/g, ''));
  }

  // Password strength validation
  static validatePassword(password: string): {
    isValid: boolean;
    errors: string[];
    strength: 'weak' | 'medium' | 'strong';
  } {
    const errors: string[] = [];
    let score = 0;

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    } else {
      score += 1;
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    } else {
      score += 1;
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    } else {
      score += 1;
    }

    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    } else {
      score += 1;
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    } else {
      score += 1;
    }

    let strength: 'weak' | 'medium' | 'strong' = 'weak';
    if (score >= 4) strength = 'strong';
    else if (score >= 2) strength = 'medium';

    return {
      isValid: errors.length === 0,
      errors,
      strength,
    };
  }

  // Sanitize input to prevent XSS
  static sanitizeInput(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remove angle brackets
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim();
  }

  // Validate file uploads
  static validateFile(file: { name: string; size: number; type: string }): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (file.size > maxSize) {
      errors.push('File size must be less than 5MB');
    }

    if (!allowedTypes.includes(file.type)) {
      errors.push('Only JPEG, PNG, and WebP images are allowed');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// API security utilities
export class APISecurityManager {
  private static readonly REQUEST_TIMEOUT = 30000; // 30 seconds
  private static readonly MAX_RETRIES = 3;
  private static readonly RATE_LIMIT = 100; // requests per minute

  private static requestCount = 0;
  private static lastReset = Date.now();

  // Check rate limiting
  static checkRateLimit(): boolean {
    const now = Date.now();
    
    // Reset counter every minute
    if (now - this.lastReset > 60000) {
      this.requestCount = 0;
      this.lastReset = now;
    }

    this.requestCount++;
    return this.requestCount <= this.RATE_LIMIT;
  }

  // Sanitize API URLs
  static sanitizeURL(url: string): string {
    try {
      const urlObj = new URL(url);
      
      // Only allow HTTPS in production
      if (!__DEV__ && urlObj.protocol !== 'https:') {
        throw new Error('Only HTTPS URLs are allowed in production');
      }

      return urlObj.toString();
    } catch (error) {
      throw new Error('Invalid URL provided');
    }
  }

  // Generate secure headers
  static generateSecureHeaders(token?: string): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Add app version for API versioning
    headers['X-App-Version'] = '1.0.0';
    headers['X-Platform'] = Platform.OS;

    return headers;
  }

  // Validate API responses
  static validateResponse(response: any): boolean {
    // Check for malicious content
    const responseStr = JSON.stringify(response);
    
    // Basic XSS detection
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
    ];

    return !xssPatterns.some(pattern => pattern.test(responseStr));
  }
}

// Authentication security
export class AuthSecurity {
  private static readonly TOKEN_KEY = 'auth_token';
  private static readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private static readonly BIOMETRIC_KEY = 'biometric_enabled';

  // Store authentication tokens securely
  static async storeTokens(accessToken: string, refreshToken?: string): Promise<void> {
    try {
      await SecureStorage.setSecureItem(this.TOKEN_KEY, accessToken);
      if (refreshToken) {
        await SecureStorage.setSecureItem(this.REFRESH_TOKEN_KEY, refreshToken);
      }
    } catch (error) {
      console.error('Failed to store tokens:', error);
      throw new Error('Failed to store authentication tokens');
    }
  }

  // Retrieve authentication tokens
  static async getAccessToken(): Promise<string | null> {
    try {
      return await SecureStorage.getSecureItem(this.TOKEN_KEY);
    } catch (error) {
      console.error('Failed to retrieve access token:', error);
      return null;
    }
  }

  static async getRefreshToken(): Promise<string | null> {
    try {
      return await SecureStorage.getSecureItem(this.REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to retrieve refresh token:', error);
      return null;
    }
  }

  // Clear authentication data
  static async clearTokens(): Promise<void> {
    try {
      await SecureStorage.removeSecureItem(this.TOKEN_KEY);
      await SecureStorage.removeSecureItem(this.REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  }

  // Check if token is expired
  static isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
      return Date.now() >= payload.exp * 1000;
    } catch (error) {
      console.error('Failed to parse token:', error);
      return true;
    }
  }

  // Biometric authentication settings
  static async setBiometricEnabled(enabled: boolean): Promise<void> {
    await SecureStorage.setSecureItem(this.BIOMETRIC_KEY, enabled.toString());
  }

  static async isBiometricEnabled(): Promise<boolean> {
    const value = await SecureStorage.getSecureItem(this.BIOMETRIC_KEY);
    return value === 'true';
  }
}

// Device security checks
export class DeviceSecurity {
  // Check if device is rooted/jailbroken (basic check)
  static async isDeviceCompromised(): Promise<boolean> {
    try {
      // This is a basic check - in production, use a proper library
      // like react-native-root-detection
      
      if (Platform.OS === 'android') {
        // Check for common root indicators on Android
        // In production, use proper root detection
        return false;
      } else if (Platform.OS === 'ios') {
        // Check for jailbreak indicators on iOS
        // In production, use proper jailbreak detection
        return false;
      }
      
      return false;
    } catch (error) {
      console.error('Device security check failed:', error);
      return false;
    }
  }

  // Check app integrity
  static async checkAppIntegrity(): Promise<boolean> {
    try {
      // In production, implement proper app signature verification
      // and integrity checks
      return true;
    } catch (error) {
      console.error('App integrity check failed:', error);
      return false;
    }
  }
}

// Privacy utilities
export class PrivacyManager {
  private static readonly TRACKING_CONSENT_KEY = 'tracking_consent';
  private static readonly ANALYTICS_CONSENT_KEY = 'analytics_consent';

  static async setTrackingConsent(consent: boolean): Promise<void> {
    await SecureStorage.setSecureItem(this.TRACKING_CONSENT_KEY, consent.toString());
  }

  static async getTrackingConsent(): Promise<boolean> {
    const consent = await SecureStorage.getSecureItem(this.TRACKING_CONSENT_KEY);
    return consent === 'true';
  }

  static async setAnalyticsConsent(consent: boolean): Promise<void> {
    await SecureStorage.setSecureItem(this.ANALYTICS_CONSENT_KEY, consent.toString());
  }

  static async getAnalyticsConsent(): Promise<boolean> {
    const consent = await SecureStorage.getSecureItem(this.ANALYTICS_CONSENT_KEY);
    return consent === 'true';
  }

  // Anonymize sensitive data
  static anonymizeEmail(email: string): string {
    const [local, domain] = email.split('@');
    if (local.length <= 2) return email;
    
    const masked = local.charAt(0) + '*'.repeat(local.length - 2) + local.charAt(local.length - 1);
    return `${masked}@${domain}`;
  }

  static anonymizePhoneNumber(phone: string): string {
    if (phone.length <= 4) return phone;
    
    const visible = phone.slice(-4);
    const hidden = '*'.repeat(phone.length - 4);
    return `${hidden}${visible}`;
  }
}

// Export all security utilities
export default {
  SecureStorage,
  InputValidator,
  APISecurityManager,
  AuthSecurity,
  DeviceSecurity,
  PrivacyManager,
};