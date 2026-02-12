// Core email interfaces
export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface EmailRecipient {
  email: string;
  name?: string;
}

// Template data types that work with exactOptionalPropertyTypes
export type TemplateData = {
  name?: string | undefined;
  token?: string;
  [key: string]: any;
};

// Specific template data types
// 🆕 Removed: VerificationTemplateData

export interface ResetTemplateData {
  name?: string | undefined;
  token: string;
}

export interface WelcomeTemplateData {
  name?: string | undefined;
}

// Email configuration
export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}