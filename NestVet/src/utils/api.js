import Constants from 'expo-constants';

// Get the debugger host
const debuggerHost = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost;

// Extract the IP address
let host = 'localhost'; // Fallback

if (debuggerHost) {
  // Split by ':' and take the first part (the IP address)
  host = debuggerHost.split(':')[0];
}

const API_URL = `http://${host}:3000/api`;

console.log('Connecting to API at:', API_URL);

// Export the API_URL for use in other files
export { API_URL };

// ==================== API FUNCTIONS ====================

export const login = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Login API error:', error);
    throw error;
  }
};

export const register = async (userData) => {
  try {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Register API error:', error);
    throw error;
  }
};

export const getUserProfile = async (userId) => {
  try {
    const response = await fetch(`${API_URL}/user/${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Get user API error:', error);
    throw error;
  }
};

export const updateUserProfile = async (userId, userData) => {
  try {
    const response = await fetch(`${API_URL}/user/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      body: userData,
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Update user API error:', error);
    throw error;
  }
};

export const getAppointments = async (userId) => {
  try {
    const response = await fetch(`${API_URL}/appointments/${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Get appointments API error:', error);
    throw error;
  }
};

export const submitFeedback = async (userId, rating, comment) => {
  try {
    const response = await fetch(`${API_URL}/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, rating, comment }),
    });
    return await response.json();
  } catch (error) {
    console.error('Feedback API error:', error);
    return { success: false, message: 'Network error' };
  }
};

export const createAppointment = async (appointmentData) => {
  try {
    const response = await fetch(`${API_URL}/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(appointmentData),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Create appointment API error:', error);
    throw error;
  }
};

export const addPet = async (petData) => {
  try {
    const response = await fetch(`${API_URL}/pets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/formdata',
      },
      body: petData,
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Add pet API error:', error);
    throw error;
  }
};

export const getVetClinics = async () => {
  try {
    const response = await fetch(`${API_URL}/vetclinics`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Get vet clinics API error:', error);
    throw error;
  }
};

export const getAllServices = async () => {
  try {
    const response = await fetch(`${API_URL}/services`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return await response.json();
  } catch (error) {
    console.error('Get all services API error:', error);
    throw error;
  }
};

export const getClinicServices = async (clinicId) => {
  try {
    const response = await fetch(`${API_URL}/clinic-services/${clinicId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return await response.json();
  } catch (error) {
    console.error('Get clinic services API error:', error);
    throw error;
  }
};