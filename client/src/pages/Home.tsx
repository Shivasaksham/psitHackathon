import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Check, Sparkles, Ticket, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { EventCard } from '../components/EventCard'
import { EmptyEvents, ErrorState, LoadingEvents } from '../components/Feedback'
import { eventsService } from '../services/events'
import { getErrorMessage } from '../services/api'
import type { EventItem } from '../types'

export function Home() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadEvents = async () => {
    setLoading(true)
    setError('')
    try {
      setEvents(await eventsService.list())
    } catch (caught) {
      setError(getErrorMessage(caught, 'Unable to load events.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadEvents() }, [])

  const upcoming = events.filter((event) => event.status === 'upcoming').slice(0, 3)

  return (
    <>
      <section className="home-hero">
        <div className="hero-inner page-container">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT GREAT STORY STARTS HERE</div>
            <h1>Make room for<br /><span>something unforgettable.</span></h1>
            <p>Find your people, try something new, and be part of the moments you’ll talk about long after they’re over.</p>
            <div className="hero-actions">
              <Link className="button button-dark" to="/events">Find your next event <ArrowRight size={17} /></Link>
              <a className="text-link" href="#upcoming">See what’s on <ArrowDown size={15} /></a>
            </div>
            <div className="hero-social-proof">
              <span className="proof-mark"><Sparkles size={16} aria-hidden="true" /></span>
              <span><strong>Find a plan that feels like you.</strong><br />Your next story starts here.</span>
            </div>
          </div>
          <div className="hero-visual" aria-label="Discover live events and meet new people">
            <div className="hero-visual-main">
              <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
              <div className="hero-sun"><Sparkles size={31} /></div>
              <span className="hero-visual-label">A little more life,<br />a little less routine.</span>
              <div className="hero-ticket">
                <div className="ticket-icon"><Ticket size={20} /></div>
                <div><strong>Your next favorite memory</strong><small>is one tap away</small></div>
                <ArrowUpRight size={18} />
              </div>
            </div>
            <div className="floating-note note-top"><span className="note-icon note-coral"><Users size={16} /></span><span><strong>Find your people</strong><small>Shared interests, real life</small></span></div>
            <div className="floating-note note-bottom"><span className="note-icon note-green"><Check size={16} /></span><span><strong>Plans made easy</strong><small>Book your spot in seconds</small></span></div>
          </div>
          <div className="hero-scroll"><span /> SCROLL TO EXPLORE</div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="page-container trust-inner">
          <span>LESS SCROLLING, MORE DOING</span>
          <div><CalendarDays size={17} /> Something for every kind of curious</div>
          <div><Users size={17} /> Come solo, leave with stories</div>
          <div><Ticket size={17} /> Simple, secure booking</div>
        </div>
      </section>

      <section className="section page-container" id="upcoming">
        <div className="section-heading">
          <div><div className="eyebrow">THE GOOD STUFF</div><h2>Coming up near you<span className="heading-period">.</span></h2><p>Real plans. Great people. Pick the one that feels like you.</p></div>
          <Link className="text-link desktop-link" to="/events">Explore all events <ArrowRight size={16} /></Link>
        </div>
        {loading ? <LoadingEvents /> : error ? <ErrorState message={error} onRetry={() => void loadEvents()} /> : upcoming.length ? <div className="event-grid">{upcoming.map((event) => <EventCard event={event} key={event._id} />)}</div> : <EmptyEvents />}
        <Link className="button button-outline mobile-all-events" to="/events">Explore all events <ArrowRight size={16} /></Link>
      </section>

      <section className="closing-band">
        <div className="page-container closing-inner">
          <div><div className="eyebrow">YOU’RE INVITED</div><h2>Your calendar called.<br />It wants a better story.</h2></div>
          <Link className="button button-dark" to="/events">Let’s make a plan <ArrowRight size={17} /></Link>
        </div>
      </section>
    </>
  )
}
