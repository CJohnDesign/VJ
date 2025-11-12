/**
 * Centralized port configuration for the VJ Performance Tool
 */

// Default port for development server
export const DEV_PORT = 4902;

// Get the current port from environment or use default
export const getPort = (): number => {
  if (typeof window !== 'undefined') {
    // Client-side: extract from window.location
    return parseInt(window.location.port) || DEV_PORT;
  }
  
  // Server-side: use environment variable or default
  return parseInt(process.env.PORT || '') || DEV_PORT;
};

// Get the base URL for API calls
export const getBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    // Client-side: use current origin
    return window.location.origin;
  }
  
  // Server-side: construct from environment or default
  const port = getPort();
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  const host = process.env.HOST || 'localhost';
  
  return `${protocol}://${host}:${port}`;
};

// Utility function to construct full URLs (for cases where relative paths aren't sufficient)
export const buildUrl = (path: string): string => {
  const baseUrl = getBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};
