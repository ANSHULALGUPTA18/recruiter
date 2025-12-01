import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL 
  ? `${process.env.REACT_APP_API_URL}/api/outlook` 
  : 'http://localhost:5000/api/outlook';

// Add response interceptor to handle errors
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('Response error:', error.response.status, error.response.data);
      return Promise.reject({
        message: error.response.data?.error || 'An error occurred',
        status: error.response.status,
        data: error.response.data
      });
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received:', error.request);
      return Promise.reject({
        message: 'No response from server. Please check your connection.',
        status: 0
      });
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Request setup error:', error.message);
      return Promise.reject({
        message: error.message || 'Error setting up request',
        status: -1
      });
    }
  }
);

export const outlookService = {
  // Check if user is authenticated with Outlook
  isAuthenticated: (): boolean => {
    return localStorage.getItem('outlook_authenticated') === 'true';
  },

  // Set authentication status
  setAuthenticated: (status: boolean): void => {
    localStorage.setItem('outlook_authenticated', status.toString());
  },

  // Get Outlook OAuth URL
  getAuthUrl: async (userId: string = 'default-user'): Promise<string> => {
    try {
      console.log('Fetching Outlook auth URL...');
      const response = await axios.get(`${API_URL}/auth/login`, {
        params: { userId },
        timeout: 10000 // 10 seconds timeout
      });
      
      if (!response.data.authUrl) {
        throw new Error('No auth URL returned from server');
      }
      
      console.log('Successfully retrieved auth URL');
      return response.data.authUrl;
    } catch (error: any) {
      console.error('Error getting Outlook auth URL:', error);
      throw new Error(error.message || 'Failed to get authentication URL');
    }
  },

  // Sync resumes from Outlook
  syncResumes: async (userId: string, syncPeriod: 'lastMonth' | 'all' = 'lastMonth') => {
    try {
      console.log(`Syncing resumes for user ${userId} (${syncPeriod})`);
      const response = await axios.post(`${API_URL}/sync`, {
        userId,
        syncPeriod
      }, {
        timeout: 30000 // 30 seconds timeout
      });
      
      console.log(`Successfully synced ${response.data.resumesProcessed || 0} resumes`);
      return response.data;
    } catch (error: any) {
      console.error('Error syncing resumes from Outlook:', error);
      throw new Error(error.message || 'Failed to sync resumes from Outlook');
    }
  },

  // Get job descriptions from Outlook
  syncJobDescriptions: async (userId: string, syncPeriod: 'lastMonth' | 'all' = 'lastMonth') => {
    try {
      console.log(`Syncing job descriptions for user ${userId} (${syncPeriod})`);
      const response = await axios.post(`${API_URL}/sync-jobs`, {
        userId,
        syncPeriod
      }, {
        timeout: 30000 // 30 seconds timeout
      });
      
      console.log(`Successfully synced ${response.data.jobsProcessed || 0} job descriptions`);
      return response.data;
    } catch (error: any) {
      console.error('Error syncing job descriptions from Outlook:', error);
      throw new Error(error.message || 'Failed to sync job descriptions from Outlook');
    }
  },
  
  // Get file content from URL
  getFileContent: async (fileUrl: string, accessToken: string): Promise<ArrayBuffer> => {
    try {
      const response = await axios.get(fileUrl, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/octet-stream'
        },
        responseType: 'arraybuffer',
        timeout: 30000 // 30 seconds timeout
      });
      
      return response.data;
    } catch (error: any) {
      console.error('Error getting file content:', error);
      throw new Error(error.message || 'Failed to get file content');
    }
  }
};

export default outlookService;
