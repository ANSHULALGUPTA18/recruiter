/**
 * Test script to see actual Ceipal API response structure
 * Run: node backend/test-ceipal-response.js
 */

const axios = require('axios');
const CeipalConfig = require('./dist/models/ceipalConfig').default;
const mongoose = require('mongoose');

async function testCeipalResponse() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ats-resume-optimizer');

    console.log('📊 Fetching Ceipal config...');
    const config = await CeipalConfig.findOne({ userId: 'default-user' });

    if (!config) {
      console.error('❌ No Ceipal config found');
      process.exit(1);
    }

    console.log('✅ Config found');
    console.log('📍 Resume API URL:', config.resumeApiUrl);

    // Generate token
    console.log('🔐 Generating access token...');
    const authResponse = await axios.post('https://api.ceipal.com/v1/createAuthtoken/', {
      email: config.username,
      password: config.password,
      api_key: config.apiKey
    });

    const token = authResponse.data.access_token || authResponse.data.token;
    console.log('✅ Token generated');

    // Fetch one resume
    console.log('📥 Fetching sample resume...');
    const response = await axios.get(config.resumeApiUrl, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      params: {
        page: 1,
        paging_length: 1
      }
    });

    const results = response.data.results || response.data.data || [];
    if (results.length > 0) {
      const sample = results[0];
      console.log('\n📋 SAMPLE RESUME FIELDS:');
      console.log('='.repeat(60));
      Object.keys(sample).forEach(key => {
        const value = sample[key];
        const preview = typeof value === 'string' && value.length > 50
          ? value.substring(0, 50) + '...'
          : value;
        console.log(`${key}: ${JSON.stringify(preview)}`);
      });
      console.log('='.repeat(60));

      console.log('\n💡 RECOMMENDED FIELD MAPPING:');
      console.log('Name fields:', Object.keys(sample).filter(k =>
        k.toLowerCase().includes('name') || k.toLowerCase().includes('candidate')
      ));
      console.log('Email fields:', Object.keys(sample).filter(k =>
        k.toLowerCase().includes('email')
      ));
      console.log('Phone fields:', Object.keys(sample).filter(k =>
        k.toLowerCase().includes('phone') || k.toLowerCase().includes('contact') || k.toLowerCase().includes('mobile')
      ));
      console.log('Location fields:', Object.keys(sample).filter(k =>
        k.toLowerCase().includes('city') || k.toLowerCase().includes('location') || k.toLowerCase().includes('address')
      ));
    } else {
      console.log('❌ No resumes found in response');
    }

    await mongoose.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    process.exit(1);
  }
}

testCeipalResponse();
