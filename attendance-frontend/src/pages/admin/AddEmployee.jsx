import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Webcam from 'react-webcam'
import api from '../../api'
import FaceCaptureBox from '../../components/FaceCaptureBox.jsx'

const ANGLES = [
  { key: 'LEFT', label: 'Left Side' },
  { key: 'RIGHT', label: 'Right Side' },
  { key: 'UP', label: 'Up Side' },
  { key: 'FRONT', label: 'Front (Smile)' },
  { key: 'DOWN', label: 'Down Side' }
]

export default function AddEmployee() {
  const navigate = useNavigate()
  const webcamRef = useRef(null)

  const [form, setForm] = useState({
    employeeCode: '',
    name: '',
    email: '',
    phone: '',
    monthlySalary: '',
    joinDate: new Date().toISOString().slice(0, 10)
  })
  const [faces, setFaces] = useState({})
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState(false)

  // Camera modal state
  const [camOpen, setCamOpen] = useState(false)
  const [camAngleKey, setCamAngleKey] = useState(null)
  const [camLabel, setCamLabel] = useState('')

  const setField = (k, v) => setForm({ ...form, [k]: v })
  const setFace = (key, img) => setFaces({ ...faces, [key]: img })

  const allCaptured = ANGLES.every((a) => faces[a.key])

  const openCamera = (label) => {
    const angle = ANGLES.find((a) => a.label === label)
    if (!angle) return
    setCamAngleKey(angle.key)
    setCamLabel(label)
    setCamOpen(true)
  }

  const capturePhoto = () => {
    const dataUrl = webcamRef.current?.getScreenshot()
    if (dataUrl && camAngleKey) {
      setFace(camAngleKey, dataUrl)
      setCamOpen(false)
      setCamAngleKey(null)
      setCamLabel('')
    }
  }

  const closeCamera = () => {
    setCamOpen(false)
    setCamAngleKey(null)
    setCamLabel('')
  }

  const submit = async (e) => {
    e.preventDefault()
    setMsg(null)

    if (!allCaptured) {
      setMsg({ type: 'error', text: 'Please capture all 5 face images first.' })
      return
    }

    setLoading(true)
    try {
      const faceImages = ANGLES.map((a) => ({
        angle: a.key,
        imageData: faces[a.key]
      }))

      const payload = {
        ...form,
        monthlySalary: Number(form.monthlySalary),
        faceImages
      }

      const res = await api.post('/employees', payload)
      setMsg({ type: 'success', text: 'Employee added successfully! ID: ' + res.data.employeeId })
      setTimeout(() => navigate('/admin/manage-employee'), 1500)
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to add employee' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 20 }}>Add Employee</h2>

      <form onSubmit={submit}>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Employee Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <div className="form-row">
              <label>Employee Code (unique)</label>
              <input value={form.employeeCode} onChange={(e) => setField('employeeCode', e.target.value)} required />
            </div>
            <div className="form-row">
              <label>Name</label>
              <input value={form.name} onChange={(e) => setField('name', e.target.value)} required />
            </div>
            <div className="form-row">
              <label>Email</label>
              <input type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} />
            </div>
            <div className="form-row">
              <label>Phone</label>
              <input value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
            </div>
            <div className="form-row">
              <label>Monthly Salary (₹)</label>
              <input type="number" value={form.monthlySalary} onChange={(e) => setField('monthlySalary', e.target.value)} required />
            </div>
            <div className="form-row">
              <label>Join Date</label>
              <input type="date" value={form.joinDate} onChange={(e) => setField('joinDate', e.target.value)} required />
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Capture 5 Face Angles</h3>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 12 }}>
            Click <b>Capture</b> for each angle. Each image shows a green border + ✓ when done.
          </p>
          <div className="face-grid">
            {ANGLES.map((a) => (
              <FaceCaptureBox
                key={a.key}
                label={a.label}
                capturedImage={faces[a.key]}
                onCapture={(img) => setFace(a.key, img)}
                disabled={camOpen}
                onOpen={openCamera}
              />
            ))}
          </div>
        </div>

        {msg && <div className={`status-msg ${msg.type}`}>{msg.text}</div>}

        <button type="submit" disabled={loading} style={{ marginTop: 12 }}>
          {loading ? 'Saving...' : 'Save Employee'}
        </button>
      </form>

      {/* Shared Camera Modal */}
      {camOpen && (
  <div className="modal-backdrop">
    <div className="modal" style={{ maxWidth: 500 }}>
      <h3 style={{ marginBottom: 12 }}>📸 Capture: {camLabel}</h3>

      <Webcam
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        audio={false}
        width="100%"
        mirrored={true}
        videoConstraints={{ facingMode: 'user', width: 640, height: 480 }}
        onUserMedia={() => console.log('✅ Camera started')}
        onUserMediaError={(err) => {
          console.error('❌ Camera error:', err)
          alert('Camera error: ' + (err?.name || '') + ' - ' + (err?.message || 'Cannot access camera'))
        }}
        style={{ borderRadius: 10, border: '2px solid #cbd5e1', background: '#000' }}
      />

      <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
        <button style={{ flex: 1 }} onClick={capturePhoto}>Capture</button>
        <button className="secondary" style={{ flex: 1 }} onClick={closeCamera}>Cancel</button>
      </div>
    </div>
  </div>
)}
      
    </div>
  )
}