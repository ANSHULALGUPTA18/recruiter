/**
 * Clean Unknown Resumes from Database
 * Removes all resumes with "Unknown" name or failed processing
 */

require('dotenv').config();
const mongoose = require('mongoose');
const RecruiterResume = require('./dist/models/recruiterResume').default;

async function cleanUnknownResumes() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Find all unknown resumes
    const unknownResumes = await RecruiterResume.find({
      $or: [
        { 'personalInfo.name': 'Unknown' },
        { 'personalInfo.name': { $regex: /^unknown$/i } },
        { processed: false },
        { processingErrors: { $exists: true, $ne: [] } }
      ]
    });

    console.log(`📊 Found ${unknownResumes.length} unknown/failed resumes\n`);

    if (unknownResumes.length === 0) {
      console.log('✅ No unknown resumes to clean!');
      await mongoose.disconnect();
      return;
    }

    // Display details
    console.log('📋 Resumes to be deleted:');
    unknownResumes.forEach((resume, index) => {
      console.log(`   ${index + 1}. Name: "${resume.personalInfo.name}", Source: ${resume.source?.email || 'N/A'}, Subject: ${resume.source?.subject || 'N/A'}`);
    });

    // Delete them
    console.log('\n🗑️  Deleting unknown resumes...');
    const result = await RecruiterResume.deleteMany({
      $or: [
        { 'personalInfo.name': 'Unknown' },
        { 'personalInfo.name': { $regex: /^unknown$/i } },
        { processed: false },
        { processingErrors: { $exists: true, $ne: [] } }
      ]
    });

    console.log(`✅ Deleted ${result.deletedCount} unknown resumes\n`);

    // Show remaining count
    const remaining = await RecruiterResume.countDocuments();
    console.log(`📊 Remaining resumes in database: ${remaining}`);

    await mongoose.disconnect();
    console.log('\n✅ Cleanup complete!');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Run the cleanup
cleanUnknownResumes();
