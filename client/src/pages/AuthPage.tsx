import { ArrowLeft, ArrowRight, CalendarDays, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import type { Location } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../services/api'

interface RedirectState {
  from?: Location
}

export function AuthPage() {
  const isRegister = window.location.pathname === '/register'
  const { isAuthenticated, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirect = (location.state as RedirectState | null)?.from?.pathname ?? '/'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated) return <Navigate to={redirect} replace />

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isRegister) await register(name.trim(), email.trim(), password)
      else await login(email.trim(), password)
      navigate(redirect, { replace: true })
    } catch (caught) {
      setError(getErrorMessage(caught, 'We could not complete your request. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-page page-container">
      <div className="auth-card">
        <Link className="auth-back" to="/events"><ArrowLeft size={15} /> Back to events</Link>
        <div className="auth-brand"><span className="brand-mark"><CalendarDays size={19} /></span><span>festflow<span className="brand-period">.</span></span></div>
        <div className="auth-heading">
          <div className="eyebrow">{isRegister ? 'MAKE YOURSELF AT HOME' : 'WELCOME BACK'}</div>
          <h1>{isRegister ? 'Good things start here.' : 'Your next plan awaits.'}</h1>
          <p>{isRegister ? 'Create an account to find your people and book your next great day.' : 'Sign in to pick up right where the fun begins.'}</p>
        </div>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={(event) => void submit(event)}>
          {isRegister && <label className="form-field"><span>Your name</span><span className="input-wrap"><UserRound size={17} /><input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="How should we call you?" required maxLength={100} /></span></label>}
          <label className="form-field"><span>Email address</span><span className="input-wrap"><Mail size={17} /><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></span></label>
          <label className="form-field"><span>Password</span><span className="input-wrap"><LockKeyhole size={17} /><input type={visible ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} required minLength={isRegister ? 8 : 1} /><button className="password-toggle" type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible((show) => !show)}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
          <button className="button button-dark auth-submit" type="submit" disabled={loading}>{loading ? 'Please wait…' : isRegister ? 'Create your account' : 'Sign in'}{!loading && <ArrowRight size={17} />}</button>
        </form>
        <div className="auth-switch">{isRegister ? 'Already part of the fun?' : 'New around here?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></div>
        <div className="auth-security"><LockKeyhole size={14} /> Your account is protected with secure sign-in.</div>
      </div>
      <div className="auth-aside">
        <div className="auth-aside-illustration"><div className="aside-sun"><CalendarDays size={35} /></div><div className="aside-note"><span>GOOD PLAN</span><strong>See you<br />out there.</strong><span className="aside-spark">✳</span></div></div>
        <p>More moments that matter.<br />Less “we should do this sometime.”</p>
      </div>
    </section>
  )
}
