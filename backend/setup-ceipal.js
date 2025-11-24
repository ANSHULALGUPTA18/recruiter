#!/usr/bin/env node
/**
 * Ceipal Configuration Setup Script
 * Run this to configure Ceipal before syncing resumes
 */

const axios = require('axios');
const readline = require('readline');

const API_BASE = 'http://localhost:5000/api/ceipal';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise(resolve => {
    rl.question(prompt, resolve);
  });
}

async function setupCeipal() {
  console.log('\n🔧 Ceipal Configuration Setup\n');
  console.log('This will configure your Ceipal API credentials.\n');

  try {
    // Collect credentials
    const email = await question('📧 Email (Ceipal login): ');
    const password = await question('🔐 Password (Ceipal login): ');
    const apiKey = await question('🔑 API Key (from Ceipal): ');
    const resumeApiUrl = await question('📍 Resume API URL (e.g., https://api.ceipal.com/v1/getApplicants/): ');
    const mockMode = (await question('🧪 Use Mock Mode? (y/n): ')).toLowerCase() === 'y';

    console.log('\n📤 Sending configuration...\n');

    // Send config to backend
    const response = await axios.post(`${API_BASE}/config`, {
      userId: 'default-user',
      username: email,
      password: password,
      apiKey: apiKey,
      resumeApiUrl: resumeApiUrl,
      mockMode: mockMode
    });

    if (response.data.success) {
      console.log('✅ Configuration saved successfully!\n');

      // Test connection
      const testResponse = await axios.post(`${API_BASE}/test-connection`, {
        userId: 'default-user'
      });

      if (testResponse.data.success) {
        console.log('✅ Connection test PASSED!\n');
        console.log('🎉 You can now sync resumes from Ceipal.\n');
      } else {
        console.log('⚠️ Connection test FAILED\n');
        console.log(`Error: ${testResponse.data.error}\n`);
        console.log('Please verify your credentials and API URL.\n');
      }
    }

    rl.close();
  } catch (error) {
    console.error('❌ Error during setup:', error.message);
    rl.close();
    process.exit(1);
  }
}

setupCeipal();
