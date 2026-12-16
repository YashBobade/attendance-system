import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login } = useAuth()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/auth/admin/login', { username, password })
      if (res.data.success) {
        login()
        navigate('/admin')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="login-shell" style={{ margin: '-28px -36px', minHeight: 'calc(100vh - 20px)' }}>
      <div className="login-left">
        <h1>Attendance<br />Management System</h1>
        <p>
          Smart face recognition attendance, real-time salary calculation with
          automatic late-mark & absence deductions, and powerful admin controls.
        </p>
      </div>

      <div className="login-right">
        <div className="login-card">
          <h2>Admin Login</h2>
          <p className="sub">Enter your credentials to manage employees</p>

          {error && (
            <div className="status-msg error" style={{ marginBottom: 14, marginTop: 0 }}>
              {error}
            </div>
          )}

          <form onSubmit={submit}>
            <div className="form-row">
              <label>Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                required
              />
            </div>
            <div className="form-row">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" style={{ width: '100%', marginTop: 8 }}>
              Sign In →
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 18, fontSize: 13, color: '#64748b' }}>
            Employee?{' '}
            <a
              href="/employee"
              style={{ color: '#4f46e5', fontWeight: 600, textDecoration: 'none' }}
            >
              Open Employee Panel
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}