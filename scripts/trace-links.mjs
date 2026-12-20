#!/usr/bin/env node
/**
 * Prints a Markdown list of trace.playwright.dev links, one per failed test attempt.
 *
 * Usage: node scripts/trace-links.mjs <playwright-json-report> [published-playwright-report-url]
 *   e.g. node scripts/trace-links.mjs test-results.json https://owner.github.io/repo/playwright/
 * Without a URL (report not published, e.g. manual runs), it prints where each trace is inside the
 * playwright-report folder of the downloaded artifact instead.
 *
 * The Playwright HTML reporter copies each attachment to data/<sha1 of file contents><ext>,
 * so hashing the original trace.zip gives its URL in the published report.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

const [jsonPath, reportUrl] = process.argv.slice(2);
if (!jsonPath) {
  console.error('Usage: node scripts/trace-links.mjs <playwright-json-report> [published-playwright-report-url]');
  process.exit(2);
}
if (!existsSync(jsonPath)) {
  console.log('No Playwright JSON report found.');
  process.exit(0);
}

const base = reportUrl ? (reportUrl.endsWith('/') ? reportUrl : `${reportUrl}/`) : null;
const report = JSON.parse(readFileSync(jsonPath, 'utf8'));
const lines = [];

function walk(suite, titles) {
  const path = suite.title ? [...titles, suite.title] : titles;
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      for (const result of test.results ?? []) {
        if (result.status === 'passed' || result.status === 'skipped') continue;
        const trace = (result.attachments ?? []).find((a) => a.name === 'trace' && a.path && existsSync(a.path));
        if (!trace) continue;
        const sha1 = createHash('sha1').update(readFileSync(trace.path)).digest('hex');
        const name = [...path.slice(1), spec.title].join(' › ');
        const attempt = result.retry ? ` (retry ${result.retry})` : '';
        const prefix = `- ❌ **${name}**${attempt} [${test.projectName}]: `;
        if (base) {
          const traceUrl = `${base}data/${sha1}.zip`;
          lines.push(
            prefix +
              `[open in trace viewer](https://trace.playwright.dev/?trace=${encodeURIComponent(traceUrl)}) · ` +
              `[download trace.zip](${traceUrl})`,
          );
        } else {
          lines.push(prefix + `\`playwright-report/data/${sha1}.zip\``);
        }
      }
    }
  }
  for (const child of suite.suites ?? []) walk(child, path);
}

for (const suite of report.suites ?? []) walk(suite, []);

console.log(lines.length ? lines.join('\n') : 'No failed tests: no traces to show. ✅');
