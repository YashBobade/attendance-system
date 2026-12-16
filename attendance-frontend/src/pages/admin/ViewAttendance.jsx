import { useEffect, useState, useMemo } from 'react'
import api from '../../api'

const PAGE_SIZE = 20

export default function ViewAttendance() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [records, setRecords] = useState([])
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    api.get('/employees').then((res) => setEmployees(res.data))
  }, [])

  useEffect(() => {
    api.get(`/attendance/date?date=${date}`).then((res) => setRecords(res.data))
  }, [date])

  const findEmp = (id) => employees.find((e) => e.id === id)

  // Filter by employee name or code
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return records
    return records.filter((r) => {
      const emp = findEmp(r.employeeId)
      if (!emp) return false
      return (
        emp.name.toLowerCase().includes(q) ||
        emp.employeeCode.toLowerCase().includes(q)
      )
    })
  }, [records, employees, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * PAGE_SIZE
  const pageRows = filtered.slice(startIdx, startIdx + PAGE_SIZE)

  useEffect(() => { setPage(1) }, [search, date])

  return (
    <div>
      <h2 className="page-title">View Attendance</h2>
      <p className="page-subtitle">Attendance records for a selected date</p>

      <div className="card">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-row" style={{ marginBottom: 0, maxWidth: 220 }}>
            <label>Select Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="form-row" style={{ marginBottom: 0, flex: 1, minWidth: 240 }}>
            <label>Search Employee</label>
            <input
              placeholder="🔍 Search by name or employee code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span style={{ fontSize: 13, color: '#64748b', paddingBottom: 10 }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Code</th>
              <th>Check In</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r) => {
              const emp = findEmp(r.employeeId)
              return (
                <tr key={r.id}>
                  <td>{emp?.name || `#${r.employeeId}`}</td>
                  <td>{emp?.employeeCode || '-'}</td>
                  <td>{r.checkInTime || '-'}</td>
                  <td><span className={`badge ${r.status}`}>{r.status}</span></td>
                </tr>
              )
            })}
            {pageRows.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                  {search ? 'No records match your search' : 'No attendance on this date'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onChange={setPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
        />
      </div>
    </div>
  )
}

function Pagination({ page, totalPages, onChange, totalItems, pageSize }) {
  if (totalItems === 0) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, totalItems)

  const pages = []
  const addPage = (p) => {
    if (p < 1 || p > totalPages) return
    if (pages.includes(p)) return
    pages.push(p)
  }
  addPage(1)
  for (let p = page - 1; p <= page + 1; p++) addPage(p)
  addPage(totalPages)
  pages.sort((a, b) => a - b)

  const renderPages = () => {
    const out = []
    for (let i = 0; i < pages.length; i++) {
      if (i > 0 && pages[i] - pages[i - 1] > 1) {
        out.push(<span key={`gap-${i}`} style={{ padding: '0 6px', color: '#64748b' }}>…</span>)
      }
      const p = pages[i]
      out.push(
        <button
          key={p}
          className={p === page ? '' : 'secondary'}
          style={{ padding: '6px 12px', minWidth: 36 }}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      )
    }
    return out
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      flexWrap: 'wrap', gap: 12, marginTop: 16, paddingTop: 14,
      borderTop: '1px solid #f1f5f9'
    }}>
      <span style={{ fontSize: 13, color: '#64748b' }}>
        Showing <strong>{from}</strong>–<strong>{to}</strong> of <strong>{totalItems}</strong>
      </span>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <button className="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          ← Prev
        </button>
        {renderPages()}
        <button className="secondary" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
          Next →
        </button>
      </div>
    </div>
  )
}