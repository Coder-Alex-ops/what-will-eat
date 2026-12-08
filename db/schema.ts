import { index, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import type { HistoryEntry, Meal } from '../types';

export const guests = pgTable('guests', {
  id: text().primaryKey()
});

export const guestMeals = pgTable('guest_meals', {
  id: uuid().primaryKey().defaultRandom(),
  guestId: text('guest_id').notNull().references(() => guests.id, { onDelete: 'cascade' }),
  details: jsonb().$type<Omit<Meal, 'id'>>().notNull()
}, table => [index('guest_meals_guest_id_idx').on(table.guestId)]);

export const guestHistory = pgTable('guest_history', {
  id: uuid().primaryKey().defaultRandom(),
  guestId: text('guest_id').notNull().references(() => guests.id, { onDelete: 'cascade' }),
  dateTime: timestamp('date_time', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  details: jsonb().$type<Omit<HistoryEntry, 'id' | 'dateTime'>>().notNull()
}, table => [index('guest_history_guest_date_idx').on(table.guestId, table.dateTime)]);
