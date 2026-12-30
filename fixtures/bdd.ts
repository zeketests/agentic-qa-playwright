import { mergeTests } from '@playwright/test';
import { createBdd, test as bddTest } from 'playwright-bdd';
import { test as projectTest } from './index';

/**
 * The project `test` plus playwright-bdd's fixtures. Only the "bdd" project uses it, so plain specs
 * keep importing `test` from '@fixtures'. Generated specs import it from here:
 * this file is part of the `steps` pattern in playwright.config.ts.
 */
export const test = mergeTests(projectTest, bddTest);

export const { Given, When, Then, Before } = createBdd(test);
