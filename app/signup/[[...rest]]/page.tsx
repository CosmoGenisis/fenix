import { SignUp } from '@clerk/nextjs'
import { AuthUnavailable } from '@/components/auth-unavailable'
import { isClerkConfigured } from '@/lib/config'

export default function SignUpPage() {
  if (!isClerkConfigured) return <AuthUnavailable action="create an account" />

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <SignUp
        routing="path"
        path="/signup"
        fallbackRedirectUrl="/dashboard"
        signInUrl="/signin"
      />
    </div>
  )
}
