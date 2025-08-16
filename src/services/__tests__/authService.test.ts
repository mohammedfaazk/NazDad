import { authService } from '../authService';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock fetch globally
global.fetch = jest.fn();

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.clear();
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const mockResponse = {
        success: true,
        data: {
          user: {
            id: '123',
            email: 'test@example.com',
            name: 'Test User',
          },
          token: 'mock-token',
          refreshToken: 'mock-refresh-token',
        },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await authService.login({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result).toEqual(mockResponse);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('authToken', 'mock-token');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('refreshToken', 'mock-refresh-token');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockResponse.data.user));
    });

    it('should throw error on login failure', async () => {
      const mockError = {
        response: {
          data: {
            message: 'Invalid credentials',
          },
        },
      };

      (global.fetch as jest.Mock).mockRejectedValueOnce(mockError);

      await expect(authService.login({
        email: 'test@example.com',
        password: 'wrong-password',
      })).rejects.toThrow('Login failed');
    });

    it('should handle network errors gracefully', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      await expect(authService.login({
        email: 'test@example.com',
        password: 'password123',
      })).rejects.toThrow('Login failed');
    });
  });

  describe('logout', () => {
    it('should logout successfully and clear tokens', async () => {
      // Setup initial tokens
      await AsyncStorage.setItem('authToken', 'mock-token');
      await AsyncStorage.setItem('refreshToken', 'mock-refresh-token');
      await AsyncStorage.setItem('user', JSON.stringify({ id: '123' }));

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      });

      await authService.logout();

      expect(AsyncStorage.multiRemove).toHaveBeenCalledWith(['authToken', 'refreshToken']);
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('user');
    });

    it('should clear tokens even if API call fails', async () => {
      await AsyncStorage.setItem('authToken', 'mock-token');

      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('API error'));

      await authService.logout();

      expect(AsyncStorage.multiRemove).toHaveBeenCalledWith(['authToken', 'refreshToken']);
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('user');
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      await AsyncStorage.setItem('refreshToken', 'mock-refresh-token');

      const mockResponse = {
        success: true,
        data: {
          token: 'new-mock-token',
          user: { id: '123', email: 'test@example.com' },
        },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await authService.refreshToken();

      expect(result).toEqual(mockResponse);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('authToken', 'new-mock-token');
    });

    it('should throw error when no refresh token available', async () => {
      await expect(authService.refreshToken()).rejects.toThrow('No refresh token available');
    });

    it('should clear tokens on refresh failure', async () => {
      await AsyncStorage.setItem('refreshToken', 'mock-refresh-token');

      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Refresh failed'));

      await expect(authService.refreshToken()).rejects.toThrow('Token refresh failed');
      expect(AsyncStorage.multiRemove).toHaveBeenCalledWith(['authToken', 'refreshToken']);
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user from storage', async () => {
      const mockUser = { id: '123', email: 'test@example.com', name: 'Test User' };
      await AsyncStorage.setItem('user', JSON.stringify(mockUser));

      const user = await authService.getCurrentUser();

      expect(user).toEqual(mockUser);
    });

    it('should return null when no user in storage', async () => {
      const user = await authService.getCurrentUser();

      expect(user).toBeNull();
    });

    it('should handle corrupted user data gracefully', async () => {
      await AsyncStorage.setItem('user', 'invalid-json');

      const user = await authService.getCurrentUser();

      expect(user).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', async () => {
      await AsyncStorage.setItem('authToken', 'mock-token');

      const isAuth = await authService.isAuthenticated();

      expect(isAuth).toBe(true);
    });

    it('should return false when no token exists', async () => {
      const isAuth = await authService.isAuthenticated();

      expect(isAuth).toBe(false);
    });
  });

  describe('forgotPassword', () => {
    it('should send forgot password request successfully', async () => {
      const mockResponse = {
        success: true,
        data: { message: 'Reset email sent' },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await authService.forgotPassword('test@example.com');

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/forgot-password'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ email: 'test@example.com' }),
        })
      );
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      await AsyncStorage.setItem('authToken', 'mock-token');

      const mockResponse = {
        success: true,
        data: { message: 'Password changed successfully' },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await authService.changePassword('oldPassword', 'newPassword');

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/change-password'),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer mock-token',
          }),
        })
      );
    });
  });
});