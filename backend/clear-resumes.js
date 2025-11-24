/**
 * Clear all existing resumes to prepare for fresh sync
 */

const mongoose = require('mongoose');
require('dotenv').config();

async function clearResumes() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ats-resume-optimizer');
    console.log('✅ Connected to MongoDB\n');

    const RecruiterResume = mongoose.model('RecruiterResume', new mongoose.Schema({}, { strict: false }));

    const count = await RecruiterResume.countDocuments();
    console.log(`📊 Found ${count} resumes in database`);

    if (count === 0) {
      console.log('✅ Database already empty');
      process.exit(0);
    }

    console.log('🗑️  Deleting all resumes...');
    const result = await RecruiterResume.deleteMany({});

    console.log(`✅ Deleted ${result.deletedCount} resumes`);
    console.log('\n📝 Next step: Run Ceipal sync from the frontend');

    await mongoose.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

clearResumes();
