/**
 * CEIPAL FIELD INSPECTOR
 * Reads config from database and shows actual field names from API
 *
 * Usage: node backend/inspect-ceipal-fields.js
 */

const mongoose = require('mongoose');
const axios = require('axios');
require('dotenv').config();

async function inspectFields() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ats-resume-optimizer');
    console.log('✅ Connected to MongoDB\n');

    // Get Ceipal config
    const CeipalConfig = mongoose.model('CeipalConfig', new mongoose.Schema({}, { strict: false }));
    const config = await CeipalConfig.findOne({ userId: 'default-user' });

    if (!config) {
      console.log('❌ No Ceipal configuration found in database');
      console.log('👉 Please configure Ceipal in the frontend first');
      process.exit(1);
    }

    console.log('📋 Ceipal Configuration Found:');
    console.log('   Username:', config.username ? '✅ Set' : '❌ Missing');
    console.log('   Password:', config.password ? '✅ Set' : '❌ Missing');
    console.log('   API Key:', config.apiKey ? '✅ Set' : '❌ Missing');
    console.log('   Resume URL:', config.resumeApiUrl || config.customEndpoint || '❌ Missing');
    console.log('');

    if (!config.username || !config.password || !config.apiKey) {
      console.log('❌ Missing required credentials');
      process.exit(1);
    }

    // Step 1: Authenticate
    console.log('🔐 Authenticating with Ceipal...');
    const authUrl = 'https://vendor.ilabor360.com/rest/authenticate/login';

    const authResponse = await axios.post(authUrl, {
      username: config.username,
      password: config.password
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });

    const accessToken = authResponse.data.access_token;
    console.log('✅ Authentication successful\n');

    // Step 2: Fetch one resume
    const resumeUrl = config.resumeApiUrl || config.customEndpoint;
    console.log(`📥 Fetching sample resume from: ${resumeUrl}\n`);

    const headers = {
      'Authorization': `Bearer ${accessToken}`,
      'X-API-KEY': config.apiKey
    };

    const response = await axios.get(resumeUrl, {
      headers,
      params: {
        page: 1,
        paging_length: 1
      },
      timeout: 15000
    });

    const resumes = response.data.results || response.data.data || [];

    if (resumes.length === 0) {
      console.log('❌ No resumes found in Ceipal');
      process.exit(1);
    }

    const sample = resumes[0];

    // Display all fields
    console.log('═'.repeat(80));
    console.log('ALL CEIPAL API FIELDS:');
    console.log('═'.repeat(80));

    const allFields = Object.keys(sample);
    console.log(`\n📋 Total fields: ${allFields.length}\n`);

    allFields.forEach(field => {
      const value = sample[field];
      let display = value;

      if (typeof value === 'string' && value.length > 80) {
        display = value.substring(0, 80) + '...';
      } else if (typeof value === 'object') {
        display = JSON.stringify(value).substring(0, 80);
      }

      console.log(`${field.padEnd(35)} = ${display}`);
    });

    // Analyze candidate info fields
    console.log('\n' + '═'.repeat(80));
    console.log('CANDIDATE INFORMATION ANALYSIS:');
    console.log('═'.repeat(80));

    // Name fields
    const nameFields = allFields.filter(f =>
      f.toLowerCase().includes('name') ||
      f.toLowerCase().includes('candidate') ||
      f.toLowerCase().includes('first') ||
      f.toLowerCase().includes('last')
    );
    console.log('\n🔤 NAME-RELATED FIELDS:');
    if (nameFields.length > 0) {
      nameFields.forEach(f => {
        console.log(`   ${f.padEnd(30)} = "${sample[f]}"`);
      });
    } else {
      console.log('   ❌ No name fields found!');
    }

    // Email fields
    const emailFields = allFields.filter(f =>
      f.toLowerCase().includes('email') ||
      f.toLowerCase().includes('mail')
    );
    console.log('\n📧 EMAIL-RELATED FIELDS:');
    if (emailFields.length > 0) {
      emailFields.forEach(f => {
        console.log(`   ${f.padEnd(30)} = "${sample[f]}"`);
      });
    } else {
      console.log('   ❌ No email fields found!');
    }

    // Phone fields
    const phoneFields = allFields.filter(f =>
      f.toLowerCase().includes('phone') ||
      f.toLowerCase().includes('mobile') ||
      f.toLowerCase().includes('contact')
    );
    console.log('\n📱 PHONE-RELATED FIELDS:');
    if (phoneFields.length > 0) {
      phoneFields.forEach(f => {
        console.log(`   ${f.padEnd(30)} = "${sample[f]}"`);
      });
    } else {
      console.log('   ❌ No phone fields found!');
    }

    // Location fields
    const locationFields = allFields.filter(f =>
      f.toLowerCase().includes('city') ||
      f.toLowerCase().includes('location') ||
      f.toLowerCase().includes('address') ||
      f.toLowerCase().includes('state')
    );
    console.log('\n📍 LOCATION-RELATED FIELDS:');
    if (locationFields.length > 0) {
      locationFields.forEach(f => {
        console.log(`   ${f.padEnd(30)} = "${sample[f]}"`);
      });
    } else {
      console.log('   ❌ No location fields found!');
    }

    // Show full sample data (stringified)
    console.log('\n' + '═'.repeat(80));
    console.log('COMPLETE SAMPLE RECORD (first 1000 chars):');
    console.log('═'.repeat(80));
    console.log(JSON.stringify(sample, null, 2).substring(0, 1000) + '...');

    console.log('\n' + '═'.repeat(80));
    console.log('✅ Inspection complete!');
    console.log('═'.repeat(80));

    await mongoose.disconnect();

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
    process.exit(1);
  }
}

inspectFields();
