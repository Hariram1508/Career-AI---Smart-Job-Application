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
      seedOnInit: false,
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

  it('returns health and AI status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.storageMode, 'json');
    assert.ok(body.ai.provider);
  });

  it('supports full application CRUD, filtering, and stats', async () => {
    // Reject invalid creation
    const invalidRes = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ company: '' }),
    });
    assert.equal(invalidRes.status, 400);

    // Create valid application
    const createRes = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        company: 'Acme Cloud',
        role: 'Full-Stack Engineer',
        status: 'applied',
        priority: 'high',
        workMode: 'remote',
        jobDescription: 'Looking for React, TypeScript, Node.js, MongoDB, Docker, and Redis experience.',
      }),
    });
    assert.equal(createRes.status, 201);
    const { application } = await createRes.json();
    assert.equal(application.company, 'Acme Cloud');
    assert.equal(application.status, 'applied');

    // Run per-application AI match analysis
    const analyzeRes = await fetch(`${baseUrl}/api/applications/${application.id}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(analyzeRes.status, 200);
    const analyzed = await analyzeRes.json();
    assert.equal(typeof analyzed.aiAnalysis.matchScore, 'number');
    assert.ok(analyzed.aiAnalysis.matchedSkills.includes('React'));
    assert.ok(analyzed.aiAnalysis.missingSkills.includes('Redis'));

    // Generate cover letter & LinkedIn DM
    const outreachRes = await fetch(`${baseUrl}/api/applications/${application.id}/outreach`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tone: 'enthusiastic' }),
    });
    assert.equal(outreachRes.status, 200);
    const outreach = await outreachRes.json();
    assert.ok(outreach.coverLetter.includes('Acme Cloud'));
    assert.ok(outreach.outreachMessage.includes('Full-Stack Engineer'));

    // Generate interview prep
    const prepRes = await fetch(`${baseUrl}/api/applications/${application.id}/interview-prep`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(prepRes.status, 200);
    const prep = await prepRes.json();
    assert.ok(prep.interviewPrep.technicalQuestions.length >= 3);
    assert.ok(prep.interviewPrep.behavioralQuestions.length >= 3);

    // Update status to interview
    const patchRes = await fetch(`${baseUrl}/api/applications/${application.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'interview' }),
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.application.status, 'interview');

    // Stats check
    const statsRes = await fetch(`${baseUrl}/api/applications/stats`);
    assert.equal(statsRes.status, 200);
    const stats = await statsRes.json();
    assert.equal(stats.total, 1);
    assert.equal(stats.byStatus.interview, 1);
    assert.equal(stats.responseRate, 100);

    // Delete application
    const delRes = await fetch(`${baseUrl}/api/applications/${application.id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);
  });

  it('updates profile and runs standalone AI workbench analysis', async () => {
    const putProfile = await fetch(`${baseUrl}/api/ai/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Priya Sundar',
        skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
        resumeText: 'Priya Sundar — Python, FastAPI, PostgreSQL, Docker engineer with 3 years scaling APIs by 40%.',
      }),
    });
    assert.equal(putProfile.status, 200);
    const { profile } = await putProfile.json();
    assert.equal(profile.fullName, 'Priya Sundar');
    assert.deepEqual(profile.skills, ['Python', 'FastAPI', 'PostgreSQL', 'Docker']);

    const aiRes = await fetch(`${baseUrl}/api/ai/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        company: 'Linear',
        role: 'Backend Engineer',
        jobDescription: 'Python, FastAPI, PostgreSQL, Redis, Kubernetes',
      }),
    });
    assert.equal(aiRes.status, 200);
    const { aiAnalysis } = await aiRes.json();
    assert.ok(aiAnalysis.matchedSkills.includes('Python'));
    assert.ok(aiAnalysis.missingSkills.includes('Kubernetes'));
  });
});
