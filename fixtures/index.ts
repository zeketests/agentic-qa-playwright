import { expect, mergeTests } from '@playwright/test';
import { apiTest } from './api';
import { uiTest } from './ui';

/**
 * Project-wide `test`: page objects (UI) and API clients merged into one test object.
 * Fixtures are lazy, so UI specs never create API clients and API specs never start a browser.
 * Specs import { test, expect } from '@fixtures' instead of '@playwright/test'.
 */
export const test = mergeTests(uiTest, apiTest);

export { expect };
export type { ApiFixtures } from './api';
export type { UiFixtures } from './ui';
