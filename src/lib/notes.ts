import notesData from '../data/notes-data.json';
import { posix as path } from 'node:path';

export const CATEGORY_LABELS: Record<string, string> = {
  'ai-tools': 'AI 工具',
  'ai-agent': 'AI Agent',
  'ai-ml': 'AI/ML',
  'ai-research': 'AI 研究',
  'programming': '编程',
  'dev-tools': '开发工具',
  'tools': '命令行',
  'self-growth': '自我成长',
  'sociology': '社会学',
  'weterm-ai-architecture': 'AI 架构',
  'shares': '分享',
};

export const SUBCATEGORY_LABELS: Record<string, string> = {
  'ai-ide': 'AI IDE',
  'claude-code': 'Claude Code',
  'mcp': 'MCP',
  'agent-skill': 'Agent & Skill',
  'agent-architecture': 'Agent 架构',
  'ai-model': '模型应用',
  'ai-video': '视频生成',
  'browser-automation': '浏览器自动化',
  'productivity': '效率工具',
  'ai-productivity': 'AI 生产力',
  'writing': '写作',
  'case-study': '案例',
  'industry': '行业洞察',
  'osint-tools': 'OSINT',
  'career-development': '职业发展',
  'prompt-engineering': 'Prompt',
  'vibe-engineering': 'Vibe Engineering',
  'team-collaboration': '协作',
  'web-scraping': 'Web Scraping',
  'deep-research': '深度研究',
  'translation': '翻译',
  'models': '模型',
  'behavior-change': '行为改变',
  'health-optimization': '健康',
};

export interface Note {
  title: string;
  date: string;
  category: string;
  subcategory: string;
  tags: string[];
  slug: string;
  path: string;
  summary: string;
  content?: string;
}

export interface NotesSource {
  repository: string;
  ref: string;
  commit: string;
}

const data = notesData as {
  notes?: Note[];
  source?: NotesSource;
};

const EXCLUDED_NOTE_SLUGS = new Set([
  'ai-native-ad-frontend-spec-skill-conductor-pipeline',
  'rock-kingdom-world-ai-efficiency-knowledge-tools-eval',
  'vibeflow-governed-ai-rd-harness',
  'agent-skill-eval-tperf-practice',
  'agentic-rag-grpo-training-with-verl',
  'multi-agent-reconciliation-harness-cross-validation',
]);

const IMAGE_PATH_PATTERN = /\.(avif|gif|jpe?g|png|svg|webp)$/i;
const notes = (data.notes || []).map(note => ({
  ...note,
  title: sanitizePublicNoteText(note.title),
  summary: sanitizePublicNoteText(note.summary || ''),
  content: note.content ? sanitizePublicNoteText(note.content) : note.content,
}));
const notePathToSlug = new Map(notes.map(note => [normalizeRepoPath(note.path), note.slug]));
const notePathToNote = new Map(notes.map(note => [normalizeRepoPath(note.path), note]));

export function getAllNotes(): Note[] {
  return notes.filter(note => !EXCLUDED_NOTE_SLUGS.has(note.slug));
}

export function getNotesSource(): NotesSource {
  return data.source || {
    repository: 'yupeng0512/learning-notes',
    ref: 'main',
    commit: 'main',
  };
}

export function getCategoryLabel(category: string): string {
  return CATEGORY_LABELS[category] || category;
}

export function getSubcategoryLabel(subcategory: string): string {
  return SUBCATEGORY_LABELS[subcategory] || subcategory;
}

export function formatNoteDate(date: string): string {
  return date.slice(5);
}

export function getNoteUrl(note: Note): string {
  return `/blog/${note.slug}`;
}

export function sanitizePublicNoteText(value: string): string {
  let text = value;
  text = text.replace(
    /\[[^\]]+\]\(([^)]+)\)/g,
    (full, href: string) => ([...EXCLUDED_NOTE_SLUGS].some(slug => href.includes(slug)) ? '（内部案例已省略）' : full),
  );
  text = text.replace(
    /https?:\/\/github\.com\/yupeng0512\/learning-notes\/blob\/[^/\s)"']+\/([^\s)"']+)/g,
    '/$1',
  );
  text = text.replace(/\/Users\/yupeng\/learning-notes\//g, '/');
  text = text.replace(/\/Users\//g, '~/');
  text = text.replace(/\[([^\]]+)\]\((?:\/data)?\/home\/archerpyu\/[^)]+\)/g, '$1');
  text = text.replace(/\/data\/home\/archerpyu\b/g, '~');
  text = text.replace(/\/home\/archerpyu\b/g, '~');
  text = text.replace(/\/data\/workspace\//g, '~/');
  text = text.replace(/https?:\/\/github\.com\/yupeng0512\/learning-notes\S*/g, '');
  text = text.replace(/https?:\/\/github\.com\/yupeng0512\/cursor-skills\S*/g, '');
  text = text.replace(/yupeng0512\/learning-notes/g, '');
  text = text.replace(/yupeng0512\/cursor-skills/g, '');
  text = text.replace(/\blearning-notes\b/g, '笔记库');
  text = text.replace(/https?:\/\/memos\.memtensor\.cn\S*/g, '（接口地址已省略）');
  text = text.replace(/https?:\/\/github\.com\/MemTensor\/(?!MemT-1\.0(?:[/?#]|\b))\S*/g, '（仓库地址已省略）');
  text = text.replace(/\[([^\]]+)\]\(https?:\/\/(?!open\.|www\.)[a-z0-9]{6,}\.feishu\.cn[^)]*\)/g, '（飞书文档链接已省略）');
  text = text.replace(/https?:\/\/(?!open\.|www\.)[a-z0-9]{6,}\.feishu\.cn\S*/g, '（飞书文档链接已省略）');
  text = text.replace(/\[([^\]]+)\]\(https?:\/\/km\.woa\.com[^)]*\)/g, '（内部链接已省略）');
  text = text.replace(/https?:\/\/km\.woa\.com\S*/g, '（内部链接已省略）');
  text = text.replace(/内部技术分享（腾讯太极-大模型平台）/g, '内部材料（来源已省略）');
  text = text.replace(/内部技术分享文章（[^）\n]*）/g, '内部材料（来源已省略）');
  text = text.replace(/原文：内部技术分享(?!（)/g, '原文：内部材料（来源已省略）');
  text = text.replace(/没有访问内部 Knot 页面和工蜂仓库/g, '没有访问内部代码托管');
  text = text.replace(/工蜂/g, '内部代码托管');
  text = text.replace(/太极平台/g, '内部训练平台');
  text = text.replace(/ops-dashboard/g, '运维面板');
  text = text.replace(/trading-system/g, '交易系统');
  text = text.replace(/trade-radar/g, '交易雷达');
  text = text.replace(/正常日志保留 7 天，错误日志保留 90 天/g, '按日志级别设置不同保留期');
  text = text.replace(/成功交易记录保留 30 天，异常交易保留 180 天/g, '按结果类型设置不同保留期');
  text = text.replace(/洛克王国/g, '该内部案例');
  text = text.replace(/百度 iCafe/g, '企业 Issue 系统');
  text = text.replace(/\biCafe\b/g, '企业 Issue 系统');
  text = text.replace(/、Knot、/g, '、');
  return text;
}

export function getRenderableNoteContent(note: Note): string {
  const content = note.content || '';
  const trimmed = content.trimStart();
  const [firstLine = '', ...rest] = trimmed.split(/\r?\n/);
  if (firstLine.startsWith('# ') && firstLine.slice(2).trim() === note.title) {
    return rest.join('\n').trimStart();
  }
  return trimmed;
}

export function resolveNoteHref(currentNote: Note, href: string): string {
  if (isSpecialHref(href)) {
    return href;
  }

  const githubPath = extractGithubLearningNotesPath(href);
  if (githubPath) {
    return hrefForRepoPath(githubPath, href);
  }

  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(href) || href.startsWith('//')) {
    return href;
  }

  const [hrefPath, suffix = ''] = splitHrefSuffix(href);
  const repoPath = toRepoRelativePath(currentNote, hrefPath);
  if (!repoPath) return href;

  const slug = notePathToSlug.get(repoPath);
  if (slug && EXCLUDED_NOTE_SLUGS.has(slug)) return '/blog';
  return slug ? `/blog/${slug}${suffix}` : href;
}

export function resolveNoteImageSrc(currentNote: Note, src: string): string {
  if (isSpecialHref(src) || src.startsWith('data:')) {
    return src;
  }

  const githubPath = extractGithubLearningNotesPath(src);
  if (githubPath) {
    return assetHrefForRepoPath(githubPath, src);
  }

  if (isAbsoluteHref(src)) {
    return src;
  }

  const [srcPath, suffix = ''] = splitHrefSuffix(src);
  const repoPath = toRepoRelativeAssetPath(currentNote, srcPath);
  if (!repoPath) return src;

  return `/notes-assets/${encodeRepoPath(repoPath)}${suffix}`;
}

export function createNoteLinkRewriter() {
  return function rehypeRewriteNoteLinks() {
    return function transformer(tree: unknown, file: unknown) {
      const currentNote = getNoteFromVFile(file);
      if (!currentNote) return;

      visitElements(tree, node => {
        if (node.tagName !== 'a' && node.tagName !== 'img') return;
        const propName = node.tagName === 'a' ? 'href' : 'src';
        const value = node.properties?.[propName];
        if (typeof value !== 'string') return;
        node.properties[propName] = node.tagName === 'img'
          ? resolveNoteImageSrc(currentNote, value)
          : resolveNoteHref(currentNote, value);
      });
    };
  };
}

function getNoteFromVFile(file: unknown): Note | null {
  const frontmatter = (file as { data?: { astro?: { frontmatter?: Record<string, unknown> } } })
    ?.data
    ?.astro
    ?.frontmatter;
  const notePath = frontmatter?.notePath;
  if (typeof notePath !== 'string') return null;
  return notePathToNote.get(normalizeRepoPath(notePath)) || null;
}

function splitHrefSuffix(href: string): [string, string?] {
  const match = href.match(/^([^?#]*)([?#].*)?$/);
  return [match?.[1] || href, match?.[2]];
}

function isSpecialHref(href: string): boolean {
  return !href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:');
}

function isAbsoluteHref(href: string): boolean {
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(href) || href.startsWith('//');
}

function extractGithubLearningNotesPath(href: string): string | null {
  try {
    const url = new URL(href);
    const match = url.pathname.match(/^\/yupeng0512\/learning-notes\/blob\/[^/]+\/(.+)$/);
    if (!match) return null;
    return decodeURIComponent(match[1]) + url.search + url.hash;
  } catch {
    return null;
  }
}

function hrefForRepoPath(repoPathWithSuffix: string, fallback: string): string {
  const [repoPath, suffix = ''] = splitHrefSuffix(repoPathWithSuffix);
  const slug = notePathToSlug.get(normalizeRepoPath(repoPath));
  if (slug && EXCLUDED_NOTE_SLUGS.has(slug)) return '/blog';
  return slug ? `/blog/${slug}${suffix}` : fallback;
}

function assetHrefForRepoPath(repoPathWithSuffix: string, fallback: string): string {
  const [repoPath, suffix = ''] = splitHrefSuffix(repoPathWithSuffix);
  const normalizedPath = normalizeRepoPath(repoPath);
  return isImagePath(normalizedPath) ? `/notes-assets/${encodeRepoPath(normalizedPath)}${suffix}` : fallback;
}

function toRepoRelativePath(currentNote: Note, hrefPath: string): string | null {
  if (!hrefPath.endsWith('.md')) return null;

  let rawPath = safeDecodeURIComponent(hrefPath);
  const localRoot = '/Users/yupeng/learning-notes/';
  if (rawPath.startsWith(localRoot)) {
    rawPath = rawPath.slice(localRoot.length);
  } else if (rawPath.startsWith('/')) {
    rawPath = rawPath.slice(1);
  } else {
    rawPath = path.join(path.dirname(currentNote.path), rawPath);
  }

  return normalizeRepoPath(rawPath);
}

function toRepoRelativeAssetPath(currentNote: Note, hrefPath: string): string | null {
  let rawPath = safeDecodeURIComponent(hrefPath.trim().replace(/^<|>$/g, ''));
  if (!isImagePath(rawPath)) return null;

  const localRoot = '/Users/yupeng/learning-notes/';
  if (rawPath.startsWith(localRoot)) {
    rawPath = rawPath.slice(localRoot.length);
  } else if (rawPath.startsWith('/')) {
    rawPath = rawPath.slice(1);
  } else {
    rawPath = path.join(path.dirname(currentNote.path), rawPath);
  }

  const normalizedPath = normalizeRepoPath(rawPath);
  if (!normalizedPath || normalizedPath.startsWith('../') || normalizedPath.startsWith('/')) return null;
  return normalizedPath;
}

function isImagePath(value: string): boolean {
  return IMAGE_PATH_PATTERN.test(value);
}

function encodeRepoPath(value: string): string {
  return value.split('/').map(encodeURIComponent).join('/');
}

function normalizeRepoPath(value: string): string {
  return path.normalize(value).replace(/^\.\//, '');
}

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

type ElementNode = {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: unknown[];
};

function visitElements(node: unknown, callback: (node: ElementNode) => void) {
  if (!node || typeof node !== 'object') return;
  const element = node as ElementNode;
  if (element.type === 'element') callback(element);
  if (Array.isArray(element.children)) {
    for (const child of element.children) visitElements(child, callback);
  }
}
