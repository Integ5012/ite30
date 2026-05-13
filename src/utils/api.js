import Constants from 'expo-constants';
import { Platform } from 'react-native';

/** Host that serves the Express API (port 3000) in development */
const resolveDevApiHost = () => {
  const debuggerHost = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost;
  if (debuggerHost) {
    return debuggerHost.split(':')[0];
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    return window.location.hostname;
  }
  return 'localhost';
};

export const getHost = () => {
  if (__DEV__) {
    return resolveDevApiHost();
  }
  return '10.181.8.236';
};

// Helper function to get API URL
export const getApiUrl = () => {
  if (__DEV__) {
    return `http://${resolveDevApiHost()}:3000/api`;
  }
  const base =
    process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.181.8.236:3000';
  return base.endsWith('/api') ? base : `${base.replace(/\/$/, '')}/api`;
};

const API_URL = getApiUrl();
console.log('Connecting to API at:', API_URL);

// ... rest of your API functions
  // ==================== API FUNCTIONS ====================

  // Login
  export const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      return await response.json();
    } catch (error) {
      console.error('Login API error:', error);
      throw error;
    }
  };

  // Register
  export const register = async (userData) => {
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      return await response.json();
    } catch (error) {
      console.error('Register API error:', error);
      throw error;
    }
  };

  // Get user profile
  export const getUserProfile = async (userId) => {
    try {
      const response = await fetch(`${API_URL}/user/${userId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return await response.json();
    } catch (error) {
      console.error('Get user API error:', error);
      throw error;
    }
  };

  // Update user profile (with FormData for file uploads)
  export const updateUserProfile = async (userId, formData) => {
    try {
      const response = await fetch(`${API_URL}/user/${userId}`, {
        method: 'PUT',
        headers: { 'Accept': 'application/json' }, // DON'T set Content-Type
        body: formData,
      });

      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('Server response:', text);
        throw new Error('Invalid server response');
      }
    } catch (error) {
      console.error('Update user API error:', error);
      throw error;
    }
  };

  // Get appointments
  export const getAppointments = async (userId) => {
    try {
      const response = await fetch(`${API_URL}/appointments/${userId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return await response.json();
    } catch (error) {
      console.error('Get appointments API error:', error);
      throw error;
    }
  };

  // Submit feedback
  export const submitFeedback = async (userId, rating, comment) => {
    try {
      const response = await fetch(`${API_URL}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, rating, comment }),
      });
      return await response.json();
    } catch (error) {
      console.error('Feedback API error:', error);
      return { success: false, message: 'Network error' };
    }
  };

  // Create appointment
  export const createAppointment = async (appointmentData) => {
    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentData),
      });
      return await response.json();
    } catch (error) {
      console.error('Create appointment API error:', error);
      throw error;
    }
  };

  // Add pet (with FormData for file uploads)
  export const addPet = async (formData) => {
    try {
      const response = await fetch(`${API_URL}/pets`, {
        method: 'POST',
        headers: { 'Accept': 'application/json' }, // DON'T set Content-Type
        body: formData,
      });

      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('Server response:', text);
        throw new Error('Invalid server response');
      }
    } catch (error) {
      console.error('Add pet API error:', error);
      throw error;
    }
  };

  // Get vet clinics
  export const getVetClinics = async () => {
    try {
      const response = await fetch(`${API_URL}/vetclinics`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return await response.json();
    } catch (error) {
      console.error('Get vet clinics API error:', error);
      throw error;
    }
  };

  // Get all services
  export const getAllServices = async () => {
    try {
      const response = await fetch(`${API_URL}/services`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return await response.json();
    } catch (error) {
      console.error('Get all services API error:', error);
      throw error;
    }
  };

  // Get clinic-specific services - FIXED ENDPOINT
  export const getClinicServices = async (clinicId) => {
    try {
      console.log('Fetching services for clinic:', clinicId);
      console.log('API URL:', `${API_URL}/clinic/${clinicId}/services`);
      
      const response = await fetch(`${API_URL}/clinic/${clinicId}/services`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      
      console.log('Response status:', response.status);
      
      // Get raw text first to see what we're receiving
      const text = await response.text();
      
      
      // Parse JSON
      const data = JSON.parse(text);
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to load services');
      }
      
      return data;
      
    } catch (error) {
      console.error('Get clinic services API error:', error);
      throw error;
    }
  };

  // AI chat (proxied by backend so API key stays server-side)
  export const sendChatMessage = async (payload) => {
    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return await response.json();
    } catch (error) {
      console.error('Chat API error:', error);
      throw error;
    }
  };

  // Home-visit request endpoints
  export const createHomeVisit = async (data) => {
    try {
      const response = await fetch(`${API_URL}/home-visits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await response.json();
    } catch (error) {
      console.error('Create home visit API error:', error);
      throw error;
    }
  };

  export const getHomeVisits = async (userId) => {
    try {
      const response = await fetch(`${API_URL}/home-visits/${userId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return await response.json();
    } catch (error) {
      console.error('Get home visits API error:', error);
      throw error;
    }
  };

  // Pet health records endpoints
  export const getPetRecords = async (petId) => {
    try {
      const response = await fetch(`${API_URL}/pet-records/${petId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return await response.json();
    } catch (error) {
      console.error('Get pet records API error:', error);
      throw error;
    }
  };

  export const createPetRecord = async (data) => {
    try {
      const response = await fetch(`${API_URL}/pet-records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await response.json();
    } catch (error) {
      console.error('Create pet record API error:', error);
      throw error;
    }
  };
