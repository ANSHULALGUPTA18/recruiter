require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Get Ceipal config from database
    const db = mongoose.connection;
    const collection = db.collection('ceipalconfigs');
    const config = await collection.findOne({});
    
    if (!config) {
      console.error('❌ No Ceipal config found');
      process.exit(1);
    }
    
    console.log('🔍 Testing Ceipal Endpoints...\n');
    console.log('📋 Config Details:');
    console.log('  Username:', config.username);
    console.log('  Auth Token Endpoint:', config.authTokenEndpoint);
    console.log('  Resume API URL:', config.resumeApiUrl);
    console.log('  Custom Endpoint:', config.customEndpoint);
    
    // Step 1: Get auth token
    console.log('\n1️⃣  Getting Auth Token...');
    const tokenResponse = await axios.post(config.authTokenEndpoint || 'https://api.ceipal.com/v1/createAuthtoken/', {
      email: config.username,
      password: config.password,
      apiKey: config.apiKey
    });
    
    const token = tokenResponse.data?.auth_token;
    console.log('✅ Auth Token:', token?.substring(0, 30) + '...');
    
    // Step 2: Test standard candidates endpoint
    console.log('\n2️⃣  Testing Standard /get_resumes/ Endpoint...');
    try {
      const stdResponse = await axios.get('https://api.ceipal.com/v1/candidate/get_resumes/', {
        headers: { 'Authorization': token },
        params: { limit: 5, page: 1, paging_length: 40 },
        timeout: 15000
      });
      
      const count = stdResponse.data?.length || Object.keys(stdResponse.data || {}).length;
      console.log('✅ Standard Endpoint Result:', count, 'resumes');
      console.log('   Response type:', typeof stdResponse.data);
      console.log('   Keys:', Object.keys(stdResponse.data || {}).slice(0, 5));
    } catch (err) {
      console.error('❌ Standard Endpoint Error:', err.response?.status, err.response?.data?.message || err.message);
    }
    
    // Step 3: Test configured Resume API URL
    console.log('\n3️⃣  Testing Configured Resume API URL...');
    try {
      const configResponse = await axios.get(config.resumeApiUrl, {
        headers: { 'Authorization': token },
        params: { page: 1, paging_length: 40 },
        timeout: 15000
      });
      
      const count = configResponse.data?.results?.length || configResponse.data?.data?.length || 0;
      console.log('✅ Configured URL Result:', count, 'resumes');
      console.log('   Response structure:', Object.keys(configResponse.data));
      console.log('   Total count:', configResponse.data?.count || configResponse.data?.total);
    } catch (err) {
      console.error('❌ Configured URL Error:', err.response?.status, err.response?.data?.message || err.message);
    }
    
    // Step 4: Test custom endpoint
    console.log('\n4️⃣  Testing Custom Endpoint...');
    try {
      const customResponse = await axios.get(config.customEndpoint, {
        headers: { 'Authorization': token },
        params: { page: 1, paging_length: 40 },
        timeout: 15000
      });
      
      const count = customResponse.data?.results?.length || customResponse.data?.data?.length || 0;
      console.log('✅ Custom Endpoint Result:', count, 'resumes');
      console.log('   Response structure:', Object.keys(customResponse.data));
      console.log('   Total count:', customResponse.data?.count || customResponse.data?.total);
    } catch (err) {
      console.error('❌ Custom Endpoint Error:', err.response?.status, err.response?.data?.message || err.message);
    }
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
