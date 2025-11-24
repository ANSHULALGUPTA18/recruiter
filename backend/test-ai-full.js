// Test AI Resume Parser with actual resume file
const path = require('path');
const fs = require('fs');

// Load the compiled TypeScript service (default export)
const aiResumeParserService = require('./dist/services/aiResumeParserService').default;

async function testAIParser() {
  console.log('🧪 Testing AI Resume Parser...\n');
  
  // Get a sample resume file from uploads
  const uploadsDir = path.join(__dirname, 'uploads', 'outlook-resumes');
  const files = fs.readdirSync(uploadsDir);
  
  if (files.length === 0) {
    console.log('❌ No resume files found in uploads directory');
    return;
  }
  
  // Test with first 3 files
  const testFiles = files.slice(0, 3);
  
  for (const file of testFiles) {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`📄 Testing: ${file}`);
    console.log('='.repeat(80));
    
    const filePath = path.join(uploadsDir, file);
    
    try {
      const result = await aiResumeParserService.processResumeAttachment(
        filePath,
        file,
        {
          from: 'test@example.com',
          subject: 'Test Resume',
          receivedDate: new Date()
        }
      );
      
      if (result.success) {
        console.log('\n✅ AI PARSING SUCCESSFUL!\n');
        console.log('👤 Candidate:', result.resume.name || 'Unknown');
        console.log('📧 Email:', result.resume.email || 'Not found');
        console.log('📱 Phone:', result.resume.phone || 'Not found');
        console.log('📍 Location:', result.resume.location || 'Not specified');
        console.log('💼 Experience:', result.resume.experience?.length || 0, 'positions');
        console.log('🎓 Education:', result.resume.education?.length || 0, 'entries');
        console.log('⭐ Skills:', result.resume.skills?.length || 0, 'skills');
        console.log('🎯 Overall Score:', result.resume.scores?.overall || 0);
      } else {
        console.log('\n❌ AI PARSING FAILED');
        console.log('Error:', result.error);
      }
    } catch (error) {
      console.log('\n❌ ERROR:', error.message);
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('✅ Test complete!');
}

testAIParser().catch(console.error);
