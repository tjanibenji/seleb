// Create success response
export function success(message: string, data?: any) {
  return {
    success: true,
    message,
    data
  };
}

// Create error response  
export function error(message: string, error?: string) {
  return {
    success: false,
    message,
    error
  };
}

// Common responses
export const responses = {
  unauthorized: () => error('Unauthorized', 'AUTH_REQUIRED'),
  forbidden: () => error('Forbidden', 'NO_PERMISSION'),
  notFound: (resource: string) => error(`${resource} not found`, 'NOT_FOUND'),
  validationFailed: (details?: string) => error('Validation failed', details),
  internalError: () => error('Internal server error', 'SERVER_ERROR')
};