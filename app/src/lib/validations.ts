import { z } from "zod";

export const CreateLinkSchema = z.object({
  destinationUrl: z.url("Must be a valid URL"),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .max(64, "Slug must be at most 64 characters")
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .optional(),
  title: z.string().max(255).optional(),
  expiresAt: z.iso.datetime({ offset: true }).optional().nullable(),
  tags: z.array(z.string().min(1).max(50)).max(10).optional(),
});

export const UpdateLinkSchema = z.object({
  destinationUrl: z.url("Must be a valid URL").optional(),
  slug: z
    .string()
    .min(3)
    .max(64)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .optional(),
  title: z.string().max(255).optional().nullable(),
  expiresAt: z.iso.datetime({ offset: true }).optional().nullable(),
  tags: z.array(z.string().min(1).max(50)).max(10).optional(),
});

export type CreateLinkInput = z.infer<typeof CreateLinkSchema>;
export type UpdateLinkInput = z.infer<typeof UpdateLinkSchema>;
