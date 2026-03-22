/**
 * cloudinary.js — Cloudinary unsigned upload utility
 *
 * Uses XMLHttpRequest instead of fetch so we can track upload progress
 * in real time and feed it back to the UI via the onProgress callback.
 *
 * No backend is required — this is a client-side unsigned upload.
 * Credentials come from Vite env vars (never hard-coded).
 */

const CLOUD_NAME    = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

/**
 * Upload a single image file to Cloudinary.
 *
 * @param {File}     file         - The image File object selected by the user.
 * @param {Function} onProgress   - Optional callback(percent: number) for progress bar.
 * @returns {Promise<string>}     - Resolves with the secure_url of the uploaded image.
 * @throws  {Error}               - Rejects with a descriptive error message on failure.
 */
export function uploadToCloudinary(file, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    // Validate that credentials are configured
    if (!CLOUD_NAME || CLOUD_NAME === 'your_cloud_name') {
      return reject(
        new Error('Cloudinary cloud name is not configured. Add VITE_CLOUDINARY_CLOUD_NAME to .env')
      )
    }
    if (!UPLOAD_PRESET || UPLOAD_PRESET === 'your_upload_preset') {
      return reject(
        new Error('Cloudinary upload preset is not configured. Add VITE_CLOUDINARY_UPLOAD_PRESET to .env')
      )
    }

    // Build the multipart form data payload
    const formData = new FormData()
    formData.append('file',          file)
    formData.append('upload_preset', UPLOAD_PRESET)

    const xhr = new XMLHttpRequest()

    // Track upload progress
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100)
        onProgress(percent)
      }
    })

    // Handle response
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText)
          if (data.secure_url) {
            resolve(data.secure_url)
          } else {
            reject(new Error('Cloudinary response did not contain a secure_url'))
          }
        } catch {
          reject(new Error('Failed to parse Cloudinary response'))
        }
      } else {
        // Try to extract Cloudinary's error message
        try {
          const errData = JSON.parse(xhr.responseText)
          reject(new Error(errData?.error?.message ?? `Upload failed with status ${xhr.status}`))
        } catch {
          reject(new Error(`Upload failed with HTTP ${xhr.status}`))
        }
      }
    })

    xhr.addEventListener('error',  () => reject(new Error('Network error during upload')))
    xhr.addEventListener('abort',  () => reject(new Error('Upload was aborted')))

    // Fire the request
    const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`
    xhr.open('POST', endpoint)
    xhr.send(formData)
  })
}
