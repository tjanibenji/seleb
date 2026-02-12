// Get timestamp for logs
function getTimestamp(): string {
  return new Date().toISOString();
}

// Format log message
function formatLog(level: string, context: string, message: string, data?: any): string {
  const timestamp = getTimestamp();
  const dataStr = data ? ` ${JSON.stringify(data)}` : '';
  return `[${timestamp}] ${level.toUpperCase()} [${context}] ${message}${dataStr}`;
}

// Log info messages
export function logInfo(context: string, message: string, data?: any): void {
  console.log(formatLog('info', context, message, data));
}

// Log warning messages  
export function logWarn(context: string, message: string, data?: any): void {
  console.warn(formatLog('warn', context, message, data));
}

// Log error messages
export function logError(context: string, message: string, data?: any): void {
  console.error(formatLog('error', context, message, data));
}

// Log debug messages (only in development)
export function logDebug(context: string, message: string, data?: any): void {
  if (process.env.NODE_ENV === 'development') {
    console.debug(formatLog('debug', context, message, data));
  }
}