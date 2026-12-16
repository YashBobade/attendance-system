import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const LOGO = '/eliorafull.jpg'

export default function Navbar() {
  const { isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  const nav = (to) => (pathname === to ? 'active' : '')

  useEffect(() => { setOpen(false) }, [pathname])

  useEffect(() => {
    document.body.classList.toggle('no-scroll', open)
    return () => document.body.classList.remove('no-scroll')
  }, [open])

  // Public top bar
  if (!isAdmin) {
    return (
      <div className="navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 800, fontSize: 18 }}>
          <img
            src={LOGO}
            alt="Logo"
            style={{ width: 52, height: 52, objectFit: 'contain', borderRadius: 10 }}
          />
          <span>Attendance Management System</span>
        </div>
        <div>
          {/*<Link to="/login" className={nav('/login')}>🔐 Admin Login</Link>*/}
          <Link to="/employee" className={nav('/employee')}>👤 Employee Panel</Link>
        </div>
      </div>
    )
  }

  // Admin: mobile top bar + sidebar
  return (
    <>
      {/* Mobile top bar */}
      <div className="mobile-topbar">
        <button className="hamburger" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
        <span className="brand" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img
            src={LOGO}
            alt="Logo"
            style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 8 }}
          />
          <span>Attendance</span>
        </span>
        <button
          className="danger"
          style={{ padding: '6px 12px', fontSize: 12 }}
          onClick={() => { logout(); navigate('/login') }}
        >
          Logout
        </button>
      </div>

      {/* Overlay */}
      <div
        className={`sidebar-overlay ${open ? 'show' : ''}`}
        onClick={() => setOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div
          className="sidebar-brand"
          style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 22 }}
        >
          <img
            src={LOGO}
            alt="Logo"
            style={{ width: 58, height: 58, objectFit: 'contain', borderRadius: 10, flexShrink: 0 }}
          />
          <span style={{ fontSize: 19 }}>Attendance</span>
        </div>

        <nav className="sidebar-nav">
          <Link to="/admin" className={nav('/admin')}><span>📊</span> <span>Dashboard</span></Link>
          <Link to="/admin/add-employee" className={nav('/admin/add-employee')}><span>➕</span> <span>Add Employee</span></Link>
          <Link to="/admin/manage-employee" className={nav('/admin/manage-employee')}><span>👥</span> <span>Manage Employees</span></Link>
          <Link to="/admin/attendance" className={nav('/admin/attendance')}><span>📅</span> <span>View Attendance</span></Link>
          <Link to="/admin/calendar" className={nav('/admin/calendar')}><span>🗓️</span> <span>Calendar</span></Link>
          <Link to="/admin/salary" className={nav('/admin/salary')}><span>💰</span> <span>Salary Report</span></Link>
        </nav>

        <div className="sidebar-footer">
          <button className="danger" onClick={() => { logout(); navigate('/login') }}>
            🚪 Logout
          </button>
        </div>
      </aside>
    </>
  )
}