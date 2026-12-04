
'use server'

import { Resend } from 'resend'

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

  // 1. Collect form data
  const fullName = String(formData.get('fullName') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const enquiryType = String(formData.get('enquiryType') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()

  // 2. Validate form fields
  const errors: EnquiryState['errors'] = {}

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name.'
  }

  if (!EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!ENQUIRY_TYPES.includes(enquiryType)) {
    errors.enquiryType = 'Please select an enquiry type.'
  }

  if (message.length < 10) {
    errors.message = 'Please provide a little more detail (10+ characters).'
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: 'error',
      message: 'Please correct the highlighted fields and try again.',
      errors,
    }
  }

  // 3. Read Resend API key from Vercel
  const apiKey = process.env.FLEETNOVA_PRODUCTION?.trim()

  // 4. Diagnose environment configuration
  console.log('FleetNova email configuration:', {
    apiKeyConfigured: Boolean(apiKey),
    environment: process.env.NODE_ENV,
  })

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

  // 5. Send email using Resend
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

Email Address: ${email}

Enquiry Type: ${enquiryType}

Message:
${message}

=========================
Sent from the FleetNova website.
      `,
    })

    // 6. Handle Resend API errors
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

    // 7. Confirm successful submission
    console.log('FleetNova email successfully accepted by Resend:', {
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
