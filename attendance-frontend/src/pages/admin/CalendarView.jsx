import { useEffect, useState } from 'react'
import api from '../../api'

export default function CalendarView() {
  const [employees, setEmployees] = useState([])
  const [empId, setEmpId] = useState('')
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [days, setDays] = useState([])

  useEffect(() => {
    api.get('/employees').then((res) => {
      setEmployees(res.data)
      if (res.data.length) setEmpId(res.data[0].id)
    })
  }, [])

  useEffect(() => {
    if (!empId) return
    api.get(`/attendance/calendar/${empId}?year=${year}&month=${month}`)
      .then((res) => setDays(res.data))
  }, [empId, year, month])

  const firstWeekday = new Date(year, month - 1, 1).getDay()

  return (
    <div>
      <h2 style={{ marginBottom: 20 }}>Calendar View</h2>

      <div className="card">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          <div className="form-row">
            <label>Employee</label>
            <select value={empId} onChange={(e) => setEmpId(Number(e.target.value))}>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.name} ({e.employeeCode})</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label>Year</label>
            <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} />
          </div>
          <div className="form-row">
            <label>Month</label>
            <input type="number" min="1" max="12" value={month} onChange={(e) => setMonth(Number(e.target.value))} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="calendar-grid" style={{ marginBottom: 6 }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} style={{ textAlign: 'center', fontWeight: 600, color: '#475569' }}>{d}</div>
          ))}
        </div>

        <div className="calendar-grid">
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}

          {days.map((d) => (
            <div key={d.date} className={`calendar-day ${d.status}`}>
              <strong>{new Date(d.date).getDate()}</strong>
              <span style={{ fontSize: 11 }}>{d.status}</span>
              {d.checkInTime && (
                <span style={{ fontSize: 10 }}>{d.checkInTime.slice(0, 5)}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}