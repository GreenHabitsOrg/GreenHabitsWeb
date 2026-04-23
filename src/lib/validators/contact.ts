import { z } from "zod";

const noScriptTags = (val: string) => !/<script[\s>]/i.test(val);
const noScriptMessage = "Input contains disallowed content";

export const contactFormSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be under 100 characters")
    .refine(noScriptTags, noScriptMessage),
  email: z.string().trim().email("Please enter a valid email address"),
  subject: z.enum(["support", "partnership", "press", "other"], {
    message: "Please select a subject",
  }),
  message: z.string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message must be under 1000 characters")
    .refine(noScriptTags, noScriptMessage),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
