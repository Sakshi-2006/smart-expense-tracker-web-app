import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { pool } from '@/lib/db'

const isDevelopment = process.env.NODE_ENV === 'development'

function originOf(value: string | undefined): string | undefined {
  if (!value) return undefined
  return new URL(value.startsWith('http') ? value : `https://${value}`).origin
}

const productionOrigins = [originOf(process.env.VERCEL_PROJECT_PRODUCTION_URL), originOf(process.env.VERCEL_URL)]

const developmentOrigins = [
  'http://localhost:3000',
  originOf(process.env.V0_RUNTIME_URL),
  originOf(process.env.V0_DEV_APP_URL),
  originOf(process.env.V0_BUILD_URL),
  originOf(process.env.V0_SANDBOX_URL),
]

const baseURL =
  originOf(process.env.BETTER_AUTH_URL) ??
  originOf(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
  originOf(process.env.VERCEL_URL) ??
  originOf(process.env.V0_RUNTIME_URL)

const trustedOrigins = (isDevelopment ? developmentOrigins : productionOrigins).filter(
  (origin): origin is string => Boolean(origin),
)

export const auth = betterAuth({
  database: pool,
  baseURL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      currency: {
        type: 'string',
        required: false,
        defaultValue: 'INR',
        input: false,
      },
    },
  },
  plugins: [nextCookies()],
  ...(isDevelopment
    ? {
        advanced: {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, login succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
})
