import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import RecruiterResume from '../models/recruiterResume';

/**
 * AI Resume Parser Integration Service
 * Connects Outlook email processing with Python AI parser
 */

interface AIParseResult {
  success: boolean;
  stage: string;
  confidence: number;
  data: {
    name: string;
    email: string;
    phone: string;
    location: string;
    summary: string;
    skills: string[];
    experience: any[];
    education: any[];
    certifications: string[];
  };
  errors: string[];
}

class AIResumeParserService {
  private pythonPath: string;
  private scriptPath: string;
  private minConfidence: number = 0.85;

  constructor() {
    this.pythonPath = process.env.PYTHON_PATH || 'python';
    // Path from compiled dist/services to ai-matching-service
    this.scriptPath = path.join(__dirname, '../../../ai-matching-service/ai_resume_parser.py');
  }

  /**
   * Process resume attachment using AI parser
   */
  async processResumeAttachment(
    attachmentPath: string,
    filename: string,
    emailData: {
      from: string;
      subject: string;
      receivedDate: Date;
    }
  ): Promise<{ success: boolean; resume?: any; error?: string }> {
    try {
      console.log(`🤖 AI Processing: ${filename}`);

      // Call Python AI parser
      const parseResult = await this.callPythonParser(attachmentPath, filename);

      if (!parseResult.success) {
        console.log(`❌ AI Parse failed at stage: ${parseResult.stage}`);
        console.log(`   Errors: ${parseResult.errors.join(', ')}`);
        
        return {
          success: false,
          error: parseResult.errors.join('; ')
        };
      }

      console.log(`✅ AI Parse successful (confidence: ${(parseResult.confidence * 100).toFixed(1)}%)`);

      // Convert to RecruiterResume format
      const resumeData = this.convertToResumeFormat(parseResult.data, emailData, attachmentPath);

      // Save to database
      const resume = await RecruiterResume.create(resumeData);

      console.log(`✅ Resume saved: ${resume._id}`);

      return {
        success: true,
        resume: resume.toObject()
      };

    } catch (error: any) {
      console.error('❌ AI Resume processing error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Call Python AI parser script
   */
  private async callPythonParser(
    attachmentPath: string,
    filename: string
  ): Promise<AIParseResult> {
    return new Promise((resolve, reject) => {
      // Use raw string literals for Windows paths
      const aiServicePath = path.dirname(this.scriptPath).replace(/\\/g, '/');
      const normalizedAttachmentPath = attachmentPath.replace(/\\/g, '/');
      
      const pythonScript = `
import sys
import json
sys.path.insert(0, r'${aiServicePath}')
from ai_resume_parser import process_outlook_resume_attachment

result = process_outlook_resume_attachment(r'${normalizedAttachmentPath}', '${filename}')
print(json.dumps(result))
`;

      const pythonProcess = spawn(this.pythonPath, ['-c', pythonScript]);

      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Python process exited with code ${code}: ${stderr}`));
          return;
        }

        try {
          // Extract JSON from stdout (may have other logs)
          const jsonMatch = stdout.match(/\{[\s\S]*\}/);
          if (!jsonMatch) {
            reject(new Error('No JSON output from Python parser'));
            return;
          }

          const result = JSON.parse(jsonMatch[0]);
          resolve(result);
        } catch (error: any) {
          reject(new Error(`Failed to parse Python output: ${error.message}`));
        }
      });

      // Timeout after 60 seconds
      setTimeout(() => {
        pythonProcess.kill();
        reject(new Error('Python parser timeout'));
      }, 60000);
    });
  }

  /**
   * Convert AI parsed data to RecruiterResume format
   */
  private convertToResumeFormat(
    aiData: any,
    emailData: { from: string; subject: string; receivedDate: Date },
    filePath: string
  ): any {
    // Extract experience years from experience array
    const experienceYears = aiData.experience?.length > 0
      ? aiData.experience.length * 2 // Rough estimate: 2 years per job
      : 0;

    // Determine experience level based on years
    let experienceLevel = 'Junior (0-2)';
    if (experienceYears >= 5) experienceLevel = 'Senior (5+)';
    else if (experienceYears >= 2) experienceLevel = 'Mid-Level (2-5)';

    // Extract primary skills (first 5) and secondary skills (rest)
    const allSkills = aiData.skills || [];
    const primarySkills = allSkills.slice(0, 5);
    const secondarySkills = allSkills.slice(5);

    return {
      // Personal Information (REQUIRED: name)
      personalInfo: {
        name: aiData.name || 'Unknown',
        email: aiData.email || emailData.from || '',
        phone: aiData.phone || '',
        location: aiData.location || '',
        currentCompany: aiData.experience?.[0]?.company || ''
      },

      // Professional Details
      professionalDetails: {
        totalExperience: experienceYears,
        currentJobTitle: aiData.experience?.[0]?.title || '',
        currentCTC: '',
        expectedCTC: '',
        noticePeriod: ''
      },

      // Skills Categorization
      skills: {
        primary: primarySkills,
        secondary: secondarySkills,
        frameworks: [],
        databases: [],
        cloudPlatforms: [],
        tools: []
      },

      // Categorization
      categories: {
        primaryCategory: 'General',
        specificSkills: primarySkills,
        experienceLevel: experienceLevel
      },

      // Experience
      experience: aiData.experience?.map((exp: any) => ({
        company: exp.company || '',
        title: exp.title || '',
        duration: exp.duration || '',
        description: exp.description || ''
      })) || [],

      // Education
      education: aiData.education?.map((edu: any) => ({
        degree: edu.degree || '',
        institution: edu.institution || '',
        year: edu.year || '',
        cgpa: edu.cgpa || ''
      })) || [],

      // Certifications
      certifications: aiData.certifications || [],

      // Projects
      projects: [],

      // Source Information (REQUIRED: type)
      source: {
        type: 'outlook',
        email: emailData.from,
        subject: emailData.subject,
        receivedDate: emailData.receivedDate,
        outlookMessageId: '',
        syncedBy: 'ai-parser'
      },

      // File Information (REQUIRED: fileName, filePath)
      file: {
        fileName: path.basename(filePath),
        filePath: filePath,
        fileUrl: '',
        fileType: path.extname(filePath).slice(1) // Remove the dot
      },

      // Scoring
      scores: {
        overall: 70,
        skillRelevance: 70,
        experienceQuality: 70,
        educationScore: 70,
        freshnessScore: 90,
        resumeQuality: 70
      },

      // Status & Tags
      status: 'active',
      tags: ['ai-parsed', 'outlook-import'],

      // Metadata
      rawText: aiData.summary || '',
      processed: true,
      notes: `AI-parsed with ${(aiData.confidence || 0.5) * 100}% confidence`,
      dateAdded: new Date(),
      lastUpdated: new Date()
    };
  }

  /**
   * Get MIME type from file extension
   */
  private getMimeType(filePath: string): string {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes: { [key: string]: string } = {
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.txt': 'text/plain',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg'
    };
    return mimeTypes[ext] || 'application/octet-stream';
  }

  /**
   * Batch process multiple attachments
   */
  async processMultipleResumes(
    attachments: Array<{ path: string; filename: string }>,
    emailData: { from: string; subject: string; receivedDate: Date }
  ): Promise<{
    successful: number;
    failed: number;
    results: Array<{ filename: string; success: boolean; resume?: any; error?: string }>;
  }> {
    const results = [];
    let successful = 0;
    let failed = 0;

    for (const attachment of attachments) {
      const result = await this.processResumeAttachment(
        attachment.path,
        attachment.filename,
        emailData
      );

      results.push({
        filename: attachment.filename,
        ...result
      });

      if (result.success) {
        successful++;
      } else {
        failed++;
      }
    }

    return { successful, failed, results };
  }

  /**
   * Get AI parser statistics
   */
  async getParserStats(): Promise<{
    totalProcessed: number;
    successful: number;
    failed: number;
    averageConfidence: number;
  }> {
    // Get all resumes parsed with AI
    const aiResumes = await RecruiterResume.find({
      tags: 'ai-parsed',
      source: 'outlook'
    });

    const totalProcessed = aiResumes.length;
    const successful = aiResumes.filter(r => 
      r.personalInfo?.email && 
      (r.skills?.primary?.length > 0 || r.skills?.secondary?.length > 0)
    ).length;
    const failed = totalProcessed - successful;

    // Average confidence would require storing it in the resume document
    // For now, return a placeholder
    const averageConfidence = successful / totalProcessed || 0;

    return {
      totalProcessed,
      successful,
      failed,
      averageConfidence
    };
  }
}

export default new AIResumeParserService();
