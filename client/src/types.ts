export type UserRole = 'student' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}

export type EventCategory = 'Technical' | 'Cultural' | 'Sports' | 'Workshop'
export type EventStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled'

export interface EventItem {
  _id: string
  title: string
  description: string
  category: EventCategory
  date: string
  venue: string
  price: number
  capacity: number
  availableSeats: number
  image: string
  status: EventStatus
  createdAt?: string
}

export interface BookingTransaction {
  transactionId: string
  amount: number
  status: 'pending' | 'successful' | 'failed' | 'refunded'
  paymentGateway: 'razorpay'
  createdAt: string
}

export interface BookingItem {
  bookingId: string
  numberOfTickets: number
  totalAmount: number
  status: 'pending' | 'confirmed' | 'cancelled'
  createdAt: string
  event: EventItem | null
  transaction: BookingTransaction | null
}

export interface ApiErrorResponse {
  success: false
  message: string
}

export interface AuthResponse {
  success: true
  message: string
  token: string
  user: User
}

export interface BookingInitiation {
  success: true
  message: string
  bookingId: string
  orderId: string
  amount: number
  currency: string
  keyId?: string
}

export interface PaymentProof {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

export interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill: { name: string; email: string }
  theme: { color: string }
  handler: (proof: PaymentProof) => void | Promise<void>
  modal: { ondismiss: () => void }
}

export interface RazorpayCheckout {
  open: () => void
  on: (event: 'payment.failed', callback: (response: { error?: { description?: string } }) => void) => void
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayCheckout
  }
}
