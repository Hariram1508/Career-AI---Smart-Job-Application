import { Router } from 'express';
import {
  hashPassword,
  requireAuth,
  signToken,
  verifyPassword,
} from '../services/authService.js';

function buildAuthResponse(user) {
  const token = signToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    isDemo: Boolean(user.isDemo),
  });
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      isDemo: Boolean(user.isDemo),
    },
  };
}

export function createAuthRouter(storage) {
  const router = Router();

  router.post('/register', async (req, res, next) => {
    try {
      const name = String(req.body?.name || '').trim();
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');

      if (!name || !email || !email.includes('@')) {
        return res.status(400).json({ error: 'Valid name and email are required.' });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
      }

      const existing = await storage.findUserByEmail(email);
      if (existing) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }

      const user = await storage.createUser({
        name,
        email,
        passwordHash: hashPassword(password),
        isDemo: false,
      });

      res.status(201).json(buildAuthResponse(user));
    } catch (err) {
      next(err);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const user = await storage.findUserByEmail(email);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      res.json(buildAuthResponse(user));
    } catch (err) {
      next(err);
    }
  });

  router.post('/demo', async (_req, res, next) => {
    try {
      const demoUser = await storage.ensureDemoUser();
      res.json(buildAuthResponse(demoUser));
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', requireAuth, async (req, res, next) => {
    try {
      const user = await storage.findUserById(req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found.' });
      }
      res.json({ user });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
