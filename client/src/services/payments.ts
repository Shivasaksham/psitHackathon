import { api } from './api'
import type { PaymentProof } from '../types'

let razorpayScript: Promise<void> | undefined

export function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve()
  if (razorpayScript) return razorpayScript

  razorpayScript = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      razorpayScript = undefined
      reject(new Error('Razorpay checkout could not be loaded.'))
    }
    document.body.appendChild(script)
  })

  return razorpayScript
}

export const paymentsService = {
  async verify(proof: PaymentProof) {
    const response = await api.post<{ success: true; message: string }>('/payments/verify', proof)
    return response.data
  },
}
