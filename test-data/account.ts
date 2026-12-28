/** Test data for customer account pages. Fake data only: reports are public. */

export const REGISTER_FIELD_LABELS = ['First Name', 'Last Name', 'Email Address', 'Password'] as const;

/** Shopify minimum password length is 5 characters. */
export const VALID_PASSWORD = 'Qa-Test-123';

export const INVALID_EMAIL = 'user@';

/** Credentials that match no account. */
export const UNKNOWN_CUSTOMER = { email: 'wrong@example.com', password: 'wrongpass' } as const;
