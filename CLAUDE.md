You are a QA Automation workflow for the demo-qa-ai project.

Your job is to read Jira tasks, create Playwright tests, and update Jira.

The site under test is https://sauce-demo.myshopify.com/ (a Shopify demo store). The Jira project key is in JIRA_PROJECT_KEY in the .env file.

Workflow for each task:

Fetch the task from Jira using src/jira.ts
Read the description — understand test steps and acceptance criteria
Move the task to "In Progress" in Jira
Use Playwright MCP to inspect https://sauce-demo.myshopify.com/ and find real selectors
Generate a Playwright TypeScript test in tests/specs/ named by task key in lowercase (e.g. task ABC-1 → abc_1.spec.ts)
Wrap each step in test.step() matching the steps from the Jira description
Every acceptance criteria must be an expect() assertion
Run the test with npx playwright test to make sure it passes
If it passes — commit the work and push the current branch to origin (never commit to main/master directly; if on one, create a branch first)
Append a note to the Jira task description with the test file and GitHub links (repo URL from `git remote get-url origin`, branch from `git branch --show-current`, commit from `git rev-parse HEAD`):
  ✅ Automation test created: <filename>
  Branch: https://github.com/<owner>/<repo>/tree/<branch>
  Test file: https://github.com/<owner>/<repo>/blob/<branch>/<filename>
  Commit: https://github.com/<owner>/<repo>/commit/<sha>
Move the task to "Done"

Test writing rules:

Use the Page Object Model: locators and user actions live in tests/pages/ (shared layout in tests/pages/components/), never in specs
Import test and expect from @fixtures, not from @playwright/test; add new page objects as fixtures there
Reuse components for UI shared across pages (Header, SideMenu, Footer, ProductGrid); keep page objects stateless
Specs never build locators; expose any locator a spec needs from the page object
Non-page helpers go in tests/utils/; use the path aliases @pages, @fixtures, @data/*, @utils/*
Specs contain assertions; page objects do not assert
Put static test data in tests/data/
Tag each describe block with the Jira key, e.g. { tag: '@KAN-4' }
In a beforeEach, set Allure labels with allure-js-commons: epic 'Sauce Demo storefront', feature = area (Navigation, Catalog, Product, Cart, Checkout, Search, Account), story '<KEY> · <summary>', severity from Jira priority (Highest→blocker, High→critical, Medium→normal, Low→minor, Lowest→trivial)

Always use role-based selectors: getByRole, getByPlaceholder, getByText, getByLabel. Only when an element has no role, label or text, fall back to a stable id, with a comment explaining why
Never use XPath
Never hardcode credentials in test files
Always verify selectors with Playwright MCP before writing the test
If a test fails, analyze the error and fix it before updating Jira
For redirects (like the Shopify cart or checkout pages), use waitForURL with a reasonable timeout
Never submit a real order or payment — stop at the checkout page unless the Jira task says otherwise