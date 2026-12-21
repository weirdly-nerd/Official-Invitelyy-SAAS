import { z } from "zod";

/** Admin-managed testimonial; only published ones appear on the site. */
export const testimonialSchema = z.object({
  name: z.string().trim().min(2).max(80),
  detail: z.string().trim().max(120).default(""),
  quote: z.string().trim().min(10).max(600),
  published: z.boolean().default(false),
});
