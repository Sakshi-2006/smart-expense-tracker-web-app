import { boolean, date, numeric, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

export type TransactionKind = 'EXPENSE' | 'INCOME'
export type TransactionSource = 'manual' | 'csv' | 'recurring'
export type Period = 'weekly' | 'monthly'

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  currency: text('currency').notNull().default('INR'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

// App tables scope rows by a plain userId column; queries must always filter on it.
export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  name: text('name').notNull(),
  type: text('type').$type<TransactionKind>().notNull(),
  icon: text('icon'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const transactions = pgTable('transactions', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2, mode: 'number' }).notNull(),
  currency: text('currency').notNull(),
  amountBase: numeric('amountBase', { precision: 14, scale: 2, mode: 'number' }).notNull(),
  kind: text('kind').$type<TransactionKind>().notNull(),
  description: text('description'),
  categoryId: text('categoryId'),
  occurredOn: date('occurredOn', { mode: 'string' }).notNull(),
  source: text('source').$type<TransactionSource>().notNull(),
  recurringId: text('recurringId'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const budgets = pgTable('budgets', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  categoryId: text('categoryId'),
  period: text('period').$type<Period>().notNull(),
  amount: numeric('amount', { precision: 14, scale: 2, mode: 'number' }).notNull(),
  currency: text('currency').notNull(),
  startOn: date('startOn', { mode: 'string' }).notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const recurringRules = pgTable('recurring_rules', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  description: text('description').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2, mode: 'number' }).notNull(),
  currency: text('currency').notNull(),
  kind: text('kind').$type<TransactionKind>().notNull(),
  categoryId: text('categoryId'),
  frequency: text('frequency').$type<Period>().notNull(),
  nextRunOn: date('nextRunOn', { mode: 'string' }).notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})
