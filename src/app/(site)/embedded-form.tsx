'use client'

import { ArrowUpRightIcon } from '@heroicons/react/20/solid'
import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Turnstile } from './turnstile'

export type FormState = { sent?: boolean; error?: string; field?: number }
type Field = { label: string; type: 'text' | 'textarea' | 'email' | 'select' | 'tel'; required: boolean; width: number; options?: { label: string; value: string }[] }

export function EmbeddedForm({ action, fields, label, confirmation, siteKey, contact }: { action: (state: FormState, data: FormData) => Promise<FormState>; fields: Field[]; label: string; confirmation?: ReactNode; siteKey: string; contact: boolean }) {
  const [token, setToken] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [state, submit, pending] = useActionState(action, {})
  const [values, setValues] = useState<Record<number, string>>({})
  const [consent, setConsent] = useState(false)
  const status = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (state.sent || state.error) status.current?.focus()
    if (state.error) {
      setToken('')
      setAttempt((value) => value + 1)
    }
  }, [state])

  if (state.sent) return <div ref={status} tabIndex={-1} role="status" className="form-embed-success">
    <h2>Message sent.</h2>{confirmation ?? <p>Thanks for reaching out to Jalanin.</p>}
  </div>

  return <form action={submit} className="embedded-form" aria-busy={pending}>
    <div className="embedded-form-fields">
      {fields.map((field, index) => {
        const input = `${id}-${index}`
        const props = {
          id: input, name: `field-${index}`, required: field.required, value: values[index] ?? '',
          'aria-invalid': state.field === index || undefined,
          'aria-describedby': state.field === index ? `${id}-error` : undefined,
          onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
            const value = event.currentTarget.value
            setValues((previous) => ({ ...previous, [index]: value }))
          },
        }
        return <div key={input} className={field.width <= 50 ? undefined : 'embedded-form-wide'}>
          <label htmlFor={input}>{field.label}{!field.required && <span> (optional)</span>}</label>
          {field.type === 'textarea' ? <textarea {...props} rows={5} maxLength={5000} /> :
            field.type === 'select' ? <select {...props}><option value="">Select an option</option>{field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> :
            <input {...props} type={field.type} maxLength={field.type === 'tel' ? 32 : 254} autoComplete={field.type === 'email' || field.type === 'tel' ? field.type : undefined} />}
        </div>
      })}
    </div>
    <div hidden><label>Leave this empty<input name="_website" tabIndex={-1} autoComplete="off" /></label></div>
    {state.error && <div ref={status} id={`${id}-error`} role="alert" tabIndex={-1} className="form-embed-error">{state.error}</div>}
    <Turnstile key={attempt} siteKey={siteKey} onToken={setToken} />
    <input type="hidden" name="cf-turnstile-response" value={token} />
    {contact && <div className="form-privacy">
      <input id={`${id}-privacy`} type="checkbox" name="privacyConsent" value="yes" required checked={consent} onChange={(event) => setConsent(event.target.checked)} />
      <label htmlFor={`${id}-privacy`}>I agree that Jalanin Pte. Ltd. may collect and use my details to reply to my enquiry, as set out in the <a href="/privacy">Privacy Policy</a>.</label>
    </div>}
    <button type="submit" disabled={pending || !token || (contact && !consent)}>{pending ? 'Sending…' : label}<ArrowUpRightIcon width={16} height={16} aria-hidden="true" /></button>
  </form>
}
