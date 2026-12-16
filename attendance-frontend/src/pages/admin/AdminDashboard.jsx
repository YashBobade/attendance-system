import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ employees: 0, todayAttendance: 0 })
  const [today, setToday] = useState(new Date().toISOString().slice(0, 10))

  useEffect(() => {
    api.get('/employees').then((res) => {
      setStats((s) => ({ ...s, employees: res.data.length }))
    })
    api.get(`/attendance/date?date=${today}`).then((res) => {
      setStats((s) => ({ ...s, todayAttendance: res.data.length }))
    })
  }, [today])

  return (
    <div>
      <h2 className="page-title">Admin Dashboard</h2>
      <p className="page-subtitle">Overview of your workforce and today's attendance</p>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Employees</span>
          <span className="stat-value">{stats.employees}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Marked Today</span>
          <span className="stat-value green">{stats.todayAttendance}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Date</span>
          <span className="stat-value" style={{ fontSize: 20, color: '#334155' }}>{today}</span>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 4 }}>Quick Actions</h3>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 14 }}>
          Jump to any section
        </p>
        <div className="action-grid">
          <Link to="/admin/add-employee" className="action-tile">
            <span className="action-icon">➕</span> Add Employee
          </Link>
          <Link to="/admin/manage-employee" className="action-tile">
            <span className="action-icon">👥</span> Manage Employees
          </Link>
          <Link to="/admin/attendance" className="action-tile">
            <span className="action-icon">📅</span> View Attendance
          </Link>
          <Link to="/admin/calendar" className="action-tile">
            <span className="action-icon">🗓️</span> Calendar View
          </Link>
          <Link to="/admin/salary" className="action-tile">
            <span className="action-icon">💰</span> Salary Report
          </Link>
        </div>
      </div>
    </div>
  )
}