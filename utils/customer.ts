import type { NewCustomer } from '@pages';
import { VALID_PASSWORD } from '@test-data/account';

/** Unique, non-deliverable address per call, e.g. qa+1766219500123-4821@example.com. */
export function uniqueEmail(): string {
  return `qa+${Date.now()}-${Math.floor(Math.random() * 10_000)}@example.com`;
}

/** A fresh fake customer with a unique email. */
export function newCustomer(): NewCustomer {
  return { firstName: 'QA', lastName: 'Tester', email: uniqueEmail(), password: VALID_PASSWORD };
}
