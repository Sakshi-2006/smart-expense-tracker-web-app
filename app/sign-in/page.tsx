import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getCurrentUser } from '@/lib/session'

export const metadata = { title: 'Sign in | Ledger' }

export default async function SignInPage() {
  if (await getCurrentUser()) redirect('/')

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in to Ledger</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your transactions, budgets, and recurring items stay private to your account.</p>
        <div className="mt-6 rounded-lg border border-border bg-card p-6 shadow-sm">
          <AuthForm mode="sign-in" />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          New here?{' '}
          <Link href="/sign-up" className="font-medium text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  )
}
