import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { defaultViewport, EDITORIAL_EASE } from '@/lib/motion'
import { useContactForm } from '../hooks/useContactForm'
import {
  contactFormSchema,
  type ContactFormValues,
} from '../schemas/contact.schema'

export function ContactFormSection() {
  const { mutate, isPending, isSuccess, data, reset } = useContactForm()

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      subject: '',
      message: '',
    },
  })

  const onSubmit = (values: ContactFormValues) => {
    mutate(values, {
      onSuccess: (result) => {
        toast.success(
          result.status === 'preview_sent'
            ? 'Message validated in preview mode! Connect Supabase to store inquiries.'
            : 'Thank you! Your message has been sent to our team.',
        )
        resetForm()
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : 'Unable to send message.',
        )
      },
    })
  }

  return (
    <section className="py-12 md:py-18">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={defaultViewport}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
          className="text-center"
        >
          <span className="inline-block border-b-2 border-primary pb-0.5 text-xs font-semibold tracking-wider text-primary uppercase">
            Contact us
          </span>
          <h2 className="mt-4 font-heading text-3xl leading-[1.1] font-semibold tracking-[-0.02em] text-foreground sm:text-4xl lg:text-[2.75rem]">
            We&apos;ve been waiting for you.
          </h2>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={defaultViewport}
          transition={{ duration: 0.5, delay: 0.08, ease: EDITORIAL_EASE }}
          onSubmit={handleSubmit(onSubmit)}
          className="mt-10 space-y-4"
          noValidate
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Input
                placeholder="First Name"
                aria-label="First Name"
                aria-invalid={Boolean(errors.firstName)}
                className="h-11 rounded-lg border-transparent bg-surface-tinted px-4 text-sm focus-visible:border-primary focus-visible:bg-card"
                {...register('firstName', {
                  onChange: () => isSuccess && reset(),
                })}
              />
              {errors.firstName ? (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {errors.firstName.message}
                </p>
              ) : null}
            </div>

            <div>
              <Input
                placeholder="Last Name"
                aria-label="Last Name"
                aria-invalid={Boolean(errors.lastName)}
                className="h-11 rounded-lg border-transparent bg-surface-tinted px-4 text-sm focus-visible:border-primary focus-visible:bg-card"
                {...register('lastName')}
              />
              {errors.lastName ? (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {errors.lastName.message}
                </p>
              ) : null}
            </div>

            <div>
              <Input
                type="email"
                placeholder="Email"
                aria-label="Email"
                aria-invalid={Boolean(errors.email)}
                className="h-11 rounded-lg border-transparent bg-surface-tinted px-4 text-sm focus-visible:border-primary focus-visible:bg-card"
                {...register('email')}
              />
              {errors.email ? (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <Input
                placeholder="Subject"
                aria-label="Subject"
                aria-invalid={Boolean(errors.subject)}
                className="h-11 rounded-lg border-transparent bg-surface-tinted px-4 text-sm focus-visible:border-primary focus-visible:bg-card"
                {...register('subject')}
              />
              {errors.subject ? (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {errors.subject.message}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <Textarea
              rows={5}
              placeholder="Your Message"
              aria-label="Your Message"
              aria-invalid={Boolean(errors.message)}
              className="min-h-36 rounded-lg border-transparent bg-surface-tinted p-4 text-sm focus-visible:border-primary focus-visible:bg-card"
              {...register('message')}
            />
            {errors.message ? (
              <p className="mt-1.5 text-xs font-medium text-destructive">
                {errors.message.message}
              </p>
            ) : null}
          </div>

          {isSuccess && data ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-xs font-medium text-accent-foreground sm:text-sm">
              <CheckCircle2 className="size-4 shrink-0 text-primary" />
              <span>
                {data.status === 'preview_sent'
                  ? `Message ready for ${data.email} (connect Supabase to persist inquiries).`
                  : `Message sent! We will reply to ${data.email} soon.`}
              </span>
            </div>
          ) : null}

          <div className="flex justify-center pt-3">
            <Button
              type="submit"
              disabled={isPending}
              className="h-11 w-full rounded-lg bg-primary px-8 text-sm font-medium text-primary-foreground transition-all hover:bg-brand-emerald-hover active:scale-97 sm:w-auto sm:min-w-48"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Sending...
                </>
              ) : (
                'Send message'
              )}
            </Button>
          </div>
        </motion.form>
      </div>
    </section>
  )
}
