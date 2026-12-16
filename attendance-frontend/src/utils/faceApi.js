import * as faceapi from 'face-api.js'

let loaded = false
let loadingPromise = null

export async function loadModels() {
  if (loaded) return
  if (loadingPromise) return loadingPromise

  loadingPromise = (async () => {
    const MODEL_URL = '/models'
    try {
      console.log('📦 Loading models from', MODEL_URL)

      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)
      console.log('✅ tinyFaceDetector loaded')

      await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)
      console.log('✅ faceLandmark68 loaded')

      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
      console.log('✅ faceRecognition loaded')

      loaded = true
    } catch (err) {
      console.error('❌ Model load failed:', err)
      loadingPromise = null
      throw err
    }
  })()

  return loadingPromise
}

export async function getDescriptorFromElement(imageEl) {
  const detection = await faceapi
    .detectSingleFace(imageEl, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptor()
  return detection ? Array.from(detection.descriptor) : null
}

export async function getDescriptorFromBase64(base64) {
  const img = await loadImage(base64)
  return getDescriptorFromElement(img)
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export function euclideanDistance(a, b) {
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2
  return Math.sqrt(sum)
}