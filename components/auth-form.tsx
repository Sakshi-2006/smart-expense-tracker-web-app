'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'
import { fieldLabelClass, inputClass } from '@/lib/ui-classes'

type AuthMode = 'sign-in' | 'sign-up'

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const isSignUp = mode === 'sign-up'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '')
    const password = String(form.get('password') ?? '')

    setError(null)
    setIsPending(true)
    const result = isSignUp
      ? await authClient.signUp.email({ name: String(form.get('name') ?? ''), email, password })
      : await authClient.signIn.email({ email, password })
    setIsPending(false)

    if (result.error) {
      setError(
        isSignUp
          ? 'We could not create your account. Check the details and try again.'
          : 'Email or password is incorrect.',
      )
      return
    }
    router.replace('/')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {isSignUp ? (
        <label className={fieldLabelClass}>
          Name
          <input name="name" autoComplete="name" required maxLength={100} className={inputClass} />
        </label>
      ) : null}
      <label className={fieldLabelClass}>
        Email
        <input name="email" type="email" autoComplete="email" required className={inputClass} />
      </label>
      <label className={fieldLabelClass}>
        Password
        <input
          name="password"
          type="password"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          required
          minLength={8}
          className={inputClass}
        />
        {isSignUp ? <span className="text-xs font-normal text-muted-foreground">At least 8 characters.</span> : null}
      </label>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? 'Please wait' : isSignUp ? 'Create account' : 'Sign in'}
      </Button>
    </form>
  )
}
