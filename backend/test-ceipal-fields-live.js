/**
 * LIVE CEIPAL FIELD INSPECTOR
 * Fetches directly from Ceipal API and shows ALL field names
 *
 * Usage: node backend/test-ceipal-fields-live.js
 */

require('dotenv').config();
const axios = require('axios');

async function inspectCeipalFields() {
  try {
    console.log('🔍 Connecting to Ceipal API...\n');

    // Step 1: Get access token
    const authUrl = 'https://vendor.ilabor360.com/rest/authenticate/login';
    const authData = {
      username: process.env.CEIPAL_USERNAME,
      password: process.env.CEIPAL_PASSWORD
    };

    console.log('🔐 Authenticating with Ceipal...');
    const authResponse = await axios.post(authUrl, authData);
    const accessToken = authResponse.data.access_token;
    console.log('✅ Authentication successful\n');

    // Step 2: Fetch just 1 resume to inspect
    const resumeUrl = 'https://vendor.ilabor360.com/rest/submission/vendor/list';
    const headers = {
      'Authorization': `Bearer ${accessToken}`,
      'X-API-KEY': process.env.CEIPAL_API_KEY
    };

    console.log('📥 Fetching sample resume from Ceipal...');
    const response = await axios.get(resumeUrl, {
      headers,
      params: {
        page: 1,
        paging_length: 1  // Just get 1 resume
      }
    });

    const resumes = response.data.data || [];

    if (resumes.length === 0) {
      console.log('❌ No resumes found in Ceipal');
      process.exit(1);
    }

    const sampleResume = resumes[0];

    console.log('✅ Got sample resume!\n');
    console.log('═'.repeat(80));
    console.log('ALL FIELDS FROM CEIPAL API:');
    console.log('═'.repeat(80));

    // Show ALL fields
    const allFields = Object.keys(sampleResume);
    console.log(`\n📋 Total fields: ${allFields.length}\n`);

    allFields.forEach(field => {
      const value = sampleResume[field];
      let displayValue = value;

      if (typeof value === 'string' && value.length > 100) {
        displayValue = value.substring(0, 100) + '...';
      } else if (typeof value === 'object') {
        displayValue = JSON.stringify(value).substring(0, 100);
      }

      console.log(`${field.padEnd(30)} = ${displayValue}`);
    });

    console.log('\n' + '═'.repeat(80));
    console.log('CANDIDATE INFORMATION FIELDS:');
    console.log('═'.repeat(80));

    // Find name-related fields
    const nameFields = allFields.filter(f =>
      f.toLowerCase().includes('name') ||
      f.toLowerCase().includes('candidate') ||
      f.toLowerCase().includes('first') ||
      f.toLowerCase().includes('last')
    );
    console.log('\n🔤 NAME-RELATED FIELDS:');
    nameFields.forEach(f => {
      console.log(`   ${f} = ${sampleResume[f]}`);
    });

    // Find email fields
    const emailFields = allFields.filter(f =>
      f.toLowerCase().includes('email') ||
      f.toLowerCase().includes('mail')
    );
    console.log('\n📧 EMAIL-RELATED FIELDS:');
    emailFields.forEach(f => {
      console.log(`   ${f} = ${sampleResume[f]}`);
    });

    // Find phone fields
    const phoneFields = allFields.filter(f =>
      f.toLowerCase().includes('phone') ||
      f.toLowerCase().includes('mobile') ||
      f.toLowerCase().includes('contact')
    );
    console.log('\n📱 PHONE-RELATED FIELDS:');
    phoneFields.forEach(f => {
      console.log(`   ${f} = ${sampleResume[f]}`);
    });

    // Find location fields
    const locationFields = allFields.filter(f =>
      f.toLowerCase().includes('city') ||
      f.toLowerCase().includes('location') ||
      f.toLowerCase().includes('address') ||
      f.toLowerCase().includes('state') ||
      f.toLowerCase().includes('country')
    );
    console.log('\n📍 LOCATION-RELATED FIELDS:');
    locationFields.forEach(f => {
      console.log(`   ${f} = ${sampleResume[f]}`);
    });

    console.log('\n' + '═'.repeat(80));
    console.log('💡 WHAT TO DO NEXT:');
    console.log('═'.repeat(80));
    console.log('1. Look at the NAME-RELATED FIELDS above');
    console.log('2. Find the field that contains the candidate name');
    console.log('3. Update ceipalService.ts around line 1093');
    console.log('4. Change the field mapping to use the correct field name');
    console.log('═'.repeat(80));
    console.log('\n✅ Inspection complete!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    process.exit(1);
  }
}

inspectCeipalFields();
