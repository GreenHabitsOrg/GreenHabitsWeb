import { contactFormSchema } from '@/lib/validators/contact';

describe('contactFormSchema', () => {
  const validData = {
    name: 'John Doe',
    email: 'john@example.com',
    subject: 'support' as const,
    message: 'This is a valid test message that is long enough.',
  };

  it('accepts valid input', () => {
    const result = contactFormSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('trims whitespace from fields', () => {
    const result = contactFormSchema.safeParse({
      ...validData,
      name: '  John Doe  ',
      email: '  john@example.com  ',
      message: '  This is a valid test message with whitespace.  ',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('John Doe');
      expect(result.data.email).toBe('john@example.com');
      expect(result.data.message).toBe('This is a valid test message with whitespace.');
    }
  });

  describe('name validation', () => {
    it('rejects name shorter than 2 characters', () => {
      const result = contactFormSchema.safeParse({ ...validData, name: 'A' });
      expect(result.success).toBe(false);
    });

    it('rejects name longer than 100 characters', () => {
      const result = contactFormSchema.safeParse({ ...validData, name: 'A'.repeat(101) });
      expect(result.success).toBe(false);
    });

    it('rejects name with script tags', () => {
      const result = contactFormSchema.safeParse({
        ...validData,
        name: '<script>alert("xss")</script>',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('email validation', () => {
    it('rejects invalid email format', () => {
      const result = contactFormSchema.safeParse({ ...validData, email: 'not-an-email' });
      expect(result.success).toBe(false);
    });

    it('accepts valid email formats', () => {
      const result = contactFormSchema.safeParse({ ...validData, email: 'user+tag@domain.co.uk' });
      expect(result.success).toBe(true);
    });
  });

  describe('subject validation', () => {
    it('accepts all valid enum values', () => {
      const subjects = ['support', 'partnership', 'press', 'other'] as const;
      for (const subject of subjects) {
        const result = contactFormSchema.safeParse({ ...validData, subject });
        expect(result.success).toBe(true);
      }
    });

    it('rejects invalid subject values', () => {
      const result = contactFormSchema.safeParse({ ...validData, subject: 'invalid' });
      expect(result.success).toBe(false);
    });
  });

  describe('message validation', () => {
    it('rejects message shorter than 10 characters', () => {
      const result = contactFormSchema.safeParse({ ...validData, message: 'Short' });
      expect(result.success).toBe(false);
    });

    it('rejects message longer than 1000 characters', () => {
      const result = contactFormSchema.safeParse({ ...validData, message: 'A'.repeat(1001) });
      expect(result.success).toBe(false);
    });

    it('rejects message with script tags', () => {
      const result = contactFormSchema.safeParse({
        ...validData,
        message: 'Hello <script>alert("xss")</script> world testing this',
      });
      expect(result.success).toBe(false);
    });
  });
});
