import { ArrowRight, Check, Clock3, ShieldCheck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { bookingsService } from '../services/bookings'
import { getErrorMessage } from '../services/api'

export function PaymentResult({ success }: { success: boolean }) {
  const [searchParams] = useSearchParams()
  const bookingId = searchParams.get('bookingId')
  const reason = searchParams.get('reason')
  const [checking, setChecking] = useState(success)
  const [confirmed, setConfirmed] = useState(false)
  const [verificationError, setVerificationError] = useState('')

  useEffect(() => {
    if (!success || !bookingId) {
      setChecking(false)
      return
    }

    let active = true
    bookingsService.mine().then((bookings) => {
      const booking = bookings.find((item) => item.bookingId === bookingId)
      if (active) setConfirmed(booking?.status === 'confirmed' && booking.transaction?.status === 'successful')
    }).catch((error: unknown) => {
      if (active) {
        setConfirmed(false)
        setVerificationError(getErrorMessage(error, 'Booking status could not be loaded.'))
      }
    }).finally(() => {
      if (active) setChecking(false)
    })

    return () => { active = false }
  }, [bookingId, success])

  const verifiedSuccess = success && confirmed
  const verificationPending = success && !checking && !verifiedSuccess || reason === 'verification'

  return (
    <section className="page-container payment-result-page">
      <div className={`result-card${verifiedSuccess ? ' result-success' : ' result-pending'}`}>
        <div className="result-symbol">{verifiedSuccess ? <Check size={30} /> : checking || verificationPending ? <Clock3 size={30} /> : <X size={30} />}</div>
        <div className="eyebrow">{verifiedSuccess ? 'ALL SET' : checking ? 'CONFIRMING YOUR BOOKING' : verificationPending ? 'PAYMENT STATUS PENDING' : 'CHECKOUT NOT COMPLETED'}</div>
        <h1>{verifiedSuccess ? 'You’re on the list.' : checking ? 'One moment, please.' : verificationPending ? 'We’re still checking.' : 'Your booking is still pending.'}</h1>
        <p>{verifiedSuccess
          ? 'Your payment has been verified and your booking is confirmed. Go make a memory.'
          : checking
            ? 'We’re checking the booking status directly with the server.'
          : verificationPending
            ? `The payment response reached us, but the server could not confirm it yet. ${verificationError} Please check your bookings before trying again.`
            : 'No payment confirmation was recorded. Your booking is pending, and its seats remain reserved until the organizer can help.'}</p>
        {bookingId && <div className="result-reference"><span>Booking reference</span><strong>{bookingId}</strong></div>}
        <div className="result-actions">
          <Link className="button button-dark" to="/bookings">{verifiedSuccess ? 'View my bookings' : 'Check booking status'} <ArrowRight size={17} /></Link>
          {!verifiedSuccess && <Link className="result-secondary" to="/events">Browse other events</Link>}
        </div>
        <div className="result-security"><ShieldCheck size={15} />{verifiedSuccess ? 'Payment verified securely by FestFlow.' : 'Only the backend can confirm a payment.'}</div>
      </div>
    </section>
  )
}
