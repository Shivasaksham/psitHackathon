import { AlertCircle, CalendarDays } from 'lucide-react'

export function LoadingEvents() {
  return (
    <div className="event-grid" aria-label="Loading events">
      {[1, 2, 3].map((item) => (
        <div className="event-card skeleton-card" key={item} aria-hidden="true">
          <div className="skeleton skeleton-image" />
          <div className="skeleton-body"><div className="skeleton skeleton-line short" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line medium" /></div>
        </div>
      ))}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="feedback-card error-card" role="alert">
      <span className="feedback-icon"><AlertCircle size={21} /></span>
      <h2>Something went wrong</h2>
      <p>{message}</p>
      {onRetry && <button className="button button-outline" type="button" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function EmptyEvents({ message = 'There are no events to show just yet.' }: { message?: string }) {
  return (
    <div className="feedback-card empty-card">
      <span className="feedback-icon"><CalendarDays size={21} /></span>
      <h2>Nothing on the calendar</h2>
      <p>{message}</p>
    </div>
  )
}
