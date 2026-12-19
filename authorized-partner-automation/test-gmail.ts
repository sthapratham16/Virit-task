import { getLatestOTP } from './config/gmail_otp';

async function testGmail() {
  try {
    console.log('Checking Gmail for OTP...');

    const otp = await getLatestOTP(undefined, 30000);

    console.log('OTP retrieved successfully!');
    console.log('OTP:', otp);
  } catch (error) {
    console.error('Gmail OTP test failed:', error);
  }
}

testGmail();
