/**
 * EMERGENCY DEBUG SCRIPT
 * Run this to see EXACTLY what fields Ceipal sends
 *
 * Usage: node backend/debug-ceipal-fields.js
 */

const RecruiterResume = require('./dist/models/recruiterResume').default;
const mongoose = require('mongoose');

async function debugFields() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ats-resume-optimizer');

    console.log('🔍 Fetching a Ceipal resume from database...\n');

    const resume = await RecruiterResume.findOne({ 'source.type': 'ceipal' });

    if (!resume) {
      console.log('❌ No Ceipal resumes found in database');
      console.log('👉 Please run Ceipal sync first');
      process.exit(1);
    }

    console.log('✅ Found resume!\n');
    console.log('=' + '='.repeat(70));
    console.log('WHAT WE STORED IN DATABASE:');
    console.log('=' + '='.repeat(70));
    console.log('Name:', resume.personalInfo.name);
    console.log('Email:', resume.personalInfo.email);
    console.log('Phone:', resume.personalInfo.phone);
    console.log('Location:', resume.personalInfo.location);
    console.log('\n');

    // Check if we have raw data
    const rawData = resume.source.rawData || resume.rawText;

    if (rawData && typeof rawData === 'object') {
      console.log('=' + '='.repeat(70));
      console.log('RAW CEIPAL API DATA (All Fields):');
      console.log('=' + '='.repeat(70));

      Object.keys(rawData).forEach(key => {
        const value = rawData[key];
        const preview = typeof value === 'string' && value.length > 100
          ? value.substring(0, 100) + '...'
          : JSON.stringify(value);
        console.log(`${key}: ${preview}`);
      });

      console.log('\n');
      console.log('=' + '='.repeat(70));
      console.log('FIELD ANALYSIS:');
      console.log('=' + '='.repeat(70));

      // Find name fields
      const nameFields = Object.keys(rawData).filter(k =>
        k.toLowerCase().includes('name') ||
        k.toLowerCase().includes('candidate') ||
        k.toLowerCase().includes('applicant')
      );
      console.log('🔤 NAME FIELDS:', nameFields);
      nameFields.forEach(f => console.log(`   ${f} = ${rawData[f]}`));

      // Find email fields
      const emailFields = Object.keys(rawData).filter(k =>
        k.toLowerCase().includes('email') ||
        k.toLowerCase().includes('mail')
      );
      console.log('\n📧 EMAIL FIELDS:', emailFields);
      emailFields.forEach(f => console.log(`   ${f} = ${rawData[f]}`));

      // Find phone fields
      const phoneFields = Object.keys(rawData).filter(k =>
        k.toLowerCase().includes('phone') ||
        k.toLowerCase().includes('mobile') ||
        k.toLowerCase().includes('contact')
      );
      console.log('\n📱 PHONE FIELDS:', phoneFields);
      phoneFields.forEach(f => console.log(`   ${f} = ${rawData[f]}`));

      // Find location fields
      const locationFields = Object.keys(rawData).filter(k =>
        k.toLowerCase().includes('city') ||
        k.toLowerCase().includes('location') ||
        k.toLowerCase().includes('address')
      );
      console.log('\n📍 LOCATION FIELDS:', locationFields);
      locationFields.forEach(f => console.log(`   ${f} = ${rawData[f]}`));

    } else {
      console.log('⚠️ No raw data found in resume record');
    }

    console.log('\n');
    console.log('=' + '='.repeat(70));
    console.log('RECOMMENDATION:');
    console.log('=' + '='.repeat(70));
    console.log('Copy the field names above and update ceipalService.ts');
    console.log('Look for the field mapping section around line 1093');
    console.log('=' + '='.repeat(70));

    await mongoose.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

debugFields();
