require('dotenv').config();
const mongoose = require('mongoose');
const RecruiterResume = require('./dist/models/recruiterResume').default;

async function checkOutlookResumes() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('🔌 Connected to MongoDB\n');

    // Get all Outlook resumes
    const outlookResumes = await RecruiterResume.find({ source: 'outlook' });

    console.log(`📊 Total Outlook Resumes: ${outlookResumes.length}\n`);

    if (outlookResumes.length > 0) {
      console.log('📋 Outlook Resumes:');
      console.log('━'.repeat(80));
      
      outlookResumes.forEach((resume, index) => {
        console.log(`\n${index + 1}. ${resume.name || 'NO NAME'}`);
        console.log(`   Email: ${resume.email || 'NO EMAIL'}`);
        console.log(`   Phone: ${resume.phone || 'NO PHONE'}`);
        console.log(`   Location: ${resume.location || 'NO LOCATION'}`);
        console.log(`   Title: ${resume.currentTitle || 'NO TITLE'}`);
        console.log(`   Company: ${resume.currentCompany || 'NO COMPANY'}`);
        console.log(`   Skills: ${resume.skills?.length ? resume.skills.slice(0, 5).join(', ') : 'NONE'}`);
        console.log(`   Experience: ${resume.experienceYears || 0} years`);
        console.log(`   Summary: ${resume.summary ? resume.summary.substring(0, 100) + '...' : 'NO SUMMARY'}`);
        console.log(`   Tags: ${resume.tags?.join(', ') || 'NONE'}`);
        console.log(`   Source Metadata:`, JSON.stringify(resume.sourceMetadata, null, 2));
        console.log(`   File: ${resume.resumeFile?.filename || 'NO FILE'}`);
        console.log(`   Created: ${new Date(resume.dateAdded).toLocaleString()}`);
        console.log(`   ID: ${resume._id}`);
      });
      
      console.log('\n' + '━'.repeat(80));
    } else {
      console.log('⚠️ No Outlook resumes found in database!');
    }

    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkOutlookResumes();
