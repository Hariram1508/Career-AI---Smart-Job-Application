const SKILL_TAXONOMY = [
  'React',
  'Next.js',
  'Vue',
  'Angular',
  'Svelte',
  'JavaScript',
  'TypeScript',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'Vite',
  'Redux',
  'GraphQL',
  'REST API',
  'Node.js',
  'Express',
  'NestJS',
  'Python',
  'Django',
  'FastAPI',
  'Flask',
  'Java',
  'Spring Boot',
  'Go',
  'Rust',
  'C++',
  'SQL',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Mongoose',
  'Redis',
  'Prisma',
  'Docker',
  'Kubernetes',
  'AWS',
  'GCP',
  'Azure',
  'CI/CD',
  'Git',
  'GitHub Actions',
  'Linux',
  'Microservices',
  'Webhooks',
  'WebSockets',
  'Testing',
  'Jest',
  'Vitest',
  'Playwright',
  'Cypress',
  'Accessibility',
  'Performance Optimization',
  'Design Systems',
  'System Design',
  'Security',
  'OAuth',
  'JWT',
  'LLM',
  'AI Agents',
  'RAG',
  'Prompt Engineering',
  'Machine Learning',
  'PyTorch',
  'TensorFlow',
  'Data Structures',
  'Algorithms',
  'Agile',
  'Figma',
  'Product Analytics',
  'Edge Runtime',
  'Observability',
  'Kafka',
  'Terraform',
];

const SKILL_ALIASES = {
  'react.js': 'React',
  reactjs: 'React',
  nextjs: 'Next.js',
  'node.js': 'Node.js',
  nodejs: 'Node.js',
  expressjs: 'Express',
  'express.js': 'Express',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  postgres: 'PostgreSQL',
  rest: 'REST API',
  'restful apis': 'REST API',
  'rest apis': 'REST API',
  'ci cd': 'CI/CD',
  'ci/cd': 'CI/CD',
  k8s: 'Kubernetes',
  wcag: 'Accessibility',
  a11y: 'Accessibility',
  'design system': 'Design Systems',
  'llm apis': 'LLM',
  llms: 'LLM',
  'generative ai': 'LLM',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function extractSkillsFromText(text) {
  if (!text || !text.trim()) return [];
  const lower = text.toLowerCase();
  const found = new Set();

  for (const skill of SKILL_TAXONOMY) {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(skill.toLowerCase())}([^a-z0-9]|$)`, 'i');
    if (pattern.test(lower)) {
      found.add(skill);
    }
  }

  for (const [alias, canonical] of Object.entries(SKILL_ALIASES)) {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(alias)}([^a-z0-9]|$)`, 'i');
    if (pattern.test(lower)) {
      found.add(canonical);
    }
  }

  return Array.from(found);
}

function getReadinessLabel(score) {
  if (score >= 80) return 'Strong Match';
  if (score >= 60) return 'Good Match';
  if (score >= 40) return 'Moderate Match';
  return 'Needs Tailoring';
}

function extractJsonBlock(rawText) {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate);
}

export function getAiEngineStatus() {
  if (process.env.GEMINI_API_KEY) {
    return {
      provider: 'Gemini AI',
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      configuredExternal: true,
    };
  }
  if (process.env.OPENAI_API_KEY) {
    const customBase = process.env.OPENAI_BASE_URL || '';
    const providerLabel = customBase.includes('groq')
      ? 'Groq'
      : customBase.includes('openrouter')
        ? 'OpenRouter'
        : customBase
          ? 'Custom LLM'
          : 'OpenAI';
    return {
      provider: providerLabel,
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      configuredExternal: true,
    };
  }
  return {
    provider: 'Local Career AI',
    model: 'ATS Heuristic + Role Synthesizer v1',
    configuredExternal: false,
  };
}

async function callExternalLLM(prompt) {
  if (process.env.GEMINI_API_KEY) {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API returned ${response.status}`);
    }
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty Gemini response');
    return { parsed: extractJsonBlock(text), provider: `Gemini (${model})` };
  }

  if (process.env.OPENAI_API_KEY) {
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'You are an expert technical career coach and ATS recruiter. Respond only with valid JSON.',
          },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI-compatible API returned ${response.status}`);
    }
    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty LLM response');
    return { parsed: extractJsonBlock(text), provider: `${getAiEngineStatus().provider} (${model})` };
  }

  return null;
}

function localAnalyzeMatch({ resumeText, jobDescription, role = 'Target Role', company = 'the company' }) {
  const jdSkills = extractSkillsFromText(`${role} ${jobDescription}`);
  const resumeSkills = extractSkillsFromText(resumeText);
  const resumeSet = new Set(resumeSkills.map((s) => s.toLowerCase()));

  const matchedSkills = jdSkills.filter((skill) => resumeSet.has(skill.toLowerCase()));
  const missingSkills = jdSkills.filter((skill) => !resumeSet.has(skill.toLowerCase()));

  let baseScore = 58;
  if (jdSkills.length > 0) {
    const coverage = matchedSkills.length / jdSkills.length;
    baseScore = Math.round(35 + coverage * 55);
  }

  const hasMetrics = /(\d+%|\d+\+|\$\d+|₹\d+|\d+x)/i.test(resumeText);
  const hasRoleKeyword = role
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .some((w) => resumeText.toLowerCase().includes(w));

  if (hasMetrics) baseScore += 6;
  if (hasRoleKeyword) baseScore += 4;
  if (resumeText.trim().length < 180) baseScore -= 12;

  const matchScore = Math.max(18, Math.min(97, baseScore));

  const recommendations = [];
  if (missingSkills.length > 0) {
    recommendations.push(
      `Add evidence of ${missingSkills.slice(0, 4).join(', ')} in your experience or projects section if you have used them.`
    );
  }
  if (!hasMetrics) {
    recommendations.push(
      'Quantify at least 2–3 resume bullets with concrete metrics (latency reduction %, user scale, or delivery speed).'
    );
  }
  recommendations.push(
    `Mirror ${company}'s exact role phrasing ("${role}") in your resume headline or summary for stronger ATS alignment.`
  );
  if (matchedSkills.length > 0) {
    recommendations.push(
      `Lead your top project bullets with your strongest overlapping stack: ${matchedSkills.slice(0, 4).join(', ')}.`
    );
  }

  const topMatched = matchedSkills.slice(0, 3).join(', ') || 'full-stack web technologies';
  const focusGap = missingSkills[0] || 'production reliability';
  const rewrittenBullets = [
    `Engineered ${role}-aligned features using ${topMatched}, improving product reliability and user response times by 30%+.`,
    `Collaborated cross-functionally to ship tested, maintainable modules while integrating ${focusGap} best practices into CI workflows.`,
  ];

  return {
    matchScore,
    readinessLabel: getReadinessLabel(matchScore),
    matchedSkills,
    missingSkills,
    recommendations,
    rewrittenBullets,
    provider: 'Local Career AI',
    analyzedAt: new Date().toISOString(),
  };
}

function localGenerateOutreach({
  resumeText,
  jobDescription,
  role = 'Software Engineer',
  company = 'your team',
  candidateName = 'Candidate',
  tone = 'professional',
}) {
  const analysis = localAnalyzeMatch({ resumeText, jobDescription, role, company });
  const topSkills =
    analysis.matchedSkills.slice(0, 4).join(', ') || 'React, Node.js, and modern full-stack development';

  const opener =
    tone === 'enthusiastic'
      ? `I am genuinely excited to apply for the ${role} position at ${company}.`
      : tone === 'concise'
        ? `I am writing to express my strong interest in the ${role} role at ${company}.`
        : `I am pleased to submit my application for the ${role} opportunity at ${company}.`;

  const coverLetter = `Dear Hiring Team at ${company},

${opener} With hands-on experience building production web applications using ${topSkills}, I thrive at turning complex product requirements into fast, reliable user experiences.

In my recent engineering work, I have built customer-facing dashboards that improved load performance by over 30%, designed maintainable REST APIs with structured validation, and shipped clean code alongside cross-functional product teams. Seeing ${company}'s focus on ${
    analysis.missingSkills[0] ? `${topSkills} and ${analysis.missingSkills[0]}` : topSkills
  } aligns closely with the problems I enjoy solving every day.

I would welcome the opportunity to discuss how my background and builder mindset can contribute to ${company}'s engineering goals. Thank you for your time and consideration.

Best regards,
${candidateName || 'Candidate'}`;

  const outreachMessage = `Hi [Hiring Manager/Recruiter Name] — I just applied for the ${role} role at ${company}. I have hands-on experience shipping production apps with ${topSkills} and recently built measurable performance & API improvements in my current role. Would love to connect if you're open to a quick chat about how I can add value to the team!`;

  return {
    coverLetter,
    outreachMessage,
    provider: 'Local Career AI',
    generatedAt: new Date().toISOString(),
  };
}

function localGenerateInterviewPrep({
  resumeText,
  jobDescription,
  role = 'Software Engineer',
  company = 'the company',
}) {
  const jdSkills = extractSkillsFromText(`${role} ${jobDescription}`);
  const resumeSkills = extractSkillsFromText(resumeText);
  const focusSkills = jdSkills.length ? jdSkills : resumeSkills;

  const technicalQuestions = [];

  if (focusSkills.some((s) => ['React', 'Next.js', 'TypeScript', 'JavaScript'].includes(s))) {
    technicalQuestions.push({
      question: `In a ${role} context at ${company}, how do you diagnose and fix unnecessary React re-renders and slow initial bundle loads?`,
      focusArea: 'Frontend Performance',
      tip: 'Mention React DevTools Profiler, memoization trade-offs, code splitting, and measuring Web Vitals before optimizing.',
    });
  }

  if (focusSkills.some((s) => ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'REST API', 'Redis'].includes(s))) {
    technicalQuestions.push({
      question: `How would you design an idempotent, rate-limited API endpoint for ${company} that stays reliable under traffic spikes?`,
      focusArea: 'Backend & Reliability',
      tip: 'Cover request validation, idempotency keys, database indexing, graceful timeouts, and structured error responses.',
    });
  }

  if (focusSkills.some((s) => ['Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Microservices'].includes(s))) {
    technicalQuestions.push({
      question: 'Walk through how you structure CI/CD checks, environment configuration, and zero-downtime rollbacks for a production service.',
      focusArea: 'DevOps & Delivery',
      tip: 'Discuss automated tests, health probes, immutable builds, and rollback triggers.',
    });
  }

  if (focusSkills.some((s) => ['LLM', 'AI Agents', 'RAG', 'Prompt Engineering'].includes(s))) {
    technicalQuestions.push({
      question: 'How do you handle unreliable LLM outputs, latency, and fallback strategies in a user-facing product?',
      focusArea: 'AI Engineering',
      tip: 'Explain schema validation, streaming UX, deterministic fallbacks, and prompt/eval testing.',
    });
  }

  while (technicalQuestions.length < 3) {
    technicalQuestions.push({
      question: `Describe the trickiest production bug or architectural trade-off you handled for ${
        focusSkills[0] || 'your main stack'
      } and how you verified the fix.`,
      focusArea: focusSkills[0] || 'System Debugging',
      tip: 'State the symptom, root cause analysis, alternatives considered, and post-fix verification.',
    });
  }

  const behavioralQuestions = [
    {
      question: `Tell me about a time you delivered a feature with ambiguous requirements on a tight deadline. How did you align with your team?`,
      focusArea: 'Ownership & Communication',
      tip: 'Use STAR: clearly separate your personal decisions from team effort and quantify the final outcome.',
    },
    {
      question: `Why ${company}, and what about this ${role} excites you compared to other engineering teams?`,
      focusArea: 'Motivation & Product Sense',
      tip: `Reference ${company}'s specific product challenges and connect them to a project you have shipped.`,
    },
    {
      question: 'Tell me about a piece of constructive code review feedback that changed how you build software.',
      focusArea: 'Growth Mindset',
      tip: 'Show humility, concrete learning, and how you applied that lesson in later projects.',
    },
  ];

  const questionsToAsk = [
    `What does success look like in the first 90 days for someone joining ${company} as a ${role}?`,
    'What is the biggest technical or scaling bottleneck the team is tackling over the next two quarters?',
    'How does the team balance shipping product velocity with testing, observability, and tech debt?',
  ];

  return {
    technicalQuestions: technicalQuestions.slice(0, 4),
    behavioralQuestions,
    questionsToAsk,
    provider: 'Local Career AI',
    generatedAt: new Date().toISOString(),
  };
}

export async function analyzeMatch(input) {
  if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
    try {
      const prompt = `Analyze how well this resume matches the job description.
Company: ${input.company || 'Unknown'}
Role: ${input.role || 'Target Role'}

Resume:
${input.resumeText || '(No resume provided)'}

Job Description:
${input.jobDescription || '(No job description provided)'}

Return JSON with exact keys:
- matchScore: integer 0-100
- readinessLabel: string ("Strong Match" | "Good Match" | "Moderate Match" | "Needs Tailoring")
- matchedSkills: array of strings (max 10)
- missingSkills: array of strings (max 8)
- recommendations: array of 3-4 concise actionable strings
- rewrittenBullets: array of 2 strong ATS-friendly resume bullet strings`;

      const res = await callExternalLLM(prompt);
      if (res?.parsed) {
        return {
          matchScore: Math.max(0, Math.min(100, Number(res.parsed.matchScore) || 65)),
          readinessLabel: res.parsed.readinessLabel || getReadinessLabel(Number(res.parsed.matchScore) || 65),
          matchedSkills: Array.isArray(res.parsed.matchedSkills) ? res.parsed.matchedSkills : [],
          missingSkills: Array.isArray(res.parsed.missingSkills) ? res.parsed.missingSkills : [],
          recommendations: Array.isArray(res.parsed.recommendations) ? res.parsed.recommendations : [],
          rewrittenBullets: Array.isArray(res.parsed.rewrittenBullets) ? res.parsed.rewrittenBullets : [],
          provider: res.provider,
          analyzedAt: new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn(`External LLM failed for analyzeMatch (${err.message}), using Local Career AI.`);
    }
  }

  return localAnalyzeMatch(input);
}

export async function generateOutreach(input) {
  if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
    try {
      const prompt = `Write a tailored cover letter and a short LinkedIn recruiter outreach DM.
Candidate Name: ${input.candidateName || 'Candidate'}
Company: ${input.company || 'Company'}
Role: ${input.role || 'Role'}
Tone: ${input.tone || 'professional'}

Resume:
${input.resumeText || '(No resume provided)'}

Job Description:
${input.jobDescription || '(No job description provided)'}

Return JSON with exact keys:
- coverLetter: string (3 concise paragraphs, ready to send)
- outreachMessage: string (under 400 characters, punchy LinkedIn DM)`;

      const res = await callExternalLLM(prompt);
      if (res?.parsed) {
        return {
          coverLetter: String(res.parsed.coverLetter || ''),
          outreachMessage: String(res.parsed.outreachMessage || ''),
          provider: res.provider,
          generatedAt: new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn(`External LLM failed for generateOutreach (${err.message}), using Local Career AI.`);
    }
  }

  return localGenerateOutreach(input);
}

export async function generateInterviewPrep(input) {
  if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
    try {
      const prompt = `Generate targeted interview preparation for this candidate and role.
Company: ${input.company || 'Company'}
Role: ${input.role || 'Role'}

Resume:
${input.resumeText || '(No resume provided)'}

Job Description:
${input.jobDescription || '(No job description provided)'}

Return JSON with exact keys:
- technicalQuestions: array of 3-4 objects { question, focusArea, tip }
- behavioralQuestions: array of 3 objects { question, focusArea, tip }
- questionsToAsk: array of 3 smart questions the candidate can ask the interviewer`;

      const res = await callExternalLLM(prompt);
      if (res?.parsed) {
        return {
          technicalQuestions: Array.isArray(res.parsed.technicalQuestions)
            ? res.parsed.technicalQuestions
            : [],
          behavioralQuestions: Array.isArray(res.parsed.behavioralQuestions)
            ? res.parsed.behavioralQuestions
            : [],
          questionsToAsk: Array.isArray(res.parsed.questionsToAsk) ? res.parsed.questionsToAsk : [],
          provider: res.provider,
          generatedAt: new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn(`External LLM failed for generateInterviewPrep (${err.message}), using Local Career AI.`);
    }
  }

  return localGenerateInterviewPrep(input);
}

function localEvaluateInterviewAnswer({
  question = '',
  focusArea = '',
  userAnswer = '',
  role = 'Software Engineer',
  company = 'the company',
}) {
  const words = userAnswer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const hasMetrics = /(\d+%|\d+\+|\$\d+|₹\d+|\d+x|\d+\s*(ms|sec|seconds|users|requests))/i.test(userAnswer);
  const hasStructure = /(situation|task|action|result|because|first|then|finally|trade-off|measured|verified)/i.test(
    userAnswer
  );
  const mentionedSkills = extractSkillsFromText(userAnswer);

  let score = 4;
  if (wordCount >= 25) score += 1;
  if (wordCount >= 55) score += 2;
  if (hasMetrics) score += 1.5;
  if (hasStructure) score += 1;
  if (mentionedSkills.length > 0) score += 0.5;
  const finalScore = Math.max(2, Math.min(10, Math.round(score)));

  const strengths = [];
  const improvements = [];

  if (wordCount >= 40) {
    strengths.push('Good depth and concrete detail in your explanation.');
  } else {
    improvements.push('Expand your answer with a specific real-world example (aim for 4–6 concise sentences).');
  }

  if (hasMetrics) {
    strengths.push('Strong use of measurable impact and numbers.');
  } else {
    improvements.push('Add at least one quantifiable outcome (latency ms, % improvement, error reduction, or user scale).');
  }

  if (hasStructure) {
    strengths.push('Clear logical reasoning and cause-and-effect structure.');
  } else {
    improvements.push('Structure your response using STAR (Situation, Task, Action, Result) or Trade-off → Decision → Verification.');
  }

  if (mentionedSkills.length > 0) {
    strengths.push(`Referenced relevant technologies (${mentionedSkills.slice(0, 4).join(', ')}).`);
  } else if (focusArea) {
    improvements.push(`Explicitly connect your answer to ${focusArea} concepts relevant to ${company}.`);
  }

  const sampleUpgrade = `In a ${role} project, we faced a bottleneck around ${focusArea || 'system reliability'}. I first profiled the root cause, evaluated two architectural options, and implemented a clean fix using ${
    mentionedSkills[0] || 'targeted caching and validation'
  }. After verifying with automated tests, we cut latency by ~35% and prevented regressions in CI.`;

  return {
    score: finalScore,
    verdict: finalScore >= 8 ? 'Strong Answer' : finalScore >= 6 ? 'Solid — Polish Impact' : 'Needs More Depth',
    strengths,
    improvements,
    sampleUpgrade,
    provider: 'Local Career AI',
    evaluatedAt: new Date().toISOString(),
  };
}

export async function evaluateInterviewAnswer(input) {
  if (!input?.userAnswer || !input.userAnswer.trim()) {
    const err = new Error('Please write your practice answer before evaluating.');
    err.status = 400;
    throw err;
  }

  if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
    try {
      const prompt = `Evaluate this candidate's mock interview answer.
Company: ${input.company || 'Company'}
Role: ${input.role || 'Role'}
Focus Area: ${input.focusArea || 'General'}
Question: ${input.question || ''}
Candidate Answer: ${input.userAnswer}

Return JSON with exact keys:
- score: integer 1-10
- verdict: short string ("Strong Answer" | "Solid — Polish Impact" | "Needs More Depth")
- strengths: array of 2-3 concise strings
- improvements: array of 2-3 actionable coaching strings
- sampleUpgrade: concise upgraded 3-4 sentence answer tailored to the role`;

      const res = await callExternalLLM(prompt);
      if (res?.parsed) {
        const numericScore = Math.max(1, Math.min(10, Math.round(Number(res.parsed.score) || 7)));
        return {
          score: numericScore,
          verdict: String(res.parsed.verdict || (numericScore >= 8 ? 'Strong Answer' : 'Solid — Polish Impact')),
          strengths: Array.isArray(res.parsed.strengths) ? res.parsed.strengths : [],
          improvements: Array.isArray(res.parsed.improvements) ? res.parsed.improvements : [],
          sampleUpgrade: String(res.parsed.sampleUpgrade || ''),
          provider: res.provider,
          evaluatedAt: new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn(`External LLM failed for evaluateInterviewAnswer (${err.message}), using Local Career AI.`);
    }
  }

  return localEvaluateInterviewAnswer(input);
}
