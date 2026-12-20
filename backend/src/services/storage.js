import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Application, {
  PRIORITY_VALUES,
  STATUS_VALUES,
  WORK_MODE_VALUES,
} from '../models/Application.js';
import Profile from '../models/Profile.js';
import User from '../models/User.js';
import { hashPassword } from './authService.js';

export const DEMO_USER_ID = 'demo-user';
export const DEMO_USER_EMAIL = 'demo@careerai.dev';

const DEFAULT_DEMO_PROFILE = {
  fullName: 'Aarav Krishnan',
  headline: 'Full-Stack Developer | React, Node.js & AI Applications',
  targetRole: 'Full-Stack Software Engineer',
  yearsExperience: '2 years',
  skills: [
    'React',
    'JavaScript',
    'TypeScript',
    'Node.js',
    'Express',
    'MongoDB',
    'REST API',
    'Git',
    'Tailwind CSS',
  ],
  resumeText: `Aarav Krishnan
Full-Stack Software Engineer | React, Node.js, Express, MongoDB

SUMMARY
Full-Stack Developer with 2 years of experience building responsive React web applications, scalable REST APIs in Node.js/Express, and MongoDB data models. Passionate about clean UI architecture and AI-assisted developer workflows.

EXPERIENCE
Software Engineer — NovaStack Labs (2024 – Present)
• Built customer-facing React and Vite dashboards serving 15k+ monthly users, reducing page load time by 34%.
• Designed REST APIs using Node.js, Express, and MongoDB with schema validation and role-based access control.
• Collaborated with product and design teams in Agile sprints using Git and automated CI checks.

Junior Web Developer — PixelCraft Studio (2023 – 2024)
• Developed reusable React component libraries and Tailwind CSS layouts across 6 client projects.
• Integrated third-party payment and webhook APIs with structured error handling and logging.

SKILLS
Frontend: React, JavaScript (ES6+), TypeScript, HTML5, CSS3, Tailwind CSS, Vite
Backend: Node.js, Express, MongoDB, Mongoose, PostgreSQL, REST API, JWT
Tools: Git, GitHub, Docker, Jest, Postman`,
  portfolioUrl: 'https://github.com/aarav-dev',
  linkedinUrl: 'https://linkedin.com/in/aarav-krishnan',
  weeklyGoal: 5,
};

function createEmptyProfile(name = '') {
  return {
    fullName: name,
    headline: '',
    targetRole: '',
    yearsExperience: '',
    skills: [],
    resumeText: '',
    portfolioUrl: '',
    linkedinUrl: '',
    weeklyGoal: 5,
  };
}

function createSeedApplications(userId = DEMO_USER_ID) {
  const now = new Date();
  const offsetIso = (days) => new Date(now.getTime() + days * 86400000).toISOString();
  const offsetDate = (days) => offsetIso(days).slice(0, 10);

  return [
    {
      id: crypto.randomUUID(),
      userId,
      company: 'Stripe',
      role: 'Frontend Software Engineer',
      status: 'interview',
      workMode: 'hybrid',
      location: 'Bengaluru, IN',
      salaryRange: '₹24L – ₹32L',
      jobUrl: 'https://stripe.com/jobs',
      jobDescription:
        'We are looking for a Frontend Software Engineer proficient in React, TypeScript, CSS architecture, accessibility, performance optimization, REST APIs, and automated testing (Jest/Playwright). Experience with design systems and CI/CD pipelines is a strong plus.',
      appliedDate: offsetDate(-6),
      interviewDate: offsetDate(2),
      interviewStage: 'Technical UI Coding Round',
      followUpDate: offsetDate(3),
      priority: 'high',
      contactName: 'Meera Nair',
      contactEmail: 'meera.recruiting@example.com',
      notes:
        'Completed recruiter screen. Technical UI coding round scheduled — focus on state management & accessibility.',
      aiAnalysis: {
        matchScore: 82,
        readinessLabel: 'Strong Match',
        matchedSkills: ['React', 'TypeScript', 'REST API', 'Jest', 'CI/CD'],
        missingSkills: ['Accessibility', 'Playwright', 'Design Systems'],
        recommendations: [
          'Highlight WCAG accessibility practices and keyboard navigation in your React dashboard bullets.',
          'Mention component reusability work at PixelCraft Studio as Design System ownership.',
        ],
        rewrittenBullets: [
          'Architected accessible, reusable React + TypeScript dashboard components serving 15k+ MAU, cutting initial load time by 34%.',
        ],
        provider: 'Local Career AI',
        analyzedAt: offsetIso(-5),
      },
      coverLetter: '',
      outreachMessage: '',
      interviewPrep: {
        technicalQuestions: [],
        behavioralQuestions: [],
        questionsToAsk: [],
        provider: '',
        generatedAt: '',
      },
      createdAt: offsetIso(-6),
      updatedAt: offsetIso(-2),
    },
    {
      id: crypto.randomUUID(),
      userId,
      company: 'Vercel',
      role: 'Full-Stack Product Engineer',
      status: 'applied',
      workMode: 'remote',
      location: 'Remote',
      salaryRange: '$130k – $160k',
      jobUrl: 'https://vercel.com/careers',
      jobDescription:
        'Build high-craft developer tools and AI workflows with React, Next.js, TypeScript, Node.js, Edge Runtime, PostgreSQL, and LLM APIs. Strong focus on latency, DX, and clean product engineering.',
      appliedDate: offsetDate(-8),
      interviewDate: '',
      interviewStage: '',
      followUpDate: offsetDate(0),
      priority: 'high',
      contactName: '',
      contactEmail: '',
      notes: 'Submitted portfolio link along with Career AI project summary.',
      aiAnalysis: null,
      coverLetter: '',
      outreachMessage: '',
      interviewPrep: {
        technicalQuestions: [],
        behavioralQuestions: [],
        questionsToAsk: [],
        provider: '',
        generatedAt: '',
      },
      createdAt: offsetIso(-8),
      updatedAt: offsetIso(-8),
    },
    {
      id: crypto.randomUUID(),
      userId,
      company: 'Razorpay',
      role: 'SDE-1 (Backend & APIs)',
      status: 'wishlist',
      workMode: 'hybrid',
      location: 'Bengaluru, IN',
      salaryRange: '₹18L – ₹25L',
      jobUrl: 'https://razorpay.com/jobs',
      jobDescription:
        'Seeking a backend engineer experienced in Node.js, Express, PostgreSQL, Redis, microservices, Docker, Kubernetes, and payment webhooks with high reliability and observability.',
      appliedDate: '',
      interviewDate: '',
      interviewStage: '',
      followUpDate: '',
      priority: 'medium',
      contactName: '',
      contactEmail: '',
      notes: 'Need to brush up on Redis caching and idempotency keys before applying.',
      aiAnalysis: null,
      coverLetter: '',
      outreachMessage: '',
      interviewPrep: {
        technicalQuestions: [],
        behavioralQuestions: [],
        questionsToAsk: [],
        provider: '',
        generatedAt: '',
      },
      createdAt: offsetIso(-1),
      updatedAt: offsetIso(-1),
    },
  ];
}

export function sanitizeApplicationInput(payload, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || payload.company !== undefined) {
    const company = typeof payload.company === 'string' ? payload.company.trim() : '';
    if (!company) errors.push('Company name is required.');
    else data.company = company;
  }

  if (!partial || payload.role !== undefined) {
    const role = typeof payload.role === 'string' ? payload.role.trim() : '';
    if (!role) errors.push('Role title is required.');
    else data.role = role;
  }

  if (payload.status !== undefined) {
    if (!STATUS_VALUES.includes(payload.status)) {
      errors.push(`Status must be one of: ${STATUS_VALUES.join(', ')}`);
    } else {
      data.status = payload.status;
    }
  } else if (!partial) {
    data.status = 'wishlist';
  }

  if (payload.workMode !== undefined) {
    if (!WORK_MODE_VALUES.includes(payload.workMode)) {
      errors.push(`Work mode must be one of: ${WORK_MODE_VALUES.join(', ')}`);
    } else {
      data.workMode = payload.workMode;
    }
  } else if (!partial) {
    data.workMode = 'hybrid';
  }

  if (payload.priority !== undefined) {
    if (!PRIORITY_VALUES.includes(payload.priority)) {
      errors.push(`Priority must be one of: ${PRIORITY_VALUES.join(', ')}`);
    } else {
      data.priority = payload.priority;
    }
  } else if (!partial) {
    data.priority = 'medium';
  }

  const stringFields = [
    'location',
    'salaryRange',
    'jobUrl',
    'jobDescription',
    'appliedDate',
    'interviewDate',
    'interviewStage',
    'followUpDate',
    'contactName',
    'contactEmail',
    'notes',
    'coverLetter',
    'outreachMessage',
  ];

  for (const field of stringFields) {
    if (payload[field] !== undefined) {
      data[field] = typeof payload[field] === 'string' ? payload[field] : String(payload[field] ?? '');
    } else if (!partial) {
      data[field] = '';
    }
  }

  if (payload.aiAnalysis !== undefined) {
    data.aiAnalysis = payload.aiAnalysis;
  } else if (!partial) {
    data.aiAnalysis = null;
  }

  if (payload.interviewPrep !== undefined) {
    data.interviewPrep = payload.interviewPrep;
  } else if (!partial) {
    data.interviewPrep = {
      technicalQuestions: [],
      behavioralQuestions: [],
      questionsToAsk: [],
      provider: '',
      generatedAt: '',
    };
  }

  return { data, errors };
}

function buildReminders(apps) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const reminders = [];

  for (const app of apps) {
    if (app.interviewDate && !['rejected', 'offer'].includes(app.status)) {
      const daysUntil = Math.round(
        (new Date(app.interviewDate) - new Date(todayStr)) / 86400000
      );
      if (daysUntil >= -1 && daysUntil <= 14) {
        reminders.push({
          id: `${app.id}-interview`,
          applicationId: app.id,
          company: app.company,
          role: app.role,
          type: 'interview',
          dueDate: app.interviewDate,
          label: app.interviewStage || 'Interview Round',
          urgency: daysUntil <= 1 ? 'high' : 'medium',
          daysUntil,
        });
      }
    }

    if (app.followUpDate && !['rejected', 'offer'].includes(app.status)) {
      const daysUntil = Math.round(
        (new Date(app.followUpDate) - new Date(todayStr)) / 86400000
      );
      if (daysUntil <= 3) {
        reminders.push({
          id: `${app.id}-followup`,
          applicationId: app.id,
          company: app.company,
          role: app.role,
          type: 'followup',
          dueDate: app.followUpDate,
          label: daysUntil < 0 ? 'Follow-up overdue' : daysUntil === 0 ? 'Follow-up due today' : 'Follow-up soon',
          urgency: daysUntil <= 0 ? 'high' : 'low',
          daysUntil,
        });
      }
    } else if (app.status === 'applied' && app.appliedDate) {
      const daysSince = Math.round(
        (new Date(todayStr) - new Date(app.appliedDate)) / 86400000
      );
      if (daysSince >= 7) {
        reminders.push({
          id: `${app.id}-stale`,
          applicationId: app.id,
          company: app.company,
          role: app.role,
          type: 'stale',
          dueDate: app.appliedDate,
          label: `Applied ${daysSince}d ago — send a follow-up`,
          urgency: 'medium',
          daysUntil: 0,
        });
      }
    }
  }

  return reminders.sort((a, b) => a.daysUntil - b.daysUntil).slice(0, 6);
}

export function createStorageService(options = {}) {
  const dataFilePath =
    options.dataFilePath || path.resolve(process.cwd(), 'data', 'career-ai-db.json');
  const seedOnInit = options.seedOnInit ?? true;
  let mode = 'json';
  let writeLock = Promise.resolve();

  function createInitialJsonStore() {
    if (!seedOnInit) {
      return { users: [], profiles: {}, applications: [] };
    }
    return {
      users: [
        {
          id: DEMO_USER_ID,
          name: 'Aarav Krishnan',
          email: DEMO_USER_EMAIL,
          passwordHash: hashPassword('demo1234'),
          isDemo: true,
          createdAt: new Date().toISOString(),
        },
      ],
      profiles: {
        [DEMO_USER_ID]: { ...DEFAULT_DEMO_PROFILE },
      },
      applications: createSeedApplications(DEMO_USER_ID),
    };
  }

  async function init({ mongoUri } = {}) {
    if (mongoUri) {
      try {
        await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 4000 });
        mode = 'mongodb';
        await ensureDemoUser();
        return { mode };
      } catch (err) {
        console.warn(`MongoDB connection unavailable (${err.message}). Falling back to JSON store.`);
      }
    }

    mode = 'json';
    await ensureJsonStore();
    return { mode };
  }

  async function ensureJsonStore() {
    await fs.mkdir(path.dirname(dataFilePath), { recursive: true });
    try {
      await fs.access(dataFilePath);
    } catch {
      const initial = createInitialJsonStore();
      await fs.writeFile(dataFilePath, JSON.stringify(initial, null, 2), 'utf8');
    }
  }

  async function readJsonStore() {
    await ensureJsonStore();
    const raw = await fs.readFile(dataFilePath, 'utf8');
    const parsed = JSON.parse(raw);

    // Migrate legacy single-user JSON format smoothly if present
    let users = Array.isArray(parsed.users) ? parsed.users : [];
    let profiles = parsed.profiles && typeof parsed.profiles === 'object' ? parsed.profiles : {};
    let applications = Array.isArray(parsed.applications) ? parsed.applications : [];

    if (!parsed.users && seedOnInit) {
      users = [
        {
          id: DEMO_USER_ID,
          name: parsed.profile?.fullName || 'Aarav Krishnan',
          email: DEMO_USER_EMAIL,
          passwordHash: hashPassword('demo1234'),
          isDemo: true,
          createdAt: new Date().toISOString(),
        },
      ];
      profiles = {
        [DEMO_USER_ID]: parsed.profile || { ...DEFAULT_DEMO_PROFILE },
      };
      applications = applications.map((a) => ({
        ...a,
        userId: a.userId || DEMO_USER_ID,
      }));
    }

    return { users, profiles, applications };
  }

  async function writeJsonStore(updater) {
    const nextOp = writeLock.then(async () => {
      const current = await readJsonStore();
      const updated = await updater(current);
      const tmpPath = `${dataFilePath}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(updated, null, 2), 'utf8');
      await fs.rename(tmpPath, dataFilePath);
      return updated;
    });
    writeLock = nextOp.catch(() => {});
    return nextOp;
  }

  function getMode() {
    return mode;
  }

  async function findUserByEmail(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) return null;
    if (mode === 'mongodb') {
      const doc = await User.findOne({ email: cleanEmail });
      if (!doc) return null;
      return {
        id: doc._id.toString(),
        name: doc.name,
        email: doc.email,
        passwordHash: doc.passwordHash,
        isDemo: doc.isDemo,
      };
    }
    const store = await readJsonStore();
    return store.users.find((u) => u.email === cleanEmail) || null;
  }

  async function findUserById(id) {
    if (mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await User.findById(id);
      return doc ? doc.toJSON() : null;
    }
    const store = await readJsonStore();
    const user = store.users.find((u) => u.id === id);
    if (!user) return null;
    const { passwordHash: _ignored, ...safe } = user;
    return safe;
  }

  async function createUser({ name, email, passwordHash, isDemo = false }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim();

    if (mode === 'mongodb') {
      const created = await User.create({
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        isDemo,
      });
      const userJson = created.toJSON();
      await Profile.create({ userId: userJson.id, ...createEmptyProfile(cleanName) });
      return userJson;
    }

    const userRecord = {
      id: isDemo ? DEMO_USER_ID : crypto.randomUUID(),
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      isDemo,
      createdAt: new Date().toISOString(),
    };

    await writeJsonStore((store) => ({
      ...store,
      users: [...store.users, userRecord],
      profiles: {
        ...store.profiles,
        [userRecord.id]: isDemo ? { ...DEFAULT_DEMO_PROFILE } : createEmptyProfile(cleanName),
      },
    }));

    const { passwordHash: _ignored, ...safe } = userRecord;
    return safe;
  }

  async function ensureDemoUser() {
    if (mode === 'mongodb') {
      let existing = await User.findOne({ email: DEMO_USER_EMAIL });
      if (!existing) {
        existing = await User.create({
          name: 'Aarav Krishnan',
          email: DEMO_USER_EMAIL,
          passwordHash: hashPassword('demo1234'),
          isDemo: true,
        });
        const uid = existing._id.toString();
        await Profile.create({ userId: uid, ...DEFAULT_DEMO_PROFILE });
        const seeds = createSeedApplications(uid).map(({ id: _id, ...rest }) => rest);
        await Application.insertMany(seeds);
      }
      return existing.toJSON();
    }

    const store = await readJsonStore();
    let demo = store.users.find((u) => u.email === DEMO_USER_EMAIL);
    if (!demo) {
      await writeJsonStore((curr) => ({
        ...curr,
        users: [
          ...curr.users,
          {
            id: DEMO_USER_ID,
            name: 'Aarav Krishnan',
            email: DEMO_USER_EMAIL,
            passwordHash: hashPassword('demo1234'),
            isDemo: true,
            createdAt: new Date().toISOString(),
          },
        ],
        profiles: {
          ...curr.profiles,
          [DEMO_USER_ID]: curr.profiles[DEMO_USER_ID] || { ...DEFAULT_DEMO_PROFILE },
        },
        applications:
          curr.applications.some((a) => a.userId === DEMO_USER_ID)
            ? curr.applications
            : [...createSeedApplications(DEMO_USER_ID), ...curr.applications],
      }));
      const refreshed = await readJsonStore();
      demo = refreshed.users.find((u) => u.email === DEMO_USER_EMAIL);
    }
    const { passwordHash: _ignored, ...safe } = demo;
    return safe;
  }

  async function listApplications(userId, { status, search, priority } = {}) {
    let items;
    if (mode === 'mongodb') {
      const query = { userId };
      if (status && status !== 'all') query.status = status;
      if (priority && priority !== 'all') query.priority = priority;
      const docs = await Application.find(query).sort({ updatedAt: -1 });
      items = docs.map((d) => d.toJSON());
    } else {
      const store = await readJsonStore();
      items = store.applications
        .filter((item) => item.userId === userId)
        .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
      if (status && status !== 'all') {
        items = items.filter((item) => item.status === status);
      }
      if (priority && priority !== 'all') {
        items = items.filter((item) => item.priority === priority);
      }
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.company.toLowerCase().includes(q) ||
          item.role.toLowerCase().includes(q) ||
          (item.location || '').toLowerCase().includes(q) ||
          (item.notes || '').toLowerCase().includes(q)
      );
    }

    return items;
  }

  async function getApplicationById(userId, id) {
    if (mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await Application.findOne({ _id: id, userId });
      return doc ? doc.toJSON() : null;
    }
    const store = await readJsonStore();
    return store.applications.find((item) => item.id === id && item.userId === userId) || null;
  }

  async function createApplication(userId, payload) {
    const { data, errors } = sanitizeApplicationInput(payload, { partial: false });
    if (errors.length) {
      const err = new Error(errors.join(' '));
      err.status = 400;
      throw err;
    }

    if (mode === 'mongodb') {
      const created = await Application.create({ ...data, userId });
      return created.toJSON();
    }

    const now = new Date().toISOString();
    const record = {
      id: crypto.randomUUID(),
      userId,
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    await writeJsonStore((store) => ({
      ...store,
      applications: [record, ...store.applications],
    }));

    return record;
  }

  async function updateApplication(userId, id, payload) {
    const { data, errors } = sanitizeApplicationInput(payload, { partial: true });
    if (errors.length) {
      const err = new Error(errors.join(' '));
      err.status = 400;
      throw err;
    }

    if (mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return null;
      const updated = await Application.findOneAndUpdate({ _id: id, userId }, data, {
        new: true,
        runValidators: true,
      });
      return updated ? updated.toJSON() : null;
    }

    let updatedRecord = null;
    await writeJsonStore((store) => {
      const idx = store.applications.findIndex((item) => item.id === id && item.userId === userId);
      if (idx === -1) return store;
      updatedRecord = {
        ...store.applications[idx],
        ...data,
        updatedAt: new Date().toISOString(),
      };
      const nextApps = [...store.applications];
      nextApps[idx] = updatedRecord;
      return { ...store, applications: nextApps };
    });

    return updatedRecord;
  }

  async function deleteApplication(userId, id) {
    if (mode === 'mongodb') {
      if (!mongoose.isValidObjectId(id)) return false;
      const deleted = await Application.findOneAndDelete({ _id: id, userId });
      return Boolean(deleted);
    }

    let removed = false;
    await writeJsonStore((store) => {
      const before = store.applications.length;
      const nextApps = store.applications.filter(
        (item) => !(item.id === id && item.userId === userId)
      );
      removed = nextApps.length < before;
      return { ...store, applications: nextApps };
    });
    return removed;
  }

  async function getStats(userId) {
    const [apps, profile] = await Promise.all([listApplications(userId), getProfile(userId)]);
    const byStatus = {
      wishlist: 0,
      applied: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    };

    let scoredCount = 0;
    let scoreSum = 0;
    let weeklyAppliedCount = 0;
    const weekAgoMs = Date.now() - 7 * 86400000;
    const matchedCounts = new Map();
    const missingCounts = new Map();

    for (const app of apps) {
      if (byStatus[app.status] !== undefined) {
        byStatus[app.status] += 1;
      }
      const score = app.aiAnalysis?.matchScore;
      if (typeof score === 'number') {
        scoredCount += 1;
        scoreSum += score;
      }
      for (const skill of app.aiAnalysis?.matchedSkills || []) {
        matchedCounts.set(skill, (matchedCounts.get(skill) || 0) + 1);
      }
      for (const skill of app.aiAnalysis?.missingSkills || []) {
        missingCounts.set(skill, (missingCounts.get(skill) || 0) + 1);
      }
      const refDate = app.appliedDate ? new Date(app.appliedDate).getTime() : new Date(app.createdAt).getTime();
      if (app.status !== 'wishlist' && refDate >= weekAgoMs) {
        weeklyAppliedCount += 1;
      }
    }

    const sortCounts = (map) =>
      Array.from(map.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([skill, count]) => ({ skill, count }));

    const total = apps.length;
    const activeSubmitted = byStatus.applied + byStatus.interview + byStatus.offer + byStatus.rejected;
    const positiveResponses = byStatus.interview + byStatus.offer;
    const responseRate = activeSubmitted > 0 ? Math.round((positiveResponses / activeSubmitted) * 100) : 0;
    const avgMatchScore = scoredCount > 0 ? Math.round(scoreSum / scoredCount) : null;

    return {
      total,
      byStatus,
      responseRate,
      avgMatchScore,
      scoredCount,
      weeklyAppliedCount,
      weeklyGoal: Number(profile.weeklyGoal) || 5,
      reminders: buildReminders(apps),
      topMatchedSkills: sortCounts(matchedCounts),
      topMissingSkills: sortCounts(missingCounts),
    };
  }

  async function getProfile(userId) {
    if (mode === 'mongodb') {
      let doc = await Profile.findOne({ userId });
      if (!doc) {
        const user = await findUserById(userId);
        const base = user?.isDemo ? DEFAULT_DEMO_PROFILE : createEmptyProfile(user?.name || '');
        doc = await Profile.create({ userId, ...base });
      }
      return doc.toJSON();
    }
    const store = await readJsonStore();
    return store.profiles[userId] || createEmptyProfile();
  }

  async function updateProfile(userId, payload) {
    const skills = Array.isArray(payload.skills)
      ? payload.skills.map((s) => String(s).trim()).filter(Boolean)
      : typeof payload.skills === 'string'
        ? payload.skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

    const parsedGoal =
      payload.weeklyGoal !== undefined
        ? Math.max(1, Math.min(50, Number(payload.weeklyGoal) || 5))
        : undefined;

    const patch = {
      ...(payload.fullName !== undefined && { fullName: String(payload.fullName).trim() }),
      ...(payload.headline !== undefined && { headline: String(payload.headline).trim() }),
      ...(payload.targetRole !== undefined && { targetRole: String(payload.targetRole).trim() }),
      ...(payload.yearsExperience !== undefined && {
        yearsExperience: String(payload.yearsExperience).trim(),
      }),
      ...(skills !== undefined && { skills }),
      ...(payload.resumeText !== undefined && { resumeText: String(payload.resumeText) }),
      ...(payload.portfolioUrl !== undefined && { portfolioUrl: String(payload.portfolioUrl).trim() }),
      ...(payload.linkedinUrl !== undefined && { linkedinUrl: String(payload.linkedinUrl).trim() }),
      ...(parsedGoal !== undefined && { weeklyGoal: parsedGoal }),
    };

    if (mode === 'mongodb') {
      const updated = await Profile.findOneAndUpdate(
        { userId },
        { $set: patch },
        { new: true, upsert: true }
      );
      return updated.toJSON();
    }

    let nextProfile;
    await writeJsonStore((store) => {
      const existing = store.profiles[userId] || createEmptyProfile();
      nextProfile = { ...existing, ...patch };
      return {
        ...store,
        profiles: {
          ...store.profiles,
          [userId]: nextProfile,
        },
      };
    });
    return nextProfile;
  }

  return {
    init,
    getMode,
    findUserByEmail,
    findUserById,
    createUser,
    ensureDemoUser,
    listApplications,
    getApplicationById,
    createApplication,
    updateApplication,
    deleteApplication,
    getStats,
    getProfile,
    updateProfile,
  };
}
