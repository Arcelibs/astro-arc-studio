import profile from '../site.config.mjs';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/data/blog' }),
  schema: z.object({
    title: z.string(),
    author: z.string().default(profile.author),
    description: z.string(),
    pubDatetime: z.coerce.date(),
    modDatetime: z.coerce.date().nullish(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    tags: z.array(z.string().trim().min(1)).default([]),
    category: z.string().default('隨筆'),
    art: z.string().optional(),
  }),
});
export const collections = { blog };
