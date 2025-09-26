import { Theme } from '../types';

export const theme: Theme = {
  colors: {
    primary: '#2E7D32', // Dark green
    secondary: '#4CAF50', // Light green
    background: '#F5F5F5',
    surface: '#FFFFFF',
    text: '#212121',
    textSecondary: '#757575',
    error: '#F44336',
    success: '#4CAF50',
    warning: '#FF9800',
    border: '#E0E0E0',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
  },
};

export const colors = theme.colors;
export const spacing = theme.spacing;
export const borderRadius = theme.borderRadius;
