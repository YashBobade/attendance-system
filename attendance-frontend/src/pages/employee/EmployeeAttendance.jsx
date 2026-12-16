import { useEffect, useRef, useState, useCallback } from 'react'
import Webcam from 'react-webcam'
import api from '../../api'
import {
  loadModels,
  getDescriptorFromElement,
  getDescriptorFromBase64,
  euclideanDistance
} from '../../utils/faceApi'

export default function EmployeeAttendance() {
  const webcamRef = useRef(null)

  const [modelsReady, setModelsReady] = useState(false)
  const [modelError, setModelError] = useState('')
  const [knownFaces, setKnownFaces] = useState([])
  const [facesLoading, setFacesLoading] = useState(false)

  const [empCode, setEmpCode] = useState('')
  const [msg, setMsg] = useState(null)
  const [confirmModal, setConfirmModal] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [lastMarked, setLastMarked] = useState(null)

  // ---------- Load models + employee faces ----------
  useEffect(() => {
    let cancelled = false

    ;(async () => {
      try {
        console.log('⏳ Starting model load...')
        await loadModels()
        if (cancelled) return

        console.log('✅ Models ready, now loading employee faces...')
        setModelsReady(true)
        setFacesLoading(true)

        const empsRes = await api.get('/employees')
        const employees = empsRes.data
        console.log('👥 Employees found:', employees.length)

        const known = []

        for (const emp of employees) {
          try {
            const facesRes = await api.get(`/employees/${emp.id}/faces`)
            const descriptors = []

            for (const face of facesRes.data) {
              try {
                const desc = await getDescriptorFromBase64(face.imageData)
                if (desc) descriptors.push(desc)
              } catch (e) {
                console.warn('Bad face image for', emp.name, e)
              }
            }

            if (descriptors.length > 0) {
              known.push({
                employeeId: emp.id,
                name: emp.name,
                code: emp.employeeCode,
                descriptors
              })
            } else {
              console.warn('No usable face descriptors for', emp.name)
            }
          } catch (e) {
            console.warn('Could not load faces for', emp.name, e)
          }
        }

        if (!cancelled) {
          setKnownFaces(known)
          setFacesLoading(false)
          console.log('✅ Known faces loaded:', known.length)
        }
      } catch (err) {
        console.error('❌ Model load failed:', err)
        if (!cancelled) {
          setModelError(
            'Face models failed to load. Check public/models folder. (' +
              (err?.message || 'unknown error') +
              ')'
          )
          setFacesLoading(false)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  // ---------- Mark attendance ----------
  const markAttendance = useCallback(async (code, confirmHalfDay = false) => {
    try {
      const res = await api.post('/attendance/mark', {
        employeeCode: code,
        mode: 'FACE',
        confirmHalfDay
      })
      const data = res.data

      if (data.requiresConfirmation) {
        setConfirmModal({ code, name: data.employeeName || code })
        return
      }

      if (data.success) {
        setMsg({ type: 'success', text: `${data.employeeName}: ${data.message}` })
        setLastMarked(code)
      } else {
        setMsg({ type: 'error', text: data.message })
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Network error' })
    }
  }, [])

  // ---------- Face scan ----------
  const scanFace = async () => {
    if (!modelsReady) {
      setMsg({ type: 'error', text: 'Models still loading, please wait...' })
      return
    }
    if (knownFaces.length === 0) {
      setMsg({
        type: 'error',
        text: 'No employees with face data found. Add an employee with 5 photos first.'
      })
      return
    }

    const video = webcamRef.current?.video
    if (!video) return

    setScanning(true)
    setMsg(null)

    try {
      const desc = await getDescriptorFromElement(video)

      if (!desc) {
        setMsg({ type: 'error', text: 'No face detected. Please face the camera.' })
        setScanning(false)
        return
      }

      let best = null
      let bestDist = 0.55

      for (const k of knownFaces) {
        for (const d of k.descriptors) {
          const dist = euclideanDistance(desc, d)
          if (dist < bestDist) {
            bestDist = dist
            best = k
          }
        }
      }

      if (!best) {
        setMsg({
          type: 'error',
          text: 'Face not recognized. Try again or use Employee ID.'
        })
      } else {
        if (lastMarked === best.code) {
          setMsg({ type: 'error', text: 'Already marked today. No duplicate.' })
        } else {
          await markAttendance(best.code)
        }
      }
    } catch (err) {
      console.error('Face scan failed', err)
      setMsg({ type: 'error', text: 'Face scan failed' })
    }

    setScanning(false)
  }

  // ---------- ID fallback ----------
  const submitId = async (e) => {
    e.preventDefault()
    if (!empCode.trim()) return
    setMsg(null)
    await markAttendance(empCode.trim())
    setEmpCode('')
  }

  const confirmYes = async () => {
    if (confirmModal) {
      await markAttendance(confirmModal.code, true)
      setConfirmModal(null)
    }
  }

  const confirmNo = () => {
    setConfirmModal(null)
    setMsg({ type: 'error', text: 'Half day cancelled.' })
  }

  // ---------- UI ----------
  const buttonLabel = !modelsReady
    ? 'Loading models...'
    : facesLoading
    ? 'Loading employee faces...'
    : knownFaces.length === 0
    ? 'No face data yet'
    : scanning
    ? 'Scanning...'
    : '🔍 Scan & Mark Attendance'

  return (
    <div>
      <h2 style={{ marginBottom: 20 }}>Employee Attendance</h2>

      {modelError && (
        <div className="status-msg error" style={{ marginBottom: 12 }}>
          {modelError}
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>📷 Face Recognition</h3>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 12 }}>
          Face the camera and click <b>Scan & Mark Attendance</b>.
        </p>

        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          <Webcam
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            audio={false}
            width="100%"
            mirrored={true}
            style={{ borderRadius: 10, border: '2px solid #cbd5e1' }}
          />
          <button
            style={{ width: '100%', marginTop: 12 }}
            onClick={scanFace}
            disabled={scanning || !modelsReady || facesLoading || knownFaces.length === 0}
          >
            {buttonLabel}
          </button>

          <p style={{ marginTop: 8, fontSize: 12, color: '#64748b', textAlign: 'center' }}>
            Models ready: {modelsReady ? '✅' : '⏳'} |{' '}
            Employees with face data: {knownFaces.length}
          </p>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>🆔 Fallback — Use Employee ID</h3>
        <form onSubmit={submitId} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            placeholder="Enter your Employee ID (e.g. yash123)"
            value={empCode}
            onChange={(e) => setEmpCode(e.target.value)}
          />
          <button type="submit" style={{ minWidth: 140 }}>
            Mark Attendance
          </button>
        </form>
      </div>

      {msg && <div className={`status-msg ${msg.type}`}>{msg.text}</div>}

      {confirmModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginBottom: 12 }}>Confirm Half Day</h3>
            <p style={{ marginBottom: 16 }}>
              Hi <b>{confirmModal.name}</b>, are you sure you want to take a{' '}
              <b>Half Day</b>?
              <br />
              Your salary will be deducted by half a day's amount.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={confirmYes}>Yes, Confirm</button>
              <button className="secondary" onClick={confirmNo}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}