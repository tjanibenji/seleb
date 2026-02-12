import { config } from 'dotenv';
import { 
  testEmailConnection,
  sendVerificationEmail 
} from './src/utils/email/index.js'; // Keep .js

config();

async function test() {
  console.log('Testing with tsx...');
  const connected = await testEmailConnection();
  console.log('Connected:', connected);
}

test();