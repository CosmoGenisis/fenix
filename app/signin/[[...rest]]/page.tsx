import { SignIn } from '@clerk/nextjs'
import { AuthUnavailable } from '@/components/auth-unavailable'
import { isClerkConfigured } from '@/lib/config'

export default function SignInPage() {
  if (!isClerkConfigured) return <AuthUnavailable action="sign in" />

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <SignIn
        routing="path"
        path="/signin"
        fallbackRedirectUrl="/dashboard"
        signUpUrl="/signup"
      />
    </div>
  )
}
