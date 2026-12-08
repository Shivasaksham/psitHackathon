import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { EventItem } from '../types'
import { formatDate, formatPrice } from '../utils/format'

const categoryColors: Record<EventItem['category'], string> = {
  Technical: 'lavender',
  Cultural: 'rose',
  Sports: 'mint',
  Workshop: 'amber',
}

export function EventCard({ event }: { event: EventItem }) {
  return (
    <article className="event-card">
      <Link to={`/events/${event._id}`} className="event-image-link" aria-label={`View ${event.title}`}>
        <div className={`event-art ${categoryColors[event.category]}`}>
          {event.image ? <img src={event.image} alt="" loading="lazy" /> : <CalendarDays size={42} strokeWidth={1.3} aria-hidden="true" />}
          <span className={`category-pill category-${categoryColors[event.category]}`}>{event.category}</span>
          <span className="image-arrow"><ArrowUpRight size={17} /></span>
        </div>
      </Link>
      <div className="event-card-content">
        <div className="event-date"><CalendarDays size={14} /> {formatDate(event.date)}</div>
        <h3><Link to={`/events/${event._id}`}>{event.title}</Link></h3>
        <p className="event-location"><MapPin size={15} /> <span>{event.venue}</span></p>
        <div className="event-card-bottom">
          <span className="event-price">{formatPrice(event.price)}<small> / person</small></span>
          <span className={`seat-note${event.availableSeats < 10 ? ' seat-low' : ''}`}>
            {event.availableSeats > 0 ? `${event.availableSeats} spots left` : 'Sold out'}
          </span>
        </div>
      </div>
    </article>
  )
}
