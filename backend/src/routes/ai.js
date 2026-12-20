import { Router } from 'express';
import {
  analyzeMatch,
  generateInterviewPrep,
  generateOutreach,
  getAiEngineStatus,
} from '../services/aiService.js';

export function createAiRouter(storage) {
  const router = Router();

  router.get('/status', (_req, res) => {
    res.json({
      ai: getAiEngineStatus(),
      storageMode: storage.getMode(),
    });
  });

  router.get('/profile', async (_req, res, next) => {
    try {
      const profile = await storage.getProfile();
      res.json({ profile });
    } catch (err) {
      next(err);
    }
  });

  router.put('/profile', async (req, res, next) => {
    try {
      const profile = await storage.updateProfile(req.body || {});
      res.json({ profile });
    } catch (err) {
      next(err);
    }
  });

  router.post('/analyze', async (req, res, next) => {
    try {
      const profile = await storage.getProfile();
      const resumeText = req.body?.resumeText || profile.resumeText || '';
      const jobDescription = req.body?.jobDescription || '';
      const role = req.body?.role || 'Target Role';
      const company = req.body?.company || 'Target Company';

      if (!resumeText.trim() || !jobDescription.trim()) {
        return res.status(400).json({
          error: 'Both resumeText and jobDescription are required for analysis.',
        });
      }

      const aiAnalysis = await analyzeMatch({ resumeText, jobDescription, role, company });
      res.json({ aiAnalysis });
    } catch (err) {
      next(err);
    }
  });

  router.post('/outreach', async (req, res, next) => {
    try {
      const profile = await storage.getProfile();
      const resumeText = req.body?.resumeText || profile.resumeText || '';
      const jobDescription = req.body?.jobDescription || '';
      const role = req.body?.role || 'Software Engineer';
      const company = req.body?.company || 'your company';
      const tone = req.body?.tone || 'professional';

      if (!jobDescription.trim() && !role.trim()) {
        return res.status(400).json({ error: 'Role or job description is required.' });
      }

      const result = await generateOutreach({
        resumeText,
        jobDescription,
        role,
        company,
        candidateName: req.body?.candidateName || profile.fullName || 'Candidate',
        tone,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post('/interview-prep', async (req, res, next) => {
    try {
      const profile = await storage.getProfile();
      const resumeText = req.body?.resumeText || profile.resumeText || '';
      const jobDescription = req.body?.jobDescription || '';
      const role = req.body?.role || 'Software Engineer';
      const company = req.body?.company || 'the company';

      const interviewPrep = await generateInterviewPrep({
        resumeText,
        jobDescription,
        role,
        company,
      });

      res.json({ interviewPrep });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
