export {
  sendEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendPasswordChangedEmail,
  testEmailConnection
} from './email.service.js';

export { emailTemplates } from './email.templates.js';
export type { 
  EmailOptions, 
  EmailRecipient,
  TemplateData 
} from './email.types.js';