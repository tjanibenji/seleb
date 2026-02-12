import {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendPasswordChangedEmail,
  testEmailConnection
} from '../src/utils/email/email.service.ts'

/**
 * Email Service Test Suite
 * 
 * Tests the email service with real emails or Ethereal (fake SMTP) for development
 */

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

const log = {
  section: (title: string) => console.log(`\n${colors.blue}${colors.bright}═══ ${title} ═══${colors.reset}`),
  success: (msg: string) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg: string) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  info: (msg: string) => console.log(`${colors.yellow}ℹ${colors.reset} ${msg}`),
  result: (msg: string) => console.log(`  ${msg}`)
};

// Test utilities
async function runTest(name: string, fn: () => Promise<boolean>): Promise<boolean> {
  try {
    log.info(`Testing: ${name}`);
    const result = await fn();
    if (result) {
      log.success(`${name}`);
    } else {
      log.error(`${name} - returned false`);
    }
    return result;
  } catch (error) {
    log.error(`${name} - ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

// Main test runner
async function runTests() {
  log.section('Email Service Tests');
  
  // Check environment variables
  log.section('Environment Configuration');
  const requiredEnvVars = ['EMAIL_HOST', 'EMAIL_PORT', 'EMAIL_USER', 'EMAIL_PASS', 'EMAIL_FROM', 'FRONTEND_URL'];
  const missingVars = requiredEnvVars.filter(v => !process.env[v]);
  
  if (missingVars.length > 0) {
    log.error(`Missing environment variables: ${missingVars.join(', ')}`);
    log.info('Set these in your .env file before running tests');
    return;
  }
  
  log.success('All required environment variables configured');
  log.result(`Email Host: ${process.env.EMAIL_HOST}`);
  log.result(`Email User: ${process.env.EMAIL_USER}`);
  log.result(`Frontend URL: ${process.env.FRONTEND_URL}`);

  // Test 1: Connection
  log.section('Test 1: Email Connection');
  const connectionOk = await runTest('Email service connection', testEmailConnection);
  
  if (!connectionOk) {
    log.error('Cannot continue - email service not connected');
    log.info('Check your EMAIL_HOST, EMAIL_PORT, EMAIL_USER, and EMAIL_PASS settings');
    return;
  }

  // Get test recipient email
  const testEmail = process.env.TEST_EMAIL_RECIPIENT || process.env.EMAIL_USER;
  if (!testEmail) {
    log.error('No test email recipient configured');
    log.info('Set TEST_EMAIL_RECIPIENT env var or EMAIL_USER will be used');
    return;
  }

  log.info(`Test recipient: ${testEmail}`);

  // Test 2: Generic email
  log.section('Test 2: Generic Email');
  await runTest('Send generic email', async () => {
    return sendEmail({
      to: testEmail,
      subject: 'Test Email - Generic',
      html: '<h1>Test Email</h1><p>This is a test of the email service.</p>'
    });
  });

  // Test 3: Verification email
  log.section('Test 3: Verification Email');
  await runTest('Send verification email (with name)', async () => {
    return sendVerificationEmail(testEmail, 'test-token-12345', 'John Doe');
  });

  await runTest('Send verification email (without name)', async () => {
    return sendVerificationEmail(testEmail, 'test-token-67890');
  });

  // Test 4: Password reset email
  log.section('Test 4: Password Reset Email');
  await runTest('Send password reset email (with name)', async () => {
    return sendPasswordResetEmail(testEmail, 'reset-token-12345', 'Jane Smith');
  });

  await runTest('Send password reset email (without name)', async () => {
    return sendPasswordResetEmail(testEmail, 'reset-token-67890');
  });

  // Test 5: Welcome email
  log.section('Test 5: Welcome Email');
  await runTest('Send welcome email (with name)', async () => {
    return sendWelcomeEmail(testEmail, 'Alex Johnson');
  });

  await runTest('Send welcome email (without name)', async () => {
    return sendWelcomeEmail(testEmail);
  });

  // Test 6: Password changed notification
  log.section('Test 6: Password Changed Notification');
  await runTest('Send password changed email (with name)', async () => {
    return sendPasswordChangedEmail(testEmail, 'Maria Garcia');
  });

  await runTest('Send password changed email (without name)', async () => {
    return sendPasswordChangedEmail(testEmail);
  });

  // Summary
  log.section('Tests Complete');
  log.info('Check your email inbox or Ethereal dashboard for received emails');
}

// Run tests
runTests().catch(error => {
  log.error(`Test suite failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});