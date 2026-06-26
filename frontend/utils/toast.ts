/**
 * Simple Toast notification utility
 * For a production app, consider using a library like react-native-toast-message
 */

import { Alert } from 'react-native';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastOptions {
  title?: string;
  message: string;
  type?: ToastType;
  duration?: number;
}

// Simple implementation using Alert for now
// TODO: Replace with a proper toast component library
export const showToast = ({ title, message, type = 'info' }: ToastOptions) => {
  const getTitle = () => {
    if (title) return title;
    
    switch (type) {
      case 'success':
        return '✓ Success';
      case 'error':
        return '✕ Error';
      case 'warning':
        return '⚠ Warning';
      default:
        return 'ℹ Info';
    }
  };
  
  Alert.alert(getTitle(), message);
};

export const toast = {
  success: (message: string, title?: string) => 
    showToast({ message, title, type: 'success' }),
  
  error: (message: string, title?: string) => 
    showToast({ message, title, type: 'error' }),
  
  info: (message: string, title?: string) => 
    showToast({ message, title, type: 'info' }),
  
  warning: (message: string, title?: string) => 
    showToast({ message, title, type: 'warning' }),
};

// Confirmation dialog helper
export const confirm = (
  title: string,
  message: string,
  onConfirm: () => void,
  onCancel?: () => void
) => {
  Alert.alert(
    title,
    message,
    [
      {
        text: 'Cancel',
        style: 'cancel',
        onPress: onCancel,
      },
      {
        text: 'Confirm',
        onPress: onConfirm,
      },
    ]
  );
};
