import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { EDITORIAL_EASE } from '@/lib/motion'
import { useForgotPassword, useSignIn } from '../hooks/useAuthMutations'
import {
  forgotPasswordSchema,
  signInSchema,
  type ForgotPasswordValues,
  type SignInValues,
} from '../schemas/auth.schema'
import { AuthIllustration } from './AuthIllustration'

export function SignInForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)
  const navigate = useNavigate()

  const { mutate: signIn, isPending } = useSignIn()
  const { mutate: sendReset, isPending: isResetPending } = useForgotPassword()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  })

  const watchedEmail = useWatch({ control, name: 'email' }) ?? ''
  const watchedPassword = useWatch({ control, name: 'password' }) ?? ''

  const filledCount =
    (watchedEmail.trim().length > 3 ? 1 : 0) +
    (watchedPassword.length >= 6 ? 1 : 0)
  const isReady = filledCount === 2

  const {
    register: registerReset,
    handleSubmit: handleResetSubmit,
    reset: resetForgotForm,
    formState: { errors: resetErrors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = (values: SignInValues) => {
    signIn(values, {
      onSuccess: (result) => {
        toast.success(
          result.user.isPreview
            ? `Signed in as ${result.user.username} (preview mode)`
            : `Welcome back, ${result.user.username}!`,
        )
        navigate(routePaths.home)
      },
      onError: (err) => {
        toast.error(err instanceof Error ? err.message : 'Unable to sign in.')
      },
    })
  }

  const onForgotSubmit = (values: ForgotPasswordValues) => {
    sendReset(values, {
      onSuccess: (result) => {
        toast.success(
          result.isPreview
            ? `Reset preview confirmed for ${result.email}. Connect Supabase to send emails.`
            : `Password reset link sent to ${result.email}.`,
        )
        resetForgotForm()
        setForgotOpen(false)
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : 'Could not send reset link.',
        )
      },
    })
  }

  return (
    <section className="pt-6 pb-14 sm:pt-8 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs text-muted-foreground sm:mb-8 sm:text-sm"
        >
          <Link to={routePaths.home} className="transition-colors hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">Sign In</span>
        </nav>

        <div className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <AuthIllustration
              filledCount={filledCount}
              totalCount={2}
              isReady={isReady}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="order-1 mx-auto w-full max-w-md lg:order-2 lg:col-span-6"
          >
            <div className="text-center">
              <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Sign In
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Please fill your email and password to login
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-7 space-y-4 sm:mt-8"
              noValidate
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.06, ease: EDITORIAL_EASE }}
              >
                <div className="group relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 bottom-2 left-0 w-[3px] origin-center scale-y-0 rounded-full bg-primary transition-transform duration-200 group-focus-within:scale-y-100"
                  />
                  <Input
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    className="h-11 rounded-lg border-transparent bg-surface-tinted px-4 text-sm transition-colors focus-visible:border-primary/40 focus-visible:bg-card"
                    {...register('email')}
                  />
                </div>
                <AnimatePresence>
                  {errors.email ? (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-1.5 text-xs font-medium text-destructive"
                    >
                      {errors.email.message}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.12, ease: EDITORIAL_EASE }}
              >
                <div className="group relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 bottom-2 left-0 w-[3px] origin-center scale-y-0 rounded-full bg-primary transition-transform duration-200 group-focus-within:scale-y-100"
                  />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    aria-label="Password"
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    className="h-11 rounded-lg border-transparent bg-surface-tinted pr-10 pl-4 text-sm transition-colors focus-visible:border-primary/40 focus-visible:bg-card"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                <AnimatePresence>
                  {errors.password ? (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-1.5 text-xs font-medium text-destructive"
                    >
                      {errors.password.message}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.18 }}
                className="flex items-center justify-between pt-1 text-xs sm:text-sm"
              >
                <label className="inline-flex cursor-pointer items-center gap-2 text-muted-foreground">
                  <input
                    type="checkbox"
                    className="size-4 rounded border-border accent-primary"
                    {...register('rememberMe')}
                  />
                  <span>Remember Me</span>
                </label>

                <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
                  <DialogTrigger
                    render={
                      <button
                        type="button"
                        className="cursor-pointer font-medium text-muted-foreground transition-colors hover:text-primary"
                      />
                    }
                  >
                    Forgot Password
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="font-heading text-xl">
                        Reset your password
                      </DialogTitle>
                      <DialogDescription>
                        Enter your account email and we will send password reset
                        instructions.
                      </DialogDescription>
                    </DialogHeader>
                    <form
                      onSubmit={handleResetSubmit(onForgotSubmit)}
                      className="mt-2 space-y-4"
                      noValidate
                    >
                      <div>
                        <Input
                          type="email"
                          placeholder="Enter your email"
                          aria-label="Reset email"
                          aria-invalid={Boolean(resetErrors.email)}
                          className="h-10 rounded-lg bg-surface-tinted px-3.5 text-sm"
                          {...registerReset('email')}
                        />
                        {resetErrors.email ? (
                          <p className="mt-1.5 text-xs font-medium text-destructive">
                            {resetErrors.email.message}
                          </p>
                        ) : null}
                      </div>
                      <Button
                        type="submit"
                        disabled={isResetPending}
                        className="h-10 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-brand-emerald-hover"
                      >
                        {isResetPending ? (
                          <>
                            <Loader2 className="mr-2 size-4 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          'Send Reset Link'
                        )}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </motion.div>

              <p className="text-xs text-muted-foreground sm:text-sm">
                Don&apos;t have an account?{' '}
                <Link
                  to={routePaths.signUp}
                  className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
                >
                  Register
                </Link>
              </p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.22, ease: EDITORIAL_EASE }}
              >
                <Button
                  type="submit"
                  disabled={isPending}
                  className="mt-2 h-11 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-all hover:bg-brand-emerald-hover active:scale-99"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    'Login'
                  )}
                </Button>
              </motion.div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
