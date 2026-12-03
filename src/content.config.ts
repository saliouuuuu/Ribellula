import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const appunti = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/appunti' }),
  schema: z.object({
    titolo: z.string(),
    data: z.coerce.date(),
    descrizione: z.string(),
    immagine: z.string().optional(),
    bozza: z.boolean().default(false),
  }),
});

export const collections = { appunti };
