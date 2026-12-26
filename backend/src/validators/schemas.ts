import { z } from "zod";

export const signupSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Username can only contain letters, numbers, dots, underscores, and hyphens"
    ),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password must be at most 72 characters"),
});

export const signinSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const contentTypeSchema = z.enum([
  "youtube",
  "twitter",
  "article",
  "document",
  "note",
]);

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Please provide a valid http:// or https:// URL" }
  );

const tagsSchema = z
  .array(z.string().trim().min(1).max(30))
  .max(10, "You can add up to 10 tags")
  .optional()
  .default([])
  .transform((tags) =>
    Array.from(
      new Set(
        tags
          .map((t) => t.toLowerCase().replace(/^#/, "").trim())
          .filter(Boolean)
      )
    )
  );

export const createContentSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(200, "Title must be at most 200 characters"),
    link: optionalUrlSchema,
    notes: z
      .string()
      .trim()
      .max(5000, "Notes must be at most 5000 characters")
      .optional()
      .default(""),
    type: contentTypeSchema.default("article"),
    tags: tagsSchema,
    pinned: z.boolean().optional().default(false),
  })
  .refine(
    (data) => {
      if (data.type === "note") {
        return data.notes.length > 0 || data.title.length > 0;
      }
      return data.link.length > 0;
    },
    {
      message: "A valid link is required for non-note content",
      path: ["link"],
    }
  );

export const updateContentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title cannot be empty")
    .max(200, "Title must be at most 200 characters")
    .optional(),
  link: optionalUrlSchema.optional(),
  notes: z.string().trim().max(5000).optional(),
  type: contentTypeSchema.optional(),
  tags: tagsSchema.optional(),
  pinned: z.boolean().optional(),
});

export const shareBrainSchema = z.object({
  share: z.boolean(),
});
