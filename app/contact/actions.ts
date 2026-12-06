
'use server'

import { Resend } from 'resend'
import { headers } from 'next/headers'
import { getRateLimit } from '@/lib/rate-limit'

export type EnquiryState = {
  status: 'idle' | 'success' | 'error'
  message: string
  errors: Partial<
    Record<'fullName' | 'email' | 'enquiryType' | 'message', string>
  >
}

const ENQUIRY_TYPES = [
  'General Enquiry',
  'Business Partnership',
  'Mobility',
  'Logistics',
  'Technology',
  'Media',
  'Other',
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function submitEnquiry(
  _prev: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {

  console.log('FLEETNOVA ENQUIRY ACTION STARTED')

  // 1. Honeypot spam protection
  const faxNumber = String(formData.get('faxNumber') ?? '').trim()

  console.log('HONEYPOT CHECK:', faxNumber ? 'FILLED' : 'EMPTY')

  if (faxNumber) {
    return {
      status: 'success',
      message: 'Thank you! Your enquiry has been received successfully.',
      errors: {},
    }
  }

  // 2. Identify visitor IP address
  const requestHeaders = await headers()

  const forwardedFor =
    requestHeaders.get('x-vercel-forwarded-for') ||
    requestHeaders.get('x-forwarded-for')

  const ip =
    forwardedFor?.split(',')[0]?.trim() ||
    requestHeaders.get('x-real-ip') ||
    'unknown'

  // 3. Apply Redis rate limiting
  // Original rate-limit implementation preserved.
  try {
    const { success, remaining } = await getRateLimit().limit(ip)

    console.log('FleetNova rate limit:', {
      remaining,
      allowed: success,
    })

    if (!success) {
      return {
        status: 'error',
        message: 'Too many enquiries. Please wait a minute before trying again.',
        errors: {},
      }
    }
  } catch (error) {
    console.error('FleetNova rate limiter failed:', error)

    return {
      status: 'error',
      message: 'Our security service is temporarily unavailable. Please try again later.',
      errors: {},
    }
  }

  // 4. Collect form data
  const fullName = String(formData.get('fullName') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const company = String(formData.get('company') ?? '').trim()
  const enquiryType = String(formData.get('enquiryType') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()

  // 5. Validate required fields
  const errors: EnquiryState['errors'] = {}

  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = 'Please enter a valid full name (2–100 characters).'
  }

  if (email.length > 254 || !EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!ENQUIRY_TYPES.includes(enquiryType)) {
    errors.enquiryType = 'Please select an enquiry type.'
  }

  if (message.length < 10 || message.length > 5000) {
    errors.message = 'Your message must contain 10–5000 characters.'
  }

  if (phone.length > 40 || company.length > 150) {
    return {
      status: 'error',
      message: 'Please check your phone number or company name.',
      errors: {},
    }
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: 'error',
      message: 'Please correct the highlighted fields and try again.',
      errors,
    }
  }

  // 6. Read Resend API key
  const apiKey = process.env.FLEETNOVA_PRODUCTION?.trim()

  if (!apiKey) {
    console.error(
      'FLEETNOVA_PRODUCTION is missing from the server environment.'
    )

    return {
      status: 'error',
      message: 'Email service is temporarily unavailable. Please try again later.',
      errors: {},
    }
  }

  // 7. Send enquiry through Resend
  try {
    const resend = new Resend(apiKey)

    const { data, error } = await resend.emails.send({
      from: 'FleetNova <noreply@fleetnovatech.com>',
      to: ['info@fleetnovatech.com'],
      replyTo: email,
      subject: `New Website Enquiry: ${enquiryType}`,

      text: `
FLEETNOVA WEBSITE ENQUIRY
=========================

Full Name: ${fullName}

Company: ${company || 'Not provided'}

Email Address: ${email}

Phone Number: ${phone || 'Not provided'}

Enquiry Type: ${enquiryType}

Message:
${message}

=========================
Sent from the FleetNova website.
      `.trim(),
    })

    // 8. Handle Resend errors
    if (error) {
      console.error('Resend API Error:', {
        name: error.name,
        message: error.message,
      })

      return {
        status: 'error',
        message: 'We could not send your enquiry. Please try again.',
        errors: {},
      }
    }

    // 9. Confirm successful submission
    console.log('FleetNova enquiry accepted by Resend:', {
      emailId: data?.id,
    })

    return {
      status: 'success',
      message: 'Thank you! Your enquiry has been received successfully.',
      errors: {},
    }

  } catch (err) {
    console.error('FleetNova email sending exception:', err)

    return {
      status: 'error',
      message: 'Something went wrong while sending your enquiry. Please try again.',
      errors: {},
    }
  }
}
