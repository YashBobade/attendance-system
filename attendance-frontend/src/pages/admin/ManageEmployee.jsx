import { useEffect, useState, useMemo } from 'react'
import api from '../../api'

const PAGE_SIZE = 20

export default function ManageEmployee() {
  const [employees, setEmployees] = useState([])
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const load = () => {
    api.get('/employees').then((res) => setEmployees(res.data))
  }

  useEffect(() => { load() }, [])

  // Filter by name (or code)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return employees
    return employees.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.employeeCode.toLowerCase().includes(q)
    )
  }, [employees, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * PAGE_SIZE
  const pageRows = filtered.slice(startIdx, startIdx + PAGE_SIZE)

  // Reset to page 1 when search changes
  useEffect(() => { setPage(1) }, [search])

  const startEdit = (emp) => {
    setEditing({ ...emp, monthlySalary: emp.monthlySalary })
    setMsg(null)
  }

  const saveEdit = async () => {
    try {
      await api.put(`/employees/${editing.id}`, {
        employeeCode: editing.employeeCode,
        name: editing.name,
        email: editing.email,
        phone: editing.phone,
        monthlySalary: Number(editing.monthlySalary),
        joinDate: editing.joinDate
      })
      setMsg({ type: 'success', text: 'Employee updated' })
      setEditing(null)
      load()
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' })
    }
  }

  const remove = async (id, name) => {
    if (!window.confirm(`Delete employee "${name}"? This cannot be undone.`)) return
    try {
      await api.delete(`/employees/${id}`)
      load()
    } catch (err) {
      setMsg({ type: 'error', text: 'Delete failed' })
    }
  }

  return (
    <div>
      <h2 className="page-title">Manage Employees</h2>
      <p className="page-subtitle">Search, edit, or remove employees</p>

      {msg && <div className={`status-msg ${msg.type}`} style={{ marginBottom: 12 }}>{msg.text}</div>}

      {/* Search bar */}
      <div className="card" style={{ padding: 16, marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            placeholder="🔍 Search by name or employee code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 380 }}
          />
          <span style={{ fontSize: 13, color: '#64748b' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="card">
         <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Salary</th>
              <th>Join Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            
            {pageRows.map((e) => (
              <tr key={e.id}>
                <td>{e.employeeCode}</td>
                <td>{e.name}</td>
                <td>{e.email}</td>
                <td>{e.phone}</td>
                <td>₹{Number(e.monthlySalary).toLocaleString()}</td>
                <td>{e.joinDate}</td>
                <td>
                  <button className="secondary" style={{ marginRight: 6 }} onClick={() => startEdit(e)}>Edit</button>
                  <button className="danger" onClick={() => remove(e.id, e.name)}>Delete</button>
                </td>
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                  {search ? 'No employees match your search' : 'No employees yet'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
</div>
        {/* Pagination */}
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onChange={setPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
        />
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 16 }}>Edit Employee</h3>
            <div className="form-row">
              <label>Name</label>
              <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Email</label>
              <input value={editing.email || ''} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Phone</label>
              <input value={editing.phone || ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Monthly Salary</label>
              <input type="number" value={editing.monthlySalary} onChange={(e) => setEditing({ ...editing, monthlySalary: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button onClick={saveEdit}>Save</button>
              <button className="secondary" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Reusable Pagination component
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
        <button
          className="secondary"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          ← Prev
        </button>
        {renderPages()}
        <button
          className="secondary"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Next →
        </button>
      </div>
    </div>
  )
}