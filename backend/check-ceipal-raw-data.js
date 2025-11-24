#!/usr/bin/env node
/**
 * Check what data Ceipal actually returned
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });

const resumeSchema = new mongoose.Schema({}, { strict: false });
const Resume = mongoose.model('Resume', resumeSchema, 'resumes');

async function checkRawData() {
  try {
    console.log('\n🔍 Checking Ceipal Raw Data...\n');

    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ats_resume_optimizer');
    
    // Get first resume with Ceipal source
    const resume = await Resume.findOne({
      'sources.type': 'ceipal'
    });

    if (resume) {
      console.log('📄 Resume Found:\n');
      console.log('Full Name:', resume.fullName);
      console.log('Email:', resume.email);
      console.log('Phone:', resume.phone);
      
      const ceipalSource = resume.sources.find(s => s.type === 'ceipal');
      
      if (ceipalSource && ceipalSource.rawData) {
        console.log('\n📊 Raw Ceipal Data (Available Fields):\n');
        
        const data = ceipalSource.rawData;
        const fields = Object.keys(data);
        
        console.log('Fields:', fields);
        console.log('\nData Preview:');
        console.log(JSON.stringify(data, null, 2));
        
        console.log('\n💡 Possible field mappings:');
        
        // Check for name fields
        const nameFields = fields.filter(f => 
          f.toLowerCase().includes('name') || 
          f.toLowerCase().includes('candidate')
        );
        console.log('  Names:', nameFields);
        
        // Check for email fields
        const emailFields = fields.filter(f => 
          f.toLowerCase().includes('email') || 
          f.toLowerCase().includes('mail')
        );
        console.log('  Emails:', emailFields);
        
        // Check for phone fields
        const phoneFields = fields.filter(f => 
          f.toLowerCase().includes('phone') || 
          f.toLowerCase().includes('number') ||
          f.toLowerCase().includes('contact')
        );
        console.log('  Phones:', phoneFields);
        
        // Check for skill fields
        const skillFields = fields.filter(f => 
          f.toLowerCase().includes('skill') || 
          f.toLowerCase().includes('tech')
        );
        console.log('  Skills:', skillFields);
      }
    } else {
      console.log('❌ No Ceipal resumes found');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkRawData();
