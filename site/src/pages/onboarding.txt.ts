import type { APIRoute } from 'astro';
import { ONBOARDING_PROMPT } from '../data/onboarding';

// Texto plano del prompt de arranque (fuente única: data/onboarding.ts).
export const GET: APIRoute = () =>
  new Response(`${ONBOARDING_PROMPT}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
