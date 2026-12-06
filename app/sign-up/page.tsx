import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getCurrentUser } from '@/lib/session'

export const metadata = { title: 'Create account | Ledger' }

export default async function SignUpPage() {
  if (await getCurrentUser()) redirect('/')

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Create your Ledger account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your base currency starts as INR and can be used for every total.</p>
        <div className="mt-6 rounded-lg border border-border bg-card p-6 shadow-sm">
          <AuthForm mode="sign-up" />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/sign-in" className="font-medium text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
