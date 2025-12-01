import React, { useState, useEffect } from 'react';
import { CloudArrowDownIcon, ArrowPathIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';
import outlookService from '../../services/outlookService';

interface OutlookFilePickerProps {
  onFilesSelected: (files: File[]) => void;
  onLoadingChange?: (isLoading: boolean) => void;
}

const OutlookFilePicker: React.FC<OutlookFilePickerProps> = ({ 
  onFilesSelected, 
  onLoadingChange 
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [syncProgress, setSyncProgress] = useState(0);
  const [authWindow, setAuthWindow] = useState<Window | null>(null);

  // Check authentication status on component mount
  useEffect(() => {
    const checkAuthStatus = () => {
      const isAuth = outlookService.isAuthenticated();
      setIsAuthenticated(isAuth);
      
      // Check for authentication in URL parameters (callback from OAuth)
      const urlParams = new URLSearchParams(window.location.search);
      const outlookConnected = urlParams.get('outlook_connected');
      
      if (outlookConnected === 'true') {
        outlookService.setAuthenticated(true);
        setIsAuthenticated(true);
        // Remove the parameter from URL
        window.history.replaceState({}, document.title, window.location.pathname);
        // Auto-sync after successful auth
        handleSyncFiles('lastMonth');
      } else if (urlParams.get('outlook_error')) {
        const error = urlParams.get('outlook_error');
        toast.error(`Outlook authentication failed: ${error}`);
        // Remove the parameter from URL
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    };
    
    checkAuthStatus();
    
    // Cleanup function
    return () => {
      if (authWindow && !authWindow.closed) {
        authWindow.close();
      }
    };
  }, [authWindow]);

  const handleOutlookAuth = async () => {
    try {
      setIsLoading(true);
      setSyncStatus('Connecting to Outlook...');
      if (onLoadingChange) onLoadingChange(true);
      
      // Get the authentication URL
      const authUrl = await outlookService.getAuthUrl();
      
      // Open the authentication URL in a popup
      const width = 600;
      const height = 700;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      
      const newAuthWindow = window.open(
        authUrl,
        'outlook-auth',
        `width=${width},height=${height},top=${top},left=${left},popup=yes`
      );
      
      if (!newAuthWindow) {
        throw new Error('Popup was blocked. Please allow popups for this site.');
      }
      
      setAuthWindow(newAuthWindow);
      
      // Poll to check if the window is closed
      const checkAuthStatus = setInterval(() => {
        if (newAuthWindow.closed) {
          clearInterval(checkAuthStatus);
          const isAuth = outlookService.isAuthenticated();
          setIsAuthenticated(isAuth);
          setIsLoading(false);
          
          if (onLoadingChange) onLoadingChange(false);
          
          if (isAuth) {
            toast.success('Successfully connected to Outlook!');
            // Start syncing files automatically after auth
            handleSyncFiles('lastMonth');
          } else {
            setSyncStatus('Authentication failed or was cancelled');
          }
        }
      }, 500);
      
      // Cleanup interval if component unmounts
      return () => clearInterval(checkAuthStatus);
      
    } catch (error: any) {
      console.error('Outlook authentication error:', error);
      toast.error(error.message || 'Failed to connect to Outlook. Please try again.');
      setIsLoading(false);
      setSyncStatus('Connection failed');
      if (onLoadingChange) onLoadingChange(false);
    }
  };

  const handleSyncFiles = async (syncPeriod: 'lastMonth' | 'all' = 'lastMonth') => {
    try {
      setIsLoading(true);
      setSyncStatus('Syncing files from Outlook...');
      setSyncProgress(0);
      if (onLoadingChange) onLoadingChange(true);
      
      // Simulate progress (in a real app, you'd use actual progress events)
      const progressInterval = setInterval(() => {
        setSyncProgress(prev => {
          const newProgress = prev + Math.floor(Math.random() * 10);
          return newProgress > 80 ? 80 : newProgress; // Cap at 80% until complete
        });
      }, 500);
      
      // Sync resumes from Outlook
      const result = await outlookService.syncResumes('default-user', syncPeriod);
      
      clearInterval(progressInterval);
      setSyncProgress(100);
      
      if (result.success && result.resumes && result.resumes.length > 0) {
        // Convert the synced resumes to File objects
        const files = await Promise.all(result.resumes.map(async (resume: any) => {
          try {
            // If we have file content, use it, otherwise create a placeholder
            if (resume.fileContent && resume.fileName) {
              return new File(
                [resume.fileContent],
                resume.fileName,
                { type: resume.fileType || 'application/octet-stream' }
              );
            } else if (resume.downloadUrl) {
              // If we have a download URL, fetch the file
              const fileContent = await outlookService.getFileContent(
                resume.downloadUrl,
                result.accessToken
              );
              return new File(
                [fileContent],
                resume.fileName || 'resume.pdf',
                { type: resume.fileType || 'application/pdf' }
              );
            } else {
              // Fallback: create a text file with the resume data
              return new File(
                [JSON.stringify(resume, null, 2)],
                `${resume.personalInfo?.name?.replace(/\s+/g, '_') || 'resume'}.json`,
                { type: 'application/json' }
              );
            }
          } catch (error) {
            console.error('Error processing resume file:', error);
            return null;
          }
        }));
        
        // Filter out any null values from failed file processing
        const validFiles = files.filter(Boolean) as File[];
        
        if (validFiles.length > 0) {
          toast.success(`Successfully imported ${validFiles.length} file(s) from Outlook`);
          onFilesSelected(validFiles);
        } else {
          throw new Error('No valid files could be processed');
        }
      } else {
        toast('No new resumes found in Outlook', { icon: 'ℹ️' });
      }
      
      setSyncStatus('Sync completed');
      
      // Reset sync status after a delay
      setTimeout(() => setSyncStatus(null), 3000);
      
    } catch (error: any) {
      console.error('Error syncing files from Outlook:', error);
      toast.error(error.message || 'Failed to sync files from Outlook. Please try again.');
      setSyncStatus('Sync failed');
    } finally {
      setIsLoading(false);
      if (onLoadingChange) onLoadingChange(false);
      
      // Ensure progress is reset
      setTimeout(() => {
        if (syncStatus !== 'Sync completed') {
          setSyncProgress(0);
        }
      }, 2000);
    }
  };

  // Render connection status
  const renderConnectionStatus = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center p-4">
          <ArrowPathIcon className="animate-spin h-5 w-5 text-blue-500 mr-2" />
          <span className="text-sm text-gray-600">
            {syncStatus || 'Processing...'}
          </span>
        </div>
      );
    }

    if (isAuthenticated) {
      return (
        <div className="space-y-4">
          <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-10 w-10 rounded-full bg-green-100">
                <CheckCircleIcon className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Connected to Outlook</p>
              <p className="text-xs text-gray-500">You can now import your resumes</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handleSyncFiles('lastMonth')}
              disabled={isLoading}
              className="w-full flex items-center justify-center px-4 py-2.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CloudArrowDownIcon className="-ml-1 mr-2 h-5 w-5 text-blue-500" />
              Sync Recent Resumes (Last 30 Days)
            </button>
            
            <button
              type="button"
              onClick={() => handleSyncFiles('all')}
              disabled={isLoading}
              className="w-full flex items-center justify-center px-4 py-2.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CloudArrowDownIcon className="-ml-1 mr-2 h-5 w-5 text-blue-500" />
              Sync All Resumes
            </button>
          </div>
        </div>
      );
    }

    // Not authenticated state
    return (
      <div className="text-center">
        <button
          type="button"
          onClick={handleOutlookAuth}
          disabled={isLoading}
          className={`w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${isLoading ? 'opacity-70' : ''}`}
        >
          {isLoading ? (
            <>
              <ArrowPathIcon className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
              Connecting to Outlook...
            </>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2 text-white" viewBox="0 0 23 23" fill="currentColor">
                <path d="M11.5 2.5a9 9 0 100 18 9 9 0 000-18zm-7.5 9a7.5 7.5 0 1115 0 7.5 7.5 0 01-15 0z"/>
                <path d="M12 7v5.5h4.5v-1.5h-3v-4h-1.5z"/>
              </svg>
              Connect to Outlook
            </>
          )}
        </button>
        
        <p className="mt-2 text-xs text-gray-500">
          Connect to import resumes and job descriptions from your Outlook account
        </p>
      </div>
    );
  };

  // Render progress indicator if syncing
  const renderProgress = () => {
    if (!syncStatus && !isLoading) return null;
    
    return (
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-gray-700">
            {syncStatus || 'Processing...'}
          </span>
          <span className="text-gray-500">{syncProgress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-in-out" 
            style={{ width: `${syncProgress}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="mt-4">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
          <svg className="w-4 h-4 mr-2 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1.5 15.5l-4-4 1.1-1.1 2.9 2.9 6-6 1.1 1.1-7.1 7.1z"/>
          </svg>
          Import from Outlook
        </h3>
        
        {renderConnectionStatus()}
        {renderProgress()}
      </div>
    </div>
  );
};

export default OutlookFilePicker;
