/**
 * Check what resumes are actually in the database
 */

const mongoose = require('mongoose');
require('dotenv').config();

async function checkResumes() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ats-resume-optimizer');
    console.log('✅ Connected to MongoDB\n');

    const RecruiterResume = mongoose.model('RecruiterResume', new mongoose.Schema({}, { strict: false }));

    // Check total count
    const totalCount = await RecruiterResume.countDocuments();
    console.log(`📊 Total resumes in database: ${totalCount}\n`);

    if (totalCount === 0) {
      console.log('❌ No resumes found');
      process.exit(0);
    }

    // Get one sample resume
    const sample = await RecruiterResume.findOne();

    console.log('═'.repeat(80));
    console.log('SAMPLE RESUME:');
    console.log('═'.repeat(80));
    console.log('ID:', sample._id);
    console.log('Name:', sample.personalInfo?.name);
    console.log('Email:', sample.personalInfo?.email);
    console.log('Phone:', sample.personalInfo?.phone);
    console.log('Source Type:', sample.source?.type);
    console.log('Ceipal Submission ID:', sample.source?.ceipalSubmissionId);
    console.log('');

    // Check if we have raw data
    console.log('Has source.rawData?', sample.source?.rawData ? 'YES' : 'NO');
    console.log('Has rawText?', sample.rawText ? 'YES' : 'NO');

    // If we have rawData, show it
    if (sample.source?.rawData) {
      const rawData = sample.source.rawData;
      console.log('\n📋 RAW DATA FIELDS:', Object.keys(rawData).join(', '));

      console.log('\n' + '═'.repeat(80));
      console.log('RAW DATA CONTENT:');
      console.log('═'.repeat(80));
      console.log(JSON.stringify(rawData, null, 2).substring(0, 1500));
    }

    // Count by source type
    console.log('\n' + '═'.repeat(80));
    console.log('RESUMES BY SOURCE:');
    console.log('═'.repeat(80));

    const bySource = await RecruiterResume.aggregate([
      {
        $group: {
          _id: '$source.type',
          count: { $sum: 1 }
        }
      }
    ]);

    bySource.forEach(src => {
      console.log(`${src._id || 'unknown'}: ${src.count}`);
    });

    // Show first 5 resume names
    console.log('\n' + '═'.repeat(80));
    console.log('FIRST 5 RESUME NAMES:');
    console.log('═'.repeat(80));

    const first5 = await RecruiterResume.find().limit(5);
    first5.forEach((r, i) => {
      console.log(`${i + 1}. ${r.personalInfo?.name || 'NO NAME'} (${r.source?.type || 'unknown'})`);
    });

    await mongoose.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkResumes();
