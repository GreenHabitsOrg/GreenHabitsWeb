/**
 * Tests for the contact API route handler.
 * We test the validation logic without using NextRequest directly (which requires
 * the full Next.js environment), by importing the schema and testing validation.
 */
import { contactFormSchema } from '@/lib/validators/contact';

// Since NextRequest is not available in jest-environment-jsdom,
// we test the contact API logic via the validator it uses.
// Integration tests for the full route should use a test framework like Playwright.

describe('Contact API - validation logic', () => {
  const validBody = {
    name: 'John Doe',
    email: 'john@example.com',
    subject: 'support' as const,
    message: 'This is a valid message that is long enough for validation.',
  };

  it('accepts valid contact submission data', () => {
    const result = contactFormSchema.safeParse(validBody);
    expect(result.success).toBe(true);
  });

  it('rejects missing required fields', () => {
    const result = contactFormSchema.safeParse({ name: 'J' });
    expect(result.success).toBe(false);
  });

  it('rejects invalid email', () => {
    const result = contactFormSchema.safeParse({ ...validBody, email: 'not-an-email' });
    expect(result.success).toBe(false);
  });

  it('rejects message too short', () => {
    const result = contactFormSchema.safeParse({ ...validBody, message: 'Short' });
    expect(result.success).toBe(false);
  });

  it('rejects invalid subject', () => {
    const result = contactFormSchema.safeParse({ ...validBody, subject: 'invalid-subject' });
    expect(result.success).toBe(false);
  });

  it('rejects XSS payload in name field', () => {
    const result = contactFormSchema.safeParse({
      ...validBody,
      name: '<script>alert("xss")</script>',
    });
    expect(result.success).toBe(false);
  });

  it('rejects XSS payload in message field', () => {
    const result = contactFormSchema.safeParse({
      ...validBody,
      message: 'Hello <script> world testing this is a long enough message',
    });
    expect(result.success).toBe(false);
  });
});
