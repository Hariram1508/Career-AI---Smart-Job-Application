import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { createStorageService } from '../src/services/storage.js';

describe('Career AI Backend API', () => {
  let server;
  let baseUrl;
  let tmpDir;

  before(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'career-ai-test-'));
    const storage = createStorageService({
      dataFilePath: path.join(tmpDir, 'test-db.json'),
      seedOnInit: true,
    });
    await storage.init();

    const app = createApp({ storage });
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('returns health and rejects unauthenticated protected requests', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.storageMode, 'json');

    const unauth = await fetch(`${baseUrl}/api/applications`);
    assert.equal(unauth.status, 401);
  });

  it('supports registration, login, demo session, and multi-user isolation', async () => {
    const demoRes = await fetch(`${baseUrl}/api/auth/demo`, { method: 'POST' });
    assert.equal(demoRes.status, 200);
    const demoData = await demoRes.json();
    assert.ok(demoData.token);
    assert.equal(demoData.user.isDemo, true);

    const demoAppsRes = await fetch(`${baseUrl}/api/applications`, {
      headers: { Authorization: `Bearer ${demoData.token}` },
    });
    const demoApps = await demoAppsRes.json();
    assert.equal(demoApps.applications.length, 3);

    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Priya Sundar',
        email: 'priya@example.com',
        password: 'password123',
      }),
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    assert.ok(regData.token);

    // New user starts with isolated empty list
    const priyaAppsRes = await fetch(`${baseUrl}/api/applications`, {
      headers: { Authorization: `Bearer ${regData.token}` },
    });
    const priyaApps = await priyaAppsRes.json();
    assert.equal(priyaApps.applications.length, 0);

    // Login check
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'priya@example.com',
        password: 'password123',
      }),
    });
    assert.equal(loginRes.status, 200);
  });

  it('supports full application CRUD, AI match, answer evaluation, and stats', async () => {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Karthik Raj',
        email: 'karthik@example.com',
        password: 'password123',
      }),
    });
    const { token } = await regRes.json();
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    // Update profile first
    const putProfile = await fetch(`${baseUrl}/api/ai/profile`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        fullName: 'Karthik Raj',
        weeklyGoal: 7,
        skills: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
        resumeText:
          'Karthik Raj — Full-Stack Engineer building React, TypeScript, Node.js, MongoDB systems with 45% faster APIs.',
      }),
    });
    assert.equal(putProfile.status, 200);

    const today = new Date().toISOString().slice(0, 10);
    const createRes = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        company: 'Acme Cloud',
        role: 'Full-Stack Engineer',
        status: 'interview',
        appliedDate: today,
        interviewDate: today,
        interviewStage: 'System Design',
        priority: 'high',
        workMode: 'remote',
        jobDescription: 'Looking for React, TypeScript, Node.js, MongoDB, Docker, and Redis experience.',
      }),
    });
    assert.equal(createRes.status, 201);
    const { application } = await createRes.json();

    const analyzeRes = await fetch(`${baseUrl}/api/applications/${application.id}/analyze`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({}),
    });
    assert.equal(analyzeRes.status, 200);
    const analyzed = await analyzeRes.json();
    assert.ok(analyzed.aiAnalysis.matchedSkills.includes('React'));
    assert.ok(analyzed.aiAnalysis.missingSkills.includes('Redis'));

    const outreachRes = await fetch(`${baseUrl}/api/applications/${application.id}/outreach`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ tone: 'enthusiastic' }),
    });
    assert.equal(outreachRes.status, 200);

    const prepRes = await fetch(`${baseUrl}/api/applications/${application.id}/interview-prep`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({}),
    });
    assert.equal(prepRes.status, 200);

    const evalRes = await fetch(`${baseUrl}/api/applications/${application.id}/evaluate-answer`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        question: 'How do you handle unnecessary React re-renders?',
        focusArea: 'Frontend Performance',
        userAnswer:
          'First I profile with React DevTools to measure slow renders. Then I split state, memoize expensive trees, and reduced render time by 40% in production.',
      }),
    });
    assert.equal(evalRes.status, 200);
    const evaluated = await evalRes.json();
    assert.ok(evaluated.evaluation.score >= 6);
    assert.ok(evaluated.evaluation.strengths.length > 0);

    const statsRes = await fetch(`${baseUrl}/api/applications/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(statsRes.status, 200);
    const stats = await statsRes.json();
    assert.equal(stats.weeklyGoal, 7);
    assert.equal(stats.weeklyAppliedCount, 1);
    assert.ok(stats.reminders.length >= 1);
  });

  it('parses uploaded resume files and blocks SSRF on extract-url', async () => {
    const demoRes = await fetch(`${baseUrl}/api/auth/demo`, { method: 'POST' });
    const { token } = await demoRes.json();

    const formData = new FormData();
    formData.append(
      'file',
      new Blob(['Jane Doe\nReact, TypeScript, Node.js, Docker, PostgreSQL'], { type: 'text/plain' }),
      'resume.txt'
    );

    const parseRes = await fetch(`${baseUrl}/api/ai/resume/parse`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    assert.equal(parseRes.status, 200);
    const parsed = await parseRes.json();
    assert.ok(parsed.extractedSkills.includes('Docker'));
    assert.ok(parsed.wordCount >= 6);

    const ssrfRes = await fetch(`${baseUrl}/api/ai/extract-url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ url: 'http://127.0.0.1:5000/api/health' }),
    });
    assert.equal(ssrfRes.status, 400);
  });
});
