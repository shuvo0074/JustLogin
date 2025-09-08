import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/env';
import { LoginCredentials, SignupCredentials, AuthResponse, User } from '../types/auth';

// API service with real API calls
class AuthService {
  private baseUrl = API_BASE_URL;
  // private baseUrl = 'https://new-jnssk5hb0-avishek-barmans-projects.vercel.app';
  private tokenKey = 'auth_token';
  private userKey = 'user_data';

  // Simulate API delay
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  constructor() {
    // Log the runtime API base URL so we can verify what the app will talk to
    try {
      console.log('[AuthService] runtime API_BASE_URL =', this.baseUrl);
      console.log('[AuthService] Current environment:', __DEV__ ? 'development' : 'production');
    } catch (e) {
      // swallow any logging errors to avoid crashing startup
    }
  }

  // Store token in AsyncStorage
  private async storeToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(this.tokenKey, token);
    } catch (error) {
      console.error('Error storing token:', error);
    }
  }

  // Get token from storage
  private async getStoredToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(this.tokenKey);
    } catch (error) {
      console.error('Error getting stored token:', error);
      return null;
    }
  }

  // Store user data
  private async storeUser(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(this.userKey, JSON.stringify(user));
    } catch (error) {
      console.error('Error storing user:', error);
    }
  }

  // Get stored user data
  private async getStoredUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(this.userKey);
      if (userData) {
        return JSON.parse(userData) as User;
      }
      return null;
    } catch (error) {
      console.error('Error getting stored user:', error);
      return null;
    }
  }

  // Clear stored data
  private async clearStoredData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([this.tokenKey, this.userKey]);
    } catch (error) {
      console.error('Error clearing stored data:', error);
    }
  }

  // Register user with real API call
  async register(credentials: SignupCredentials): Promise<AuthResponse> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(`${this.baseUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
          name: credentials.name,
          role: credentials.role,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log(response, "=--==--=");


      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Extract user data and token from API response - handle both nested and direct formats
      const userData = data.data?.user || data.data || data.user || data;
      const user: User = {
        id: String(userData.id || userData.user_id || Date.now()),
        email: userData.email || credentials.email,
        name: userData.name || credentials.name,
        createdAt: userData.created_at || userData.createdAt || new Date().toISOString(),
        updatedAt: userData.updated_at || userData.updatedAt || new Date().toISOString(),
      };

      const token = data.data?.token || data.token || `jwt_token_${Date.now()}`;

      const authResponse: AuthResponse = {
        user,
        token,
      };

      // Store authentication data
      await this.storeToken(token);
      await this.storeUser(user);

      return authResponse;
    } catch (error) {
      console.error('Registration error:', error);

      // Handle different types of errors
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request timed out. Please check your internet connection.');
        }
        if (error.message.includes('fetch')) {
          throw new Error('Unable to connect to server. Please check your network connection.');
        }
        throw new Error(error.message);
      }

      throw new Error('Registration failed. Please try again.');
    }
  }

  // Login user with real API call
  async loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(`${this.baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log(response, "Login response");
      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Extract token from login response - handle both nested and direct response formats
      const token = data.data?.token || data.token || `jwt_token_${Date.now()}`;

      // Store token first
      await this.storeToken(token);

      // Extract user data directly from login response - handle both nested and direct formats
      const userData = data.data?.user || data.data || data.user || data;
      const user: User = {
        id: String(userData.id || userData.user_id || Date.now()),
        email: userData.email || credentials.email,
        name: userData.name || 'User',
        createdAt: userData.created_at || userData.createdAt || new Date().toISOString(),
        updatedAt: userData.updated_at || userData.updatedAt || new Date().toISOString(),
      };

      console.log('User data from login response:', user);
      console.log('Full response data:', data);

      const authResponse: AuthResponse = {
        user,
        token,
      };

      // Store user data
      await this.storeUser(user);

      return authResponse;
    } catch (error) {
      console.error('Login error:', error);

      // Handle different types of errors
      if (error instanceof Error) {
        console.error('Login error details:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });

        if (error.name === 'AbortError') {
          throw new Error('Request timed out. Please check your internet connection and ensure the backend server is running.');
        }
        if (error.message.includes('fetch')) {
          throw new Error('Unable to connect to server. Please check your network connection and server availability.');
        }
        if (error.message.includes('Network request failed')) {
          throw new Error('Network connection failed. Please check if the server is running and accessible.');
        }
        throw new Error(error.message);
      }

      throw new Error('Login failed. Please try again.');
    }
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Use the real API login method
      return await this.loginUser(credentials);
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Login failed');
    }
  }

  async signup(credentials: SignupCredentials): Promise<AuthResponse> {
    try {
      // Ensure role is always "member" for signup
      const signupData: SignupCredentials = {
        ...credentials,
        role: 'member',
      };

      // Use the real API register method
      return await this.register(signupData);
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Signup failed');
    }
  }

  async logout(): Promise<void> {
    try {
      // Simulate API call
      await this.delay(500);

      // Clear stored data
      await this.clearStoredData();
    } catch (error) {
      console.error('Logout error:', error);
      // Still clear stored data even if API call fails
      await this.clearStoredData();
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const token = await this.getStoredToken();

      if (!token) {
        return null;
      }

      // Return stored user data since profile API is not available
      const storedUser = await this.getStoredUser();
      console.log('Returning stored user data:', storedUser);
      return storedUser;
    } catch (error) {
      console.error('Get current user error:', error);
      // If API fails, fall back to stored user data
      try {
        const storedUser = await this.getStoredUser();
        return storedUser;
      } catch (fallbackError) {
        console.error('Fallback to stored user failed:', fallbackError);
        return null;
      }
    }
  }

  async validateToken(): Promise<boolean> {
    try {
      const token = await this.getStoredToken();
      return !!token;
    } catch (error) {
      console.error('Validate token error:', error);
      return false;
    }
  }
}

export const authService = new AuthService(); 