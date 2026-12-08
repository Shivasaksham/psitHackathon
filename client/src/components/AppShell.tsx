import { CalendarDays, ChevronDown, Menu, Ticket, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <header className="site-header">
        <div className="nav-wrap">
          <Link className="brand" to="/" onClick={closeMenu} aria-label="FestFlow home">
            <span className="brand-mark"><CalendarDays size={19} strokeWidth={2.5} /></span>
            <span>festflow<span className="brand-period">.</span></span>
          </Link>
          <button className="mobile-menu" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
            <NavLink to="/events" onClick={closeMenu}>Explore events</NavLink>
            {user && <NavLink to="/bookings" onClick={closeMenu}>My bookings</NavLink>}
            {user?.role === 'admin' && <NavLink to="/admin" onClick={closeMenu}>Manage events</NavLink>}
          </nav>
          <div className={`nav-actions${menuOpen ? ' is-open' : ''}`}>
            {user ? (
              <>
                <span className="nav-greeting">Hi, {user.name.split(' ')[0]}</span>
                <button className="button button-outline button-small" type="button" onClick={() => { logout(); closeMenu() }}>Sign out</button>
              </>
            ) : (
              <>
                <Link className="nav-signin" to="/login" onClick={closeMenu}>Sign in</Link>
                <Link className="button button-primary button-small" to="/register" onClick={closeMenu}>Create account <ChevronDown size={14} /></Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="site-main">{children}</main>
      <footer className="site-footer">
        <div className="footer-inner">
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark"><CalendarDays size={18} strokeWidth={2.5} /></span>
            <span>festflow<span className="brand-period">.</span></span>
          </Link>
          <p>Good things happen when we get together.</p>
          <div className="footer-links">
            <Link to="/events"><Ticket size={15} /> Browse events</Link>
            <span>© {new Date().getFullYear()} FestFlow</span>
          </div>
        </div>
      </footer>
    </>
  )
}
