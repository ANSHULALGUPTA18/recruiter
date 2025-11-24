import express, { Request, Response } from 'express';
import axios from 'axios';
import ceipalService from '../services/ceipalService';
import UnifiedJob from '../models/unifiedJob';
import CeipalConfig from '../models/ceipalConfig';

const router = express.Router();

/**
 * GET /api/ceipal/config
 * Get Ceipal configuration
 */
router.get('/config', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req.query.userId as string) || 'default-user';
    const config = await ceipalService.getOrCreateConfig(userId);

    // Check if Ceipal is properly configured
    const isConfigured = !config.mockMode &&
                         config.apiKey &&
                         config.apiKey !== 'MOCK_API_KEY' &&
                         config.username &&
                         config.password &&
                         config.resumeApiUrl;

    res.json({
      success: true,
      config: {
        ...config.toObject(),
        apiKey: config.mockMode ? config.apiKey : '********', // Hide real API key
        isConfigured: isConfigured
      }
    });

  } catch (error: any) {
    console.error('Get config error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/ceipal/config
 * Update Ceipal configuration
 */
router.post('/config', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId = 'default-user', ...updates } = req.body;

    const config = await ceipalService.updateConfig(userId, updates);

    res.json({
      success: true,
      message: 'Configuration updated successfully',
      config
    });

  } catch (error: any) {
    console.error('Update config error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/ceipal/test-connection
 * Test connection to Ceipal API
 */
router.post('/test-connection', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId = 'default-user' } = req.body;

    const result = await ceipalService.testConnection(userId);

    res.json(result);

  } catch (error: any) {
    console.error('Test connection error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/ceipal/sync-jobs
 * Sync jobs from Ceipal
 */
router.post('/sync-jobs', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId = 'default-user' } = req.body;

    console.log(`🔄 Starting Ceipal job sync for user: ${userId}`);

    const result = await ceipalService.syncJobs(userId);

    res.json(result);

  } catch (error: any) {
    console.error('Sync jobs error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/ceipal/jobs
 * Get all jobs synced from Ceipal with advanced filtering
 */
router.get('/jobs', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      userId = 'default-user',
      status,
      experienceLevel,
      locationType,
      skill,
      position_title,
      job_status,
      assigned_recruiter,
      industry,
      job_category,
      job_type,
      limit = '50',
      offset = '0'
    } = req.query;

    const query: any = {
      'sources.type': 'ceipal',
      userId: userId // Filter by user
    };

    // Basic filters (existing)
    if (status) {
      query.status = status;
    }

    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }

    if (locationType) {
      query.locationType = locationType;
    }

    if (skill) {
      query.requiredSkills = { $in: [skill] };
    }

    // Advanced filters (from screenshot)
    if (position_title) {
      query.title = { $regex: position_title, $options: 'i' };
    }

    if (job_status) {
      query.status = job_status;
    }

    if (assigned_recruiter) {
      query.assignedRecruiter = assigned_recruiter;
    }

    if (industry) {
      query.industry = industry;
    }

    if (job_category) {
      query.department = job_category;
    }

    if (job_type) {
      query.jobType = job_type;
    }

    const jobs = await UnifiedJob.find(query)
      .sort({ postedDate: -1 })
      .limit(parseInt(limit as string))
      .skip(parseInt(offset as string));

    const total = await UnifiedJob.countDocuments(query);

    res.json({
      success: true,
      total,
      limit: parseInt(limit as string),
      offset: parseInt(offset as string),
      jobs
    });

  } catch (error: any) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/ceipal/jobs/:id
 * Get specific job details
 */
router.get('/jobs/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const job = await UnifiedJob.findById(id);

    if (!job) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }

    // Increment view count
    job.viewsCount += 1;
    await job.save();

    res.json({
      success: true,
      job
    });

  } catch (error: any) {
    console.error('Get job error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/ceipal/candidates
 * Fetch candidates from Ceipal API with filtering
 */
router.get('/candidates', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId = 'default-user' } = req.query;

    // Extract filters from query parameters (based on screenshot rules)
    const filters: any = {};

    if (req.query.skills) {
      filters.skills = (req.query.skills as string).split(',');
    }
    if (req.query.country) {
      filters.country = req.query.country;
    }
    if (req.query.postal_code) {
      filters.postal_code = req.query.postal_code;
    }
    if (req.query.work_authorization) {
      filters.work_authorization = req.query.work_authorization;
    }
    if (req.query.applicant_status) {
      filters.applicant_status = req.query.applicant_status;
    }
    if (req.query.modifiedAfter) {
      filters.modifiedAfter = new Date(req.query.modifiedAfter as string);
    }
    if (req.query.modifiedBefore) {
      filters.modifiedBefore = new Date(req.query.modifiedBefore as string);
    }
    if (req.query.experience) {
      filters.experience = parseInt(req.query.experience as string);
    }

    const candidates = await ceipalService.fetchCandidates(userId as string, filters);

    res.json({
      success: true,
      total: candidates.length,
      candidates
    });

  } catch (error: any) {
    console.error('Fetch candidates error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/ceipal/sync-resumes
 * Sync resumes/submissions from Ceipal
 *
 * Body params:
 * - userId: User ID (default: 'default-user')
 * - downloadPDFs: Whether to download PDFs during sync (default: true)
 *                  Set to false for fast metadata-only sync
 */
router.post('/sync-resumes', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.body.userId || 'default-user';
    const downloadPDFs = req.body.downloadPDFs !== false; // Default: true

    console.log('🔄 Starting Ceipal resume sync for user:', userId);
    console.log(`📥 Download PDFs: ${downloadPDFs ? 'YES' : 'NO (fast mode)'}`);

    const result = await ceipalService.syncResumes(userId, { downloadPDFs });

    res.json(result);

  } catch (error: any) {
    console.error('❌ Sync resumes error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/ceipal/stats
 * Get Ceipal sync statistics
 */
router.get('/stats', async (req: Request, res: Response): Promise<void> => {
  try {
    const totalJobs = await UnifiedJob.countDocuments({ 'sources.type': 'ceipal' });
    const openJobs = await UnifiedJob.countDocuments({ 'sources.type': 'ceipal', status: 'open' });
    const filledJobs = await UnifiedJob.countDocuments({ 'sources.type': 'ceipal', status: 'filled' });

    const jobsByLevel = await UnifiedJob.aggregate([
      { $match: { 'sources.type': 'ceipal' } },
      {
        $group: {
          _id: '$experienceLevel',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const topSkills = await UnifiedJob.aggregate([
      { $match: { 'sources.type': 'ceipal', status: 'open' } },
      { $unwind: '$requiredSkills' },
      {
        $group: {
          _id: '$requiredSkills',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      stats: {
        totalJobs,
        openJobs,
        filledJobs,
        jobsByLevel,
        topSkills
      }
    });

  } catch (error: any) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/ceipal/pdf/:resumeId
 * Proxy endpoint to fetch PDF from Ceipal on-demand
 * SMART FALLBACK: Tries local file first, then fetches from Ceipal if needed
 */
router.get('/pdf/:resumeId', async (req: Request, res: Response): Promise<void> => {
  const fs = require('fs');

  try {
    const { resumeId } = req.params;
    const { userId = 'default-user' } = req.query;

    console.log(`📄 Fetching PDF for resume: ${resumeId}`);

    // Get resume from database
    const RecruiterResume = require('../models/recruiterResume').default;
    const resume = await RecruiterResume.findById(resumeId);

    if (!resume) {
      res.status(404).json({ error: 'Resume not found' });
      return;
    }

    // Check if this is a Ceipal resume
    if (resume.source.type !== 'ceipal') {
      res.status(400).json({ error: 'Not a Ceipal resume' });
      return;
    }

    // TRY 1: Check if we have a local file
    const localFilePath = resume.file.filePath;
    if (localFilePath && fs.existsSync(localFilePath)) {
      console.log(`✅ Serving from local file: ${localFilePath}`);

      const stats = fs.statSync(localFilePath);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', stats.size);
      res.setHeader('Content-Disposition', `inline; filename="${resume.file.fileName}"`);

      const fileStream = fs.createReadStream(localFilePath);
      fileStream.pipe(res);
      return;
    }

    // TRY 2: Fetch from Ceipal original URL (fallback)
    console.log(`⚠️ Local file not found, fetching from Ceipal...`);

    const pdfUrl = resume.file.originalUrl || resume.file.fileUrl;

    if (!pdfUrl) {
      res.status(404).json({ error: 'PDF not available (no local file and no Ceipal URL)' });
      return;
    }

    // Get Ceipal config for authentication
    const config = await CeipalConfig.findOne({ userId });

    if (!config) {
      res.status(401).json({ error: 'Ceipal not configured' });
      return;
    }

    // Build auth headers
    const headers: any = {
      'Accept': 'application/pdf',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    };

    // Add authorization
    if (config.accessToken) {
      headers['Authorization'] = `Bearer ${config.accessToken}`;
    } else if (config.apiKey && config.apiKey !== 'MOCK_API_KEY') {
      headers['Authorization'] = `Bearer ${config.apiKey}`;
    }

    // Fetch PDF from Ceipal
    const pdfResponse = await axios.get(pdfUrl, {
      headers,
      responseType: 'stream',
      timeout: 15000 // 15 second timeout
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${resume.file.fileName}"`);

    // Stream the PDF to the client
    pdfResponse.data.pipe(res);

    console.log(`✅ Streaming from Ceipal for: ${resume.personalInfo.name}`);

  } catch (error: any) {
    console.error('PDF fetch error:', error.message);

    if (error.response?.status === 403 || error.response?.status === 401) {
      res.status(403).json({
        error: 'Access denied. Please check your Ceipal credentials.',
        details: error.message
      });
    } else if (error.code === 'ECONNABORTED') {
      res.status(504).json({ error: 'PDF fetch timeout. Please try again.' });
    } else {
      res.status(500).json({
        error: 'Failed to fetch PDF',
        details: error.message
      });
    }
  }
});

export default router;
