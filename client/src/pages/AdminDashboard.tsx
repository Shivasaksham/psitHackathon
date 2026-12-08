import { ArrowRight, CalendarDays, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ErrorState } from '../components/Feedback'
import { useToast } from '../context/ToastContext'
import { getErrorMessage } from '../services/api'
import { eventsService, type EventInput } from '../services/events'
import type { EventCategory, EventItem, EventStatus } from '../types'
import { formatDate, formatPrice } from '../utils/format'

const categories: EventCategory[] = ['Technical', 'Cultural', 'Sports', 'Workshop']
const blankForm = { title: '', description: '', category: 'Technical' as EventCategory, date: '', venue: '', price: '0', capacity: '1', image: '', status: 'upcoming' as EventStatus }

export function AdminDashboard() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [form, setForm] = useState(blankForm)
  const [editing, setEditing] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const notify = useToast()

  const load = async () => {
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

  useEffect(() => { void load() }, [])

  const reset = () => { setEditing(null); setForm(blankForm) }

  const startEdit = (event: EventItem) => {
    setEditing(event._id)
    setForm({
      title: event.title,
      description: event.description,
      category: event.category,
      date: new Date(event.date).toISOString().slice(0, 16),
      venue: event.venue,
      price: String(event.price),
      capacity: String(event.capacity),
      image: event.image ?? '',
      status: event.status,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    const input: EventInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      date: new Date(form.date).toISOString(),
      venue: form.venue.trim(),
      price: Number(form.price),
      image: form.image.trim(),
      status: form.status,
    }
    try {
      if (editing) {
        await eventsService.update(editing, input)
        notify('Event details updated.')
      } else {
        await eventsService.create({ ...input, capacity: Number(form.capacity) })
        notify('Your event is live.')
      }
      reset()
      await load()
    } catch (caught) {
      setError(getErrorMessage(caught, 'Unable to save this event.'))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (item: EventItem) => {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return
    try {
      await eventsService.remove(item._id)
      notify('Event deleted.')
      setEvents((current) => current.filter((event) => event._id !== item._id))
    } catch (caught) {
      setError(getErrorMessage(caught, 'Unable to delete this event.'))
    }
  }

  return (
    <section className="page-container admin-page">
      <div className="eyebrow">EVENT ORGANIZER</div>
      <div className="section-heading admin-heading"><div><h1>Manage events<span className="heading-period">.</span></h1><p>Create, update, and keep your event listings up to date.</p></div><span className="admin-count"><CalendarDays size={16} />{events.length} {events.length === 1 ? 'event' : 'events'}</span></div>
      <div className="admin-layout">
        <form className="admin-form" onSubmit={(event) => void submit(event)}>
          <div className="admin-form-heading"><div><span className="form-heading-icon">{editing ? <Pencil size={17} /> : <Plus size={18} />}</span><span><strong>{editing ? 'Edit event' : 'Add an event'}</strong><small>{editing ? 'Update your event details' : 'Share something worth showing up for'}</small></span></div>{editing && <button type="button" className="icon-button" aria-label="Cancel editing" onClick={reset}><X size={18} /></button>}</div>
          {error && <div className="form-alert" role="alert">{error}</div>}
          <label className="form-field"><span>Event name</span><input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required maxLength={120} placeholder="e.g. Build Night: Creative Coding" /></label>
          <label className="form-field"><span>Description</span><textarea rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required placeholder="What should guests know?" /></label>
          <div className="admin-form-grid">
            <label className="form-field"><span>Category</span><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as EventCategory })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className="form-field"><span>Date and time</span><input type="datetime-local" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required /></label>
          </div>
          <label className="form-field"><span>Venue</span><input value={form.venue} onChange={(event) => setForm({ ...form, venue: event.target.value })} required placeholder="Where is it happening?" /></label>
          <div className="admin-form-grid">
            <label className="form-field"><span>Ticket price (₹)</span><input type="number" min="0" step="1" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label>
            {!editing ? <label className="form-field"><span>Capacity</span><input type="number" min="1" step="1" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: event.target.value })} required /></label> : <label className="form-field"><span>Status</span><select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as EventStatus })}>{(['upcoming', 'ongoing', 'completed', 'cancelled'] as EventStatus[]).map((status) => <option key={status}>{status}</option>)}</select></label>}
          </div>
          <label className="form-field"><span>Image URL <small>— optional</small></span><input type="url" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="https://…" /></label>
          <button className="button button-dark admin-submit" type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Publish event'} <ArrowRight size={16} /></button>
        </form>
        <div className="admin-events">
          <div className="admin-list-heading"><h2>Published events</h2><Link to="/events">View public page <ArrowRight size={14} /></Link></div>
          {loading ? <div className="admin-list-placeholder">Loading your events…</div> : error && events.length === 0 ? <ErrorState message={error} onRetry={() => void load()} /> : events.length ? events.map((item) => (
            <article className="admin-event-row" key={item._id}>
              <div className="admin-event-icon"><CalendarDays size={19} /></div>
              <div className="admin-event-details"><strong>{item.title}</strong><span>{formatDate(item.date)} · {item.venue}</span><span>{item.availableSeats} / {item.capacity} seats · {formatPrice(item.price)}</span></div>
              <div className="admin-row-actions"><button className="icon-button" type="button" aria-label={`Edit ${item.title}`} onClick={() => startEdit(item)}><Pencil size={16} /></button><button className="icon-button icon-danger" type="button" aria-label={`Delete ${item.title}`} onClick={() => void remove(item)}><Trash2 size={16} /></button></div>
            </article>
          )) : <div className="admin-list-placeholder">No events yet. Create your first one.</div>}
        </div>
      </div>
    </section>
  )
}
