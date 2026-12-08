import { ArrowRight, CalendarDays, MapPin, Ticket } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorState } from '../components/Feedback'
import { bookingsService } from '../services/bookings'
import { getErrorMessage } from '../services/api'
import type { BookingItem } from '../types'
import { formatDate, formatPrice } from '../utils/format'

export function MyBookings() {
  const [bookings, setBookings] = useState<BookingItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadBookings = async () => {
    setLoading(true)
    setError('')
    try {
      setBookings(await bookingsService.mine())
    } catch (caught) {
      setError(getErrorMessage(caught, 'Unable to load your bookings.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadBookings() }, [])

  return (
    <section className="page-container bookings-page">
      <div className="eyebrow">YOUR PLANS, ALL IN ONE PLACE</div>
      <div className="section-heading bookings-heading"><div><h1>My bookings<span className="heading-period">.</span></h1><p>Your tickets and the moments they’re attached to.</p></div><Link className="button button-outline" to="/events">Find another event <ArrowRight size={16} /></Link></div>
      {loading ? <div className="booking-list" aria-label="Loading bookings">{[1, 2].map((item) => <div className="booking-skeleton" key={item}><div className="skeleton skeleton-image" /><div className="skeleton-body"><div className="skeleton skeleton-line short" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line medium" /></div></div>)}</div> : error ? <ErrorState message={error} onRetry={() => void loadBookings()} /> : bookings.length === 0 ? (
        <div className="empty-bookings"><span className="empty-ticket"><Ticket size={25} /></span><h2>Your next great plan is out there.</h2><p>Once you book an event, your tickets and booking status will show up here.</p><Link className="button button-dark" to="/events">Explore events <ArrowRight size={16} /></Link></div>
      ) : <div className="booking-list">{bookings.map((booking) => (
        <article className="booking-card" key={booking.bookingId}>
          <div className="booking-event-art">{booking.event?.image ? <img src={booking.event.image} alt="" /> : <CalendarDays size={26} />}</div>
          <div className="booking-main">
            <div className="booking-topline"><span className={`status-pill status-${booking.status}`}>{booking.status}</span><span className="booking-reference">#{booking.bookingId}</span></div>
            <h2>{booking.event?.title ?? 'Event details unavailable'}</h2>
            <div className="booking-meta">{booking.event && <span><MapPin size={14} />{booking.event.venue}</span>}<span><CalendarDays size={14} />{booking.event ? formatDate(booking.event.date) : formatDate(booking.createdAt)}</span></div>
            <div className="booking-meta booking-meta-secondary"><span><Ticket size={14} />{booking.numberOfTickets} {booking.numberOfTickets === 1 ? 'ticket' : 'tickets'}</span><span>Booked {formatDate(booking.createdAt)}</span></div>
          </div>
          <div className="booking-side"><strong>{formatPrice(booking.totalAmount)}</strong><span className={`payment-status payment-${booking.transaction?.status ?? 'pending'}`}>{booking.transaction?.status ?? 'payment pending'}</span></div>
        </article>
      ))}</div>}
      <div className="booking-note"><span>Need a hand?</span> This platform doesn’t currently support cancellations or refunds. Contact the event organizer for help with a pending booking.</div>
    </section>
  )
}
