import { useState } from 'react'
import Webcam from 'react-webcam'

export default function FaceCaptureBox({ label, onCapture, capturedImage, disabled, onOpen }) {
  return (
    <div className={`face-box ${capturedImage ? 'captured' : ''}`}>
      {capturedImage && <span className="tick">✓</span>}
      <p style={{ fontWeight: 600, marginBottom: 6 }}>{label}</p>

      {capturedImage ? (
        <>
          <img src={capturedImage} alt={label} style={{ width: '100%', borderRadius: 6 }} />
          <button
            className="secondary"
            style={{ marginTop: 8, width: '100%' }}
            onClick={() => onCapture(null)}
          >
            Retake
          </button>
        </>
      ) : (
        <div style={{ paddingTop: 40, paddingBottom: 40, color: '#94a3b8', fontSize: 13 }}>
          No image yet
        </div>
      )}

      {!capturedImage && (
        <button
          style={{ width: '100%', marginTop: 10 }}
          disabled={disabled}
          onClick={() => onOpen(label)}
        >
          📸 Capture
        </button>
      )}
    </div>
  )
}