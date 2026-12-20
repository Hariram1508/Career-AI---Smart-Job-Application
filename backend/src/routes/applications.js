import { Router } from 'express';
import {
  analyzeMatch,
  evaluateInterviewAnswer,
  generateInterviewPrep,
  generateOutreach,
} from '../services/aiService.js';
import { requireAuth } from '../services/authService.js';

export function createApplicationsRouter(storage) {
  const router = Router();
  router.use(requireAuth);

  router.get('/stats', async (req, res, next) => {
    try {
      const stats = await storage.getStats(req.user.id);
      res.json(stats);
    } catch (err) {
      next(err);
    }
  });

  router.get('/', async (req, res, next) => {
    try {
      const { status, search, priority } = req.query;
      const items = await storage.listApplications(req.user.id, { status, search, priority });
      res.json({ applications: items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const created = await storage.createApplication(req.user.id, req.body || {});
      res.status(201).json({ application: created });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const item = await storage.getApplicationById(req.user.id, req.params.id);
      if (!item) {
        return res.status(404).json({ error: 'Application not found.' });
      }
      res.json({ application: item });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', async (req, res, next) => {
    try {
      const updated = await storage.updateApplication(req.user.id, req.params.id, req.body || {});
      if (!updated) {
        return res.status(404).json({ error: 'Application not found.' });
      }
      res.json({ application: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const removed = await storage.deleteApplication(req.user.id, req.params.id);
      if (!removed) {
        return res.status(404).json({ error: 'Application not found.' });
      }
      res.json({ deleted: true, id: req.params.id });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/analyze', async (req, res, next) => {
    try {
      const app = await storage.getApplicationById(req.user.id, req.params.id);
      if (!app) {
        return res.status(404).json({ error: 'Application not found.' });
      }
      const profile = await storage.getProfile(req.user.id);
      const resumeText = req.body?.resumeText || profile.resumeText || '';
      const jobDescription = req.body?.jobDescription ?? app.jobDescription;

      if (!resumeText.trim()) {
        return res.status(400).json({ error: 'Please add your resume in My Resume & Profile first.' });
      }

      const aiAnalysis = await analyzeMatch({
        resumeText,
        jobDescription,
        role: app.role,
        company: app.company,
      });

      const updated = await storage.updateApplication(req.user.id, app.id, { aiAnalysis });
      res.json({ application: updated, aiAnalysis });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/outreach', async (req, res, next) => {
    try {
      const app = await storage.getApplicationById(req.user.id, req.params.id);
      if (!app) {
        return res.status(404).json({ error: 'Application not found.' });
      }
      const profile = await storage.getProfile(req.user.id);
      const resumeText = req.body?.resumeText || profile.resumeText || '';
      const tone = req.body?.tone || 'professional';

      const result = await generateOutreach({
        resumeText,
        jobDescription: app.jobDescription,
        role: app.role,
        company: app.company,
        candidateName: profile.fullName || req.user.name || 'Candidate',
        tone,
      });

      const updated = await storage.updateApplication(req.user.id, app.id, {
        coverLetter: result.coverLetter,
        outreachMessage: result.outreachMessage,
      });

      res.json({ application: updated, ...result });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/interview-prep', async (req, res, next) => {
    try {
      const app = await storage.getApplicationById(req.user.id, req.params.id);
      if (!app) {
        return res.status(404).json({ error: 'Application not found.' });
      }
      const profile = await storage.getProfile(req.user.id);
      const resumeText = req.body?.resumeText || profile.resumeText || '';

      const interviewPrep = await generateInterviewPrep({
        resumeText,
        jobDescription: app.jobDescription,
        role: app.role,
        company: app.company,
      });

      const updated = await storage.updateApplication(req.user.id, app.id, { interviewPrep });
      res.json({ application: updated, interviewPrep });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/evaluate-answer', async (req, res, next) => {
    try {
      const app = await storage.getApplicationById(req.user.id, req.params.id);
      if (!app) {
        return res.status(404).json({ error: 'Application not found.' });
      }
      const evaluation = await evaluateInterviewAnswer({
        question: req.body?.question || '',
        focusArea: req.body?.focusArea || '',
        userAnswer: req.body?.userAnswer || '',
        role: app.role,
        company: app.company,
      });
      res.json({ evaluation });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
