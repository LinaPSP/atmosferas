import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const metricas = z.object({
  tiempo_min: z.number().nullable(),
  iteraciones: z.number().nullable(),
  tokens: z.number().nullable(),
  nasa_tlx: z.number().nullable(),
  sus: z.number().nullable(),
});

export const collections = {
  lab: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/lab' }),
    schema: z.object({
      titulo: z.string(),
      fecha: z.coerce.date().nullable(),
      fase: z.enum(['esquema', 'anteproyecto', 'proyecto']).nullable(),
      herramienta: z.string(),
      modelo: z.string(),
      encargo: z.string(),
      metricas,
      estado: z.enum(['borrador', 'en-curso', 'cerrado']),
    }),
  }),
  evidencia: defineCollection({
    loader: glob({ pattern: '*/evidencia.md', base: './src/data/declarar/skills' }),
  }),
  skills: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/skills' }),
    schema: z.object({
      name: z.string(),
      description: z.string(),
      metadata: z.object({
        tipo: z.enum(['gusto', 'comportamiento', 'proceso']),
        evidencia: z.array(z.string()),
      }),
      hasAssets: z.boolean(),
      assetFiles: z.array(z.string()),
    }),
  }),
};
