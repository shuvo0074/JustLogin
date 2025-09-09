// Simple environment configuration for React Native
// This avoids the compatibility issues with react-native-dotenv

// Get backend IP from environment variable or use default
const getBackendIP = (): string => {
  // Check for custom IP set via environment variable (from .env.local)
  if (process.env.REACT_NATIVE_BACKEND_IP) {
    return process.env.REACT_NATIVE_BACKEND_IP;
  }

  // Default fallback for development (will be overridden by .env.local)
  return __DEV__ ? 'localhost' : 'api.gymapp.com';
};

// Get API base URL from environment or construct from IP
const getApiBaseUrl = (): string => {
  // First priority: Direct API_BASE_URL from environment
  if (process.env.API_BASE_URL) {
    return process.env.API_BASE_URL;
  }

  // Second priority: Construct from REACT_NATIVE_BACKEND_IP
  if (process.env.REACT_NATIVE_BACKEND_IP) {
    return __DEV__
      ? `http://${process.env.REACT_NATIVE_BACKEND_IP}:8080/api/v1`
      : `https://${process.env.REACT_NATIVE_BACKEND_IP}/api/v1`;
  }

  // Fallback: Default URLs
  return __DEV__
    ? 'http://localhost:8080/api/v1'
    : 'https://api.gymapp.com/api/v1';
};

const config = {
  development: {
    API_BASE_URL: getApiBaseUrl(),
    API_KEY: process.env.API_KEY || 'dev_api_key_123',
    AUTH_SECRET: process.env.AUTH_SECRET || 'dev_auth_secret_456',
    DEBUG: process.env.DEBUG === 'true' || true,
    LOG_LEVEL: process.env.LOG_LEVEL || 'debug',
  },
  production: {
    API_BASE_URL: getApiBaseUrl(),
    API_KEY: process.env.API_KEY || 'prod_api_key_789',
    AUTH_SECRET: process.env.AUTH_SECRET || 'prod_auth_secret_101',
    DEBUG: process.env.DEBUG === 'true' || false,
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  },
};

// Get current environment (default to development)
const getCurrentEnvironment = () => {
  // In React Native, you can use __DEV__ to detect development mode
  return __DEV__ ? 'development' : 'production';
};

const currentConfig = config[getCurrentEnvironment()];

// Debug logging for environment configuration
if (__DEV__) {
  console.log('[Environment Config] Current environment:', getCurrentEnvironment());
  console.log('[Environment Config] API_BASE_URL:', currentConfig.API_BASE_URL);
  console.log('[Environment Config] REACT_NATIVE_BACKEND_IP:', process.env.REACT_NATIVE_BACKEND_IP);
  console.log('[Environment Config] API_BASE_URL env:', process.env.API_BASE_URL);
}

// Export individual values for easy importing
export const API_BASE_URL = currentConfig.API_BASE_URL;
export const API_KEY = currentConfig.API_KEY;
export const AUTH_SECRET = currentConfig.AUTH_SECRET;
export const DEBUG = currentConfig.DEBUG;
export const LOG_LEVEL = currentConfig.LOG_LEVEL;

// Export the full config if needed
export default currentConfig;

// Export helper function for IP configuration
export const setBackendIP = (ip: string) => {
  process.env.REACT_NATIVE_BACKEND_IP = ip;
  console.log(`[Environment Config] Backend IP set to: ${ip}`);
  console.log(`[Environment Config] New API_BASE_URL will be: http://${ip}:8080/api/v1`);
};
