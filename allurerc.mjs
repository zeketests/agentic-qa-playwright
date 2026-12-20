import { defineConfig } from 'allure';

export default defineConfig({
  name: 'Sauce Demo · QA Report',
  output: './allure-report',
  resultsDir: './allure-results',
  // Run history for trend charts and flaky/retry detection. In CI the previous file is downloaded
  // from the published report (GitHub Pages) before generating, and published again with the new report.
  historyPath: './allure-history/history.jsonl',
  historyLimit: 30,
  plugins: {
    awesome: {
      options: {
        reportName: 'Sauce Demo · QA Report',
        reportLanguage: 'en',
        singleFile: false,
        groupBy: ['epic', 'feature', 'story'],
      },
    },
  },
});
