const aiResumeParserService = require('./dist/services/aiResumeParserService').default;
const path = require('path');

async function testAIParser() {
  try {
    // Test with a real resume file
    const testFile = 'backend/uploads/outlook-resumes/1762941448060_ADIKA_MAUL_State_of_FL_Formatted.doc';
    
    console.log('🤖 Testing AI Parser with real resume...\n');
    console.log('File:', testFile);
    console.log('Exists:', require('fs').existsSync(testFile));
    
    const result = await aiResumeParserService.processResumeAttachment(
      path.resolve(testFile),
      'ADIKA_MAUL_State_of_FL_Formatted.doc',
      {
        from: 'test@example.com',
        subject: 'Test Resume',
        receivedDate: new Date()
      }
    );
    
    console.log('\n📊 Result:');
    console.log(JSON.stringify(result, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  }
}

testAIParser();
