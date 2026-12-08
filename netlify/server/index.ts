import { createHash, randomBytes } from 'node:crypto';
import type { Config } from '@netlify/server';
import { and, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/index.ts';
import { guestHistory, guestMeals, guests } from '../../db/schema.ts';
import { defaultMeals } from '../../services/defaultMeals.ts';

export const config: Config = { path: '/api/guest/*' };

const cookieName = 'we_eating_guest';
const cookieAge = 60 * 60 * 24 * 365;
const mealSchema = z.object({
  name: z.string().trim().min(1).max(200),
  category: z.enum(['Healthy', 'Medium', 'Junk']),
  mealType: z.enum(['Lunch', 'Dinner', 'Both']),
  cookingTime: z.number().int().min(5).max(180),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  priceLevel: z.enum(['Cheap', 'Medium', 'Expensive']),
  proteinType: z.enum(['Chicken', 'Pork', 'Beef', 'Fish', 'Vegetarian', 'Eggs', 'Mixed']),
  cuisine: z.string().max(200),
  notes: z.string().max(4000).optional(),
  isActive: z.boolean()
});
const mealPatchSchema = mealSchema.partial();
const idSchema = z.uuid();
const historySchema = z.object({
  mealId: idSchema,
  mealType: z.enum(['Lunch', 'Dinner'])
});

const json = (value: unknown, status = 200) => Response.json(value, {
  status,
  headers: { 'Cache-Control': 'no-store' }
});
const empty = (cookie?: string) => new Response(null, {
  status: 204,
  headers: { 'Cache-Control': 'no-store', ...(cookie ? { 'Set-Cookie': cookie } : {}) }
});
const hash = (token: string) => createHash('sha256').update(token).digest('hex');

const readToken = (request: Request) => {
  const token = request.headers.get('cookie')?.match(/(?:^|;\s*)we_eating_guest=([a-f0-9]{64})(?:;|$)/)?.[1];
  return token;
};

const ensureSession = async (token: string | undefined, secure: boolean) => {
  if (token) {
    const existing = await db.select({ id: guests.id }).from(guests).where(eq(guests.id, hash(token)));
    if (existing.length) return empty();
  }

  const newToken = randomBytes(32).toString('hex');
  const guestId = hash(newToken);
  await db.transaction(async transaction => {
    await transaction.insert(guests).values({ id: guestId });
    await transaction.insert(guestMeals).values(defaultMeals.map(details => ({ guestId, details })));
  });
  return empty(`${cookieName}=${newToken}; Path=/api/guest; Max-Age=${cookieAge}; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`);
};

const readBody = async (request: Request): Promise<unknown> => {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json' || !request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 32768) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
};

const handleMeals = async (request: Request, guestId: string, id?: string) => {
  if (!id && request.method === 'GET') {
    const meals = await db.select({ id: guestMeals.id, details: guestMeals.details })
      .from(guestMeals).where(eq(guestMeals.guestId, guestId));
    return json(meals.map(({ id, details }) => ({ ...details, id })));
  }
  if (!id && request.method === 'POST') {
    const meal = mealSchema.safeParse(await readBody(request));
    if (!meal.success) return json({ error: 'Invalid meal' }, 400);
    const [row] = await db.insert(guestMeals).values({ guestId, details: meal.data }).returning({ id: guestMeals.id });
    return json({ ...meal.data, id: row.id }, 201);
  }
  if (id) {
    const ownedMeal = and(eq(guestMeals.id, id), eq(guestMeals.guestId, guestId));
    if (request.method === 'PATCH') {
      const updates = mealPatchSchema.safeParse(await readBody(request));
      if (!updates.success) return json({ error: 'Invalid meal' }, 400);
      const changed = await db.update(guestMeals)
        .set({ details: sql`${guestMeals.details} || ${JSON.stringify(updates.data)}::jsonb` })
        .where(ownedMeal).returning({ id: guestMeals.id });
      return changed.length ? empty() : json({ error: 'Meal not found' }, 404);
    }
    if (request.method === 'DELETE') {
      const removed = await db.delete(guestMeals).where(ownedMeal).returning({ id: guestMeals.id });
      return removed.length ? empty() : json({ error: 'Meal not found' }, 404);
    }
  }
  return json({ error: 'Method not allowed' }, 405);
};

const handleHistory = async (request: Request, guestId: string, id?: string) => {
  if (!id && request.method === 'GET') {
    const history = await db.select({ id: guestHistory.id, details: guestHistory.details, dateTime: guestHistory.dateTime })
      .from(guestHistory).where(eq(guestHistory.guestId, guestId)).orderBy(desc(guestHistory.dateTime));
    return json(history.map(({ id, details, dateTime }) => ({ ...details, id, dateTime: new Date(dateTime).toISOString() })));
  }
  if (!id && request.method === 'POST') {
    const entry = historySchema.safeParse(await readBody(request));
    if (!entry.success) return json({ error: 'Invalid history entry' }, 400);
    const [meal] = await db.select({ details: guestMeals.details }).from(guestMeals)
      .where(and(eq(guestMeals.id, entry.data.mealId), eq(guestMeals.guestId, guestId)));
    if (!meal) return json({ error: 'Meal not found' }, 404);
    const details = { ...entry.data, mealName: meal.details.name, cooked: false };
    const [row] = await db.insert(guestHistory).values({ guestId, details })
      .returning({ id: guestHistory.id, dateTime: guestHistory.dateTime });
    return json({ ...details, id: row.id, dateTime: new Date(row.dateTime).toISOString() }, 201);
  }
  if (id && request.method === 'PATCH') {
    const changed = await db.update(guestHistory)
      .set({ details: sql`${guestHistory.details} || '{"cooked":true}'::jsonb` })
      .where(and(eq(guestHistory.id, id), eq(guestHistory.guestId, guestId)))
      .returning({ id: guestHistory.id });
    return changed.length ? empty() : json({ error: 'History entry not found' }, 404);
  }
  return json({ error: 'Method not allowed' }, 405);
};

export default async (request: Request) => {
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (request.method !== 'GET' && ((origin && origin !== url.origin) || request.headers.get('sec-fetch-site') === 'cross-site')) {
    return json({ error: 'Forbidden' }, 403);
  }

  const [, resource, id] = url.pathname.match(/^\/api\/guest\/(session|meals|history)(?:\/([^/]+))?\/?$/) ?? [];
  if (!resource || (id && (resource === 'session' || !idSchema.safeParse(id).success))) {
    return json({ error: 'Not found' }, 404);
  }

  try {
    const token = readToken(request);
    if (resource === 'session') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
      return await ensureSession(token, url.protocol === 'https:');
    }
    if (!token) return json({ error: 'Guest session required' }, 401);
    const guestId = hash(token);
    if (resource === 'meals') return await handleMeals(request, guestId, id);
    return await handleHistory(request, guestId, id);
  } catch {
    console.error('Guest workspace request failed');
    return json({ error: 'Guest workspace unavailable' }, 500);
  }
};
