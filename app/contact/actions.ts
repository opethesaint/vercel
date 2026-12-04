'use server'

import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)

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
  const fullName = String(formData.get('fullName') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const enquiryType = String(formData.get('enquiryType') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()

  try {
    const response = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: ['info@fleetnovatech.com'],
      subject: 'Resend Test',
      text: 'This is a test email from FleetNova.',
    })

    return {
      status: 'success',
      message: JSON.stringify(response),
      errors: {},
    }
  } catch (error) {
    return {
      status: 'error',
      message: String(error),
      errors: {},
    }
  }
}