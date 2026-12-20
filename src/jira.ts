import axios, { AxiosError, AxiosInstance } from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN } = process.env;

if (!JIRA_BASE_URL || !JIRA_EMAIL || !JIRA_API_TOKEN) {
  throw new Error('Missing Jira config: set JIRA_BASE_URL, JIRA_EMAIL and JIRA_API_TOKEN in .env');
}

const authToken = Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');

const client: AxiosInstance = axios.create({
  baseURL: `${JIRA_BASE_URL.replace(/\/+$/, '')}/rest/api/3`,
  headers: {
    Authorization: `Basic ${authToken}`,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

client.interceptors.request.use((config) => {
  console.log(`[jira] ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

client.interceptors.response.use((response) => {
  console.log(`[jira] ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
  return response;
});

function describeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<{ errorMessages?: string[]; errors?: Record<string, string> }>;
    const status = err.response?.status ?? 'no response';
    const data = err.response?.data;
    const messages = [...(data?.errorMessages ?? []), ...Object.values(data?.errors ?? {})];
    return `HTTP ${status}${messages.length ? `: ${messages.join('; ')}` : ` (${err.message})`}`;
  }
  return error instanceof Error ? error.message : String(error);
}

// ---------- ADF types & helpers ----------

export interface AdfNode {
  type: string;
  text?: string;
  content?: AdfNode[];
  attrs?: Record<string, unknown>;
  marks?: unknown[];
}

export interface AdfDoc {
  type: 'doc';
  version: 1;
  content: AdfNode[];
}

const BLOCK_TYPES = new Set([
  'paragraph',
  'heading',
  'blockquote',
  'codeBlock',
  'rule',
  'panel',
  'listItem',
  'tableRow',
  'mediaSingle',
]);

function adfToText(node: AdfNode | null | undefined): string {
  if (!node) return '';

  switch (node.type) {
    case 'text':
      return node.text ?? '';
    case 'hardBreak':
      return '\n';
    case 'mention':
    case 'emoji':
      return String(node.attrs?.text ?? node.attrs?.shortName ?? '');
    case 'inlineCard':
      return String(node.attrs?.url ?? '');
  }

  const children = node.content ?? [];
  let text: string;

  if (node.type === 'bulletList' || node.type === 'orderedList') {
    text = children
      .map((item, i) => `${node.type === 'orderedList' ? `${i + 1}.` : '-'} ${adfToText(item).trim()}`)
      .join('\n');
    return `${text}\n\n`;
  }

  if (node.type === 'tableCell' || node.type === 'tableHeader') {
    return `${children.map(adfToText).join('').trim()} | `;
  }

  text = children.map(adfToText).join('');
  return BLOCK_TYPES.has(node.type) ? `${text}\n\n` : text;
}

function cleanText(text: string): string {
  return text
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function emptyDoc(): AdfDoc {
  return { type: 'doc', version: 1, content: [] };
}

/** Splits a line into ADF text nodes, giving http(s) URLs a link mark so Jira renders them clickable. */
function textWithLinks(line: string): AdfNode[] {
  return line
    .split(/(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/)
    .filter(Boolean)
    .map((part) =>
      /^https?:\/\//.test(part)
        ? { type: 'text', text: part, marks: [{ type: 'link', attrs: { href: part } }] }
        : { type: 'text', text: part },
    );
}

function paragraphsFromText(text: string): AdfNode[] {
  return text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => ({
      type: 'paragraph',
      content: block.split('\n').flatMap((line, i): AdfNode[] => {
        const nodes: AdfNode[] = [];
        if (i > 0) nodes.push({ type: 'hardBreak' });
        if (line) nodes.push(...textWithLinks(line));
        return nodes;
      }),
    }));
}

// ---------- Public API ----------

export interface JiraIssue {
  id: string;
  key: string;
  fields: {
    summary: string;
    description: AdfDoc | null;
    labels: string[];
    status: { name: string; id: string; [k: string]: unknown };
  };
}

/**
 * Returns all issues in `projectKey` whose status is "To Do".
 * Uses the /search/jql endpoint (the legacy /search endpoint is deprecated) and follows pagination.
 */
export async function getTodoTasks(projectKey: string): Promise<JiraIssue[]> {
  // statusCategory "new" is the "To Do" category regardless of the site's language
  // (e.g. a status named "Por hacer" on a Spanish site).
  const jql = `project = "${projectKey}" AND statusCategory = new ORDER BY created ASC`;
  const issues: JiraIssue[] = [];
  let nextPageToken: string | undefined;

  try {
    do {
      const { data } = await client.post<{ issues: JiraIssue[]; nextPageToken?: string; isLast?: boolean }>(
        '/search/jql',
        {
          jql,
          fields: ['summary', 'description', 'labels', 'status'],
          maxResults: 100,
          ...(nextPageToken ? { nextPageToken } : {}),
        },
      );
      issues.push(...(data.issues ?? []));
      nextPageToken = data.isLast ? undefined : data.nextPageToken;
    } while (nextPageToken);

    console.log(`[jira] Found ${issues.length} "To Do" issue(s) in ${projectKey}`);
    return issues;
  } catch (error) {
    console.error(`[jira] getTodoTasks(${projectKey}) failed: ${describeError(error)}`);
    return [];
  }
}

async function fetchDescription(issueKey: string): Promise<AdfDoc | null> {
  const { data } = await client.get<{ fields: { description: AdfDoc | null } }>(
    `/issue/${encodeURIComponent(issueKey)}`,
    { params: { fields: 'description' } },
  );
  return data.fields.description;
}

/**
 * Returns the issue's description as clean plain text (empty string if none or on error).
 */
export async function getTaskDescription(issueKey: string): Promise<string> {
  try {
    const description = await fetchDescription(issueKey);
    return cleanText(adfToText(description));
  } catch (error) {
    console.error(`[jira] getTaskDescription(${issueKey}) failed: ${describeError(error)}`);
    return '';
  }
}

/**
 * Moves the issue using the transition whose name (or target status name) matches `transitionName`,
 * case-insensitive. Returns true on success.
 */
export async function moveTask(issueKey: string, transitionName: string): Promise<boolean> {
  try {
    const { data } = await client.get<{ transitions: { id: string; name: string; to: { name: string } }[] }>(
      `/issue/${encodeURIComponent(issueKey)}/transitions`,
    );

    const wanted = transitionName.trim().toLowerCase();
    const transition =
      data.transitions.find((t) => t.name.toLowerCase() === wanted) ??
      data.transitions.find((t) => t.to?.name.toLowerCase() === wanted);

    if (!transition) {
      const available = data.transitions.map((t) => `"${t.name}"`).join(', ') || 'none';
      console.error(`[jira] No transition "${transitionName}" for ${issueKey}. Available: ${available}`);
      return false;
    }

    await client.post(`/issue/${encodeURIComponent(issueKey)}/transitions`, {
      transition: { id: transition.id },
    });

    console.log(
      `[jira] ${issueKey}: applied transition "${transition.name}" (id ${transition.id}) -> status "${transition.to?.name}"`,
    );
    return true;
  } catch (error) {
    console.error(`[jira] moveTask(${issueKey}, ${transitionName}) failed: ${describeError(error)}`);
    return false;
  }
}

/**
 * Appends `appendText` as new paragraph(s) at the end of the issue's description, keeping existing content.
 * Blank lines in `appendText` start new paragraphs; single newlines become line breaks; http(s) URLs become links.
 * Returns true on success.
 */
export async function updateDescription(issueKey: string, appendText: string): Promise<boolean> {
  const newNodes = paragraphsFromText(appendText);
  if (newNodes.length === 0) {
    console.warn(`[jira] updateDescription(${issueKey}): nothing to append`);
    return false;
  }

  try {
    const current = (await fetchDescription(issueKey)) ?? emptyDoc();
    const updated: AdfDoc = {
      type: 'doc',
      version: 1,
      content: [...(current.content ?? []), ...newNodes],
    };

    await client.put(`/issue/${encodeURIComponent(issueKey)}`, {
      fields: { description: updated },
    });

    console.log(`[jira] ${issueKey}: appended ${newNodes.length} paragraph(s) to description`);
    return true;
  } catch (error) {
    console.error(`[jira] updateDescription(${issueKey}) failed: ${describeError(error)}`);
    return false;
  }
}
