import { ArrowLeft, ArrowRight, CalendarDays, Check, MapPin, Minus, Plus, ShieldCheck, Ticket } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ErrorState } from '../components/Feedback'
import { useAuth } from '../context/AuthContext'
import { bookingsService } from '../services/bookings'
import { getErrorMessage } from '../services/api'
import { eventsService } from '../services/events'
import { loadRazorpay, paymentsService } from '../services/payments'
import type { EventItem, RazorpayOptions } from '../types'
import { formatDate, formatPrice } from '../utils/format'

export function EventDetails() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [event, setEvent] = useState<EventItem | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [error, setError] = useState('')
  const bookingLock = useRef(false)

  useEffect(() => {
    let active = true
    setEvent(null)
    setError('')
    setLoading(true)
    eventsService.get(id).then((result) => {
      if (active) setEvent(result)
    }).catch((caught: unknown) => {
      if (active) setError(getErrorMessage(caught, 'Unable to load this event.'))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [id])

  const startBooking = async () => {
    if (!event || bookingLock.current || event.availableSeats < 1) return
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/events/${event._id}` } } })
      return
    }

    bookingLock.current = true
    setBooking(true)
    let bookingId = ''
    try {
      const order = await bookingsService.create(event._id, quantity)
      bookingId = order.bookingId
      await loadRazorpay()

      if (!window.Razorpay || !order.keyId) {
        throw new Error('Secure checkout is not configured. Your booking is pending; please contact the event organizer.')
      }

      const options: RazorpayOptions = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'FestFlow',
        description: `${event.title} · ${quantity} ${quantity === 1 ? 'ticket' : 'tickets'}`,
        order_id: order.orderId,
        prefill: { name: user?.name ?? '', email: user?.email ?? '' },
        theme: { color: '#315b4c' },
        handler: async (proof) => {
          try {
            await paymentsService.verify(proof)
            navigate(`/payment/success?bookingId=${encodeURIComponent(bookingId)}`, { replace: true })
          } catch {
            navigate(`/payment/failure?bookingId=${encodeURIComponent(bookingId)}&reason=verification`, { replace: true })
          } finally {
            bookingLock.current = false
          }
        },
        modal: {
          ondismiss: () => {
            bookingLock.current = false
            navigate(`/payment/failure?bookingId=${encodeURIComponent(bookingId)}&reason=closed`, { replace: true })
          },
        },
      }
      const checkout = new window.Razorpay(options)
      checkout.on('payment.failed', () => {
        setError('Payment was not completed. You can close checkout to view your pending booking.')
      })
      checkout.open()
    } catch (caught) {
      bookingLock.current = false
      if (bookingId) {
        navigate(`/payment/failure?bookingId=${encodeURIComponent(bookingId)}&reason=checkout`, { replace: true })
      } else {
        setError(getErrorMessage(caught, 'We could not start your booking. Please try again.'))
      }
    } finally {
      setBooking(false)
    }
  }

  if (loading) return <section className="page-container detail-loading"><div className="skeleton skeleton-detail" /><div className="skeleton skeleton-line" /></section>
  if (error && !event) return <section className="page-container"><ErrorState message={error} /><Link className="text-link back-link" to="/events"><ArrowLeft size={16} /> Back to events</Link></section>
  if (!event) return null

  const isSoldOut = event.availableSeats === 0 || event.status !== 'upcoming'

  return (
    <section className="page-container detail-page">
      <Link className="back-link" to="/events"><ArrowLeft size={16} /> All events</Link>
      <div className="detail-layout">
        <div className={`detail-art event-art ${event.category.toLowerCase()}`}>
          {event.image ? <img src={event.image} alt={event.title} /> : <div className="detail-art-placeholder"><CalendarDays size={62} strokeWidth={1.2} /><span>{event.category}</span></div>}
          <span className="category-pill">{event.category}</span>
        </div>
        <div className="detail-copy">
          <div className="eyebrow">MAKE A DAY OF IT</div>
          <h1>{event.title}</h1>
          <p className="detail-description">{event.description}</p>
          <div className="detail-facts">
            <div><span className="fact-icon"><CalendarDays size={18} /></span><span><small>WHEN</small><strong>{formatDate(event.date)}</strong></span></div>
            <div><span className="fact-icon"><MapPin size={18} /></span><span><small>WHERE</small><strong>{event.venue}</strong></span></div>
            <div><span className="fact-icon"><Ticket size={18} /></span><span><small>AVAILABILITY</small><strong>{event.availableSeats > 0 ? `${event.availableSeats} spots remaining` : 'Sold out'}</strong></span></div>
          </div>
          <div className="booking-box">
            <div className="booking-price"><span>{formatPrice(event.price)}<small> / ticket</small></span>{event.availableSeats > 0 && <span className="booking-capacity">{event.availableSeats} available</span>}</div>
            {!isSoldOut && (
              <div className="quantity-row">
                <span>Tickets</span>
                <div className="quantity-control">
                  <button type="button" aria-label="Remove one ticket" disabled={quantity <= 1} onClick={() => setQuantity((count) => Math.max(1, count - 1))}><Minus size={15} /></button>
                  <span aria-live="polite">{quantity}</span>
                  <button type="button" aria-label="Add one ticket" disabled={quantity >= event.availableSeats} onClick={() => setQuantity((count) => Math.min(event.availableSeats, count + 1))}><Plus size={15} /></button>
                </div>
              </div>
            )}
            {error && <p className="inline-error" role="alert">{error}</p>}
            <button className="button button-dark book-button" type="button" disabled={isSoldOut || booking} onClick={() => void startBooking()}>
              {booking ? 'Starting secure checkout…' : isSoldOut ? 'No tickets available' : isAuthenticated ? 'Book your spot' : 'Sign in to book'} {!isSoldOut && !booking && <ArrowRight size={17} />}
            </button>
            <div className="secure-note"><ShieldCheck size={15} /> Secure checkout powered by Razorpay</div>
            <div className="booking-total"><span>Total for {quantity} {quantity === 1 ? 'ticket' : 'tickets'}</span><strong>{formatPrice(event.price * quantity)}</strong></div>
            <div className="booking-promise"><Check size={14} /> Your payment is verified securely by the server.</div>
          </div>
        </div>
      </div>
    </section>
  )
}
