import * as cheerio from 'cheerio';
import { extractSkillsFromText } from './aiService.js';

export async function parseResumeFile(file) {
  if (!file || !file.buffer) {
    const err = new Error('Please attach a resume file (.pdf, .docx, .txt, or .md).');
    err.status = 400;
    throw err;
  }

  const name = (file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();
  let text = '';

  if (name.endsWith('.pdf') || mime.includes('pdf')) {
    const { PDFParse } = await import('pdf-parse');
    const parser = new PDFParse({ data: file.buffer });
    try {
      const result = await parser.getText();
      text = result?.text || '';
    } finally {
      await parser.destroy().catch(() => {});
    }
  } else if (name.endsWith('.docx') || mime.includes('wordprocessingml')) {
    const mammoth = await import('mammoth');
    const result = await mammoth.default.extractRawText({ buffer: file.buffer });
    text = result?.value || '';
  } else if (name.endsWith('.txt') || name.endsWith('.md') || mime.startsWith('text/')) {
    text = file.buffer.toString('utf8');
  } else {
    const err = new Error('Unsupported file format. Upload a .pdf, .docx, .txt, or .md file.');
    err.status = 400;
    throw err;
  }

  const cleanedText = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!cleanedText) {
    const err = new Error('Could not extract readable text from this file.');
    err.status = 400;
    throw err;
  }

  const extractedSkills = extractSkillsFromText(cleanedText);
  const wordCount = cleanedText.split(/\s+/).filter(Boolean).length;

  return {
    text: cleanedText,
    extractedSkills,
    wordCount,
    fileName: file.originalname || 'resume',
  };
}

function isBlockedHostname(hostname) {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }

  const ipv4Match = lower.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

export async function extractJobFromUrl(rawUrl) {
  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    const err = new Error('Please enter a valid job URL (including https://).');
    err.status = 400;
    throw err;
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    const err = new Error('Only http:// and https:// URLs are supported.');
    err.status = 400;
    throw err;
  }

  if (isBlockedHostname(parsedUrl.hostname)) {
    const err = new Error('Internal or local URLs cannot be fetched.');
    err.status = 400;
    throw err;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  let html;
  try {
    const response = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CareerAI-Bot/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!response.ok) {
      throw new Error(`Target site responded with status ${response.status}`);
    }
    html = await response.text();
  } catch (err) {
    const error = new Error(
      `Could not fetch job page (${err.name === 'AbortError' ? 'timed out' : err.message}). You can still paste the description manually.`
    );
    error.status = 422;
    throw error;
  } finally {
    clearTimeout(timer);
  }

  const $ = cheerio.load(html);
  $('script, style, noscript, svg, nav, footer, header').remove();

  const ogTitle = $('meta[property="og:title"]').attr('content') || '';
  const pageTitle = $('title').text() || '';
  const h1Text = $('h1').first().text() || '';
  const ogSite = $('meta[property="og:site_name"]').attr('content') || '';
  const metaDesc =
    $('meta[name="description"]').attr('content') ||
    $('meta[property="og:description"]').attr('content') ||
    '';

  const rawTitle = (h1Text || ogTitle || pageTitle).replace(/\s+/g, ' ').trim();

  let role = rawTitle;
  let company = ogSite.trim();

  const atSplit = rawTitle.match(/^(.+?)\s+(?:at|@|-|\|)\s+(.+?)$/i);
  if (atSplit) {
    role = atSplit[1].trim();
    if (!company) {
      company = atSplit[2].split(/\s*[|\-–]\s*/)[0].trim();
    }
  }

  if (!company) {
    const hostParts = parsedUrl.hostname.replace(/^www\./, '').split('.');
    company = hostParts[0] ? hostParts[0].charAt(0).toUpperCase() + hostParts[0].slice(1) : '';
  }

  const mainContainer = $('main, article, [role="main"]').first();
  const bodyText = (mainContainer.length ? mainContainer.text() : $('body').text())
    .replace(/\s+/g, ' ')
    .trim();

  const jobDescription = (bodyText.length >= 120 ? bodyText : `${metaDesc}\n${bodyText}`)
    .trim()
    .slice(0, 4500);

  return {
    company,
    role,
    jobDescription,
    jobUrl: parsedUrl.toString(),
  };
}
