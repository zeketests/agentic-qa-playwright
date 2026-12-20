/**
 * Jira command-line interface for the QA workflow (wraps src/jira.ts).
 *
 *   npx tsx scripts/jira.ts list                         all items: key, status, priority, summary
 *   npx tsx scripts/jira.ts todo                         items in the "To Do" status category
 *   npx tsx scripts/jira.ts show <KEY>                   description as plain text
 *   npx tsx scripts/jira.ts move <KEY> <status>          e.g. move KAN-5 "In Progress" | move KAN-5 Done
 *   npx tsx scripts/jira.ts append <KEY> <text>          append paragraph(s) to the description (use "-" to read stdin)
 *   npx tsx scripts/jira.ts done-note <KEY> <spec> [extra note]
 *                                                        append "✅ Automation test created" with GitHub branch,
 *                                                        test file and commit links built from the local git repo
 *   npx tsx scripts/jira.ts create <items.json>          create items from a JSON array of NewIssue objects
 *
 * The project key comes from JIRA_PROJECT_KEY in .env. Exit code is non-zero on failure.
 */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import {
  createIssue,
  getTaskDescription,
  getTodoTasks,
  listIssues,
  moveTask,
  updateDescription,
  type NewIssue,
} from '../src/jira';

const project = process.env.JIRA_PROJECT_KEY;
const [command, ...args] = process.argv.slice(2);

function need(value: string | undefined, name: string): string {
  if (!value) fail(`Missing argument: ${name}`);
  return value;
}

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function git(cmd: string): string {
  return execSync(`git ${cmd}`, { encoding: 'utf8' }).trim();
}

/** https://github.com/<owner>/<repo> from the origin remote (https or ssh form). */
function repoUrl(): string {
  const remote = git('remote get-url origin');
  const match = remote.match(/github\.com[:/](.+?)(?:\.git)?$/);
  if (!match) fail(`origin is not a GitHub remote: ${remote}`);
  return `https://github.com/${match[1]}`;
}

async function main(): Promise<boolean> {
  switch (command) {
    case 'list': {
      const issues = await listIssues(need(project, 'JIRA_PROJECT_KEY'));
      for (const i of issues) console.log(`${i.key}\t${i.status}\t${i.priority}\t${i.summary}`);
      return true;
    }
    case 'todo': {
      const issues = await getTodoTasks(need(project, 'JIRA_PROJECT_KEY'));
      for (const i of issues) console.log(`${i.key}\t${i.fields.status.name}\t${i.fields.summary}`);
      return true;
    }
    case 'show': {
      console.log(await getTaskDescription(need(args[0], 'KEY')));
      return true;
    }
    case 'move':
      return moveTask(need(args[0], 'KEY'), need(args[1], 'status'));
    case 'append': {
      const text = need(args[1], 'text') === '-' ? readFileSync(0, 'utf8') : args[1];
      return updateDescription(need(args[0], 'KEY'), text);
    }
    case 'done-note': {
      const key = need(args[0], 'KEY');
      const spec = need(args[1], 'spec path');
      if (git('status --porcelain')) fail('Working tree has uncommitted changes: commit and push first.');
      const branch = git('branch --show-current');
      if (!branch || ['main', 'master'].includes(branch)) fail(`Run from the feature branch, not "${branch || 'detached HEAD'}".`);
      const sha = git('rev-parse HEAD');
      const remoteSha = git(`ls-remote origin refs/heads/${branch}`).split(/\s/)[0];
      if (remoteSha !== sha) fail(`Branch "${branch}" is not pushed (local ${sha.slice(0, 7)}, origin ${remoteSha?.slice(0, 7) || 'missing'}).`);
      const repo = repoUrl();
      const note = [
        `✅ Automation test created: ${spec}`,
        `Branch: ${repo}/tree/${branch}`,
        `Test file: ${repo}/blob/${branch}/${spec}`,
        `Commit: ${repo}/commit/${sha}`,
        ...(args[2] ? ['', args[2]] : []),
      ].join('\n');
      return updateDescription(key, note);
    }
    case 'create': {
      const items = JSON.parse(readFileSync(need(args[0], 'items.json'), 'utf8')) as NewIssue[];
      let ok = true;
      for (const item of items) {
        const key = await createIssue(need(project, 'JIRA_PROJECT_KEY'), item);
        if (key) console.log(`${key}\t${item.priority ?? ''}\t${item.summary}`);
        else ok = false;
      }
      return ok;
    }
    default:
      console.error(readFileSync(__filename, 'utf8').match(/\/\*\*([\s\S]*?)\*\//)?.[1].replace(/^ \* ?/gm, '') ?? '');
      return command === undefined || command === 'help';
  }
}

main().then(
  (ok) => process.exit(ok ? 0 : 1),
  (error: unknown) => fail(error instanceof Error ? error.message : String(error)),
);
