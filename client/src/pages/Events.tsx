import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EventCard } from '../components/EventCard'
import { EmptyEvents, ErrorState, LoadingEvents } from '../components/Feedback'
import { eventsService } from '../services/events'
import { getErrorMessage } from '../services/api'
import type { EventCategory, EventItem } from '../types'

const categories: Array<'All events' | EventCategory> = ['All events', 'Technical', 'Cultural', 'Sports', 'Workshop']

export function Events() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<(typeof categories)[number]>('All events')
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

  const filteredEvents = useMemo(() => events.filter((event) => {
    const matchesCategory = category === 'All events' || event.category === category
    const term = search.trim().toLowerCase()
    const matchesSearch = !term || [event.title, event.description, event.venue, event.category].some((value) => value.toLowerCase().includes(term))
    return matchesCategory && matchesSearch && event.status !== 'cancelled' && event.status !== 'completed'
  }), [category, events, search])

  return (
    <section className="page-container catalog-page">
      <div className="catalog-intro">
        <div className="eyebrow">FIND YOUR NEXT THING</div>
        <h1>Events worth<br className="mobile-break" /> showing up for<span className="heading-period">.</span></h1>
        <p>From hands-on workshops to nights you wish would last longer.</p>
      </div>
      <div className="catalog-toolbar">
        <label className="search-field">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search events</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events, places, or interests" />
          {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}><X size={15} /></button>}
        </label>
        <div className="category-select-wrap"><SlidersHorizontal size={16} aria-hidden="true" /><label className="sr-only" htmlFor="category-filter">Filter by category</label>
          <select id="category-filter" value={category} onChange={(event) => setCategory(event.target.value as (typeof categories)[number])}>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
      </div>
      <div className="catalog-count">{loading ? 'Finding events…' : `${filteredEvents.length} ${filteredEvents.length === 1 ? 'event' : 'events'} to explore`}</div>
      {loading ? <LoadingEvents /> : error ? <ErrorState message={error} onRetry={() => void loadEvents()} /> : filteredEvents.length ? <div className="event-grid">{filteredEvents.map((event) => <EventCard event={event} key={event._id} />)}</div> : <EmptyEvents message="Try a different search or category. New events are added all the time." />}
    </section>
  )
}
