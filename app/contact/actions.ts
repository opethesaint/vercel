'use server'

export type EnquiryState = {
  status: 'idle' | 'success' | 'error'
  message: string
  errors: {}
}

export async function submitEnquiry(): Promise<EnquiryState> {
  return {
    status: 'success',
    message: process.env.RESEND_API_KEY
      ? 'API Key Found'
      : 'API Key Missing',
    errors: {},
  }
}