import { Router } from 'express';
import multer from 'multer';
import {
  analyzeMatch,
  evaluateInterviewAnswer,
  generateInterviewPrep,
  generateOutreach,
  getAiEngineStatus,
} from '../services/aiService.js';
import { requireAuth } from '../services/authService.js';
import { extractJobFromUrl, parseResumeFile } from '../services/parserService.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

export function createAiRouter(storage) {
  const router = Router();

  router.get('/status', (_req, res) => {
    res.json({
      ai: getAiEngineStatus(),
      storageMode: storage.getMode(),
    });
  });

  router.use(requireAuth);

  router.get('/profile', async (req, res, next) => {
    try {
      const profile = await storage.getProfile(req.user.id);
      res.json({ profile });
    } catch (err) {
      next(err);
    }
  });

  router.put('/profile', async (req, res, next) => {
    try {
      const profile = await storage.updateProfile(req.user.id, req.body || {});
      res.json({ profile });
    } catch (err) {
      next(err);
    }
  });

  router.post('/resume/parse', upload.single('file'), async (req, res, next) => {
    try {
      const parsed = await parseResumeFile(req.file);
      res.json(parsed);
    } catch (err) {
      next(err);
    }
  });

  router.post('/extract-url', async (req, res, next) => {
    try {
      const url = String(req.body?.url || '').trim();
      const extracted = await extractJobFromUrl(url);
      res.json({ extracted });
    } catch (err) {
      next(err);
    }
  });

  router.post('/analyze', async (req, res, next) => {
    try {
      const profile = await storage.getProfile(req.user.id);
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
      const profile = await storage.getProfile(req.user.id);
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
        candidateName: req.body?.candidateName || profile.fullName || req.user.name || 'Candidate',
        tone,
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post('/interview-prep', async (req, res, next) => {
    try {
      const profile = await storage.getProfile(req.user.id);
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

  router.post('/evaluate-answer', async (req, res, next) => {
    try {
      const evaluation = await evaluateInterviewAnswer({
        question: req.body?.question || '',
        focusArea: req.body?.focusArea || '',
        userAnswer: req.body?.userAnswer || '',
        role: req.body?.role || 'Software Engineer',
        company: req.body?.company || 'the company',
      });
      res.json({ evaluation });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
