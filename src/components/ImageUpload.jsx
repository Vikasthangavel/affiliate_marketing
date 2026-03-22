/**
 * ImageUpload.jsx — Cloudinary image uploader with drag & drop
 *
 * Features:
 *  • Drag & drop or click-to-browse file selection
 *  • Client-side image preview before upload
 *  • Upload progress bar (0–100 %)
 *  • Loading spinner during upload
 *  • "Replace image" option after successful upload
 *  • Error display
 *  • Calls onUploadSuccess(url) on completion
 *
 * Props:
 *  onUploadSuccess  (required) — callback(secureUrl: string)
 *  initialUrl       (optional) — pre-existing image URL for edit flows
 */

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { uploadToCloudinary } from '../utils/cloudinary'
import Spinner from './Spinner'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

export default function ImageUpload({ onUploadSuccess, initialUrl = '' }) {
  const [preview,    setPreview]    = useState(initialUrl)
  const [uploadedUrl, setUploadedUrl] = useState(initialUrl)
  const [progress,   setProgress]   = useState(0)
  const [uploading,  setUploading]  = useState(false)
  const [error,      setError]      = useState('')

  /** Validate and preview the selected file, then start upload */
  const handleFile = useCallback(async (file) => {
    setError('')

    // Client-side validation
    if (!file.type.startsWith('image/')) {
      setError('Only image files are accepted.')
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('File is too large. Maximum size is 5 MB.')
      return
    }

    // Show local preview immediately (no wait for upload)
    const localPreview = URL.createObjectURL(file)
    setPreview(localPreview)
    setUploadedUrl('')
    setProgress(0)
    setUploading(true)

    try {
      // Upload to Cloudinary, tracking progress in real time
      const secureUrl = await uploadToCloudinary(file, (pct) => setProgress(pct))
      setUploadedUrl(secureUrl)
      setProgress(100)
      onUploadSuccess(secureUrl)
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.')
      setPreview(uploadedUrl) // revert preview to last successful URL
    } finally {
      setUploading(false)
      // Revoke the object URL to free memory
      URL.revokeObjectURL(localPreview)
    }
  }, [onUploadSuccess, uploadedUrl])

  /** react-dropzone hook config */
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) handleFile(acceptedFiles[0])
    },
    [handleFile]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept:   { 'image/*': [] },
    maxFiles: 1,
    disabled: uploading,
  })

  /** Handle replace — reset state so user can pick a new image */
  const handleReplace = () => {
    setPreview('')
    setUploadedUrl('')
    setProgress(0)
    setError('')
    onUploadSuccess('')
  }

  return (
    <div className="image-upload">
      {/* ── Drop zone ──────────────────────────────────────────────────────── */}
      {!uploadedUrl && (
        <div
          {...getRootProps()}
          className={`dropzone ${isDragActive ? 'dropzone--active' : ''} ${uploading ? 'dropzone--disabled' : ''}`}
          id="image-drop-zone"
        >
          <input {...getInputProps()} id="image-file-input" />

          {/* Preview (local, before upload completes) */}
          {preview && !uploadedUrl ? (
            <div className="dropzone__preview-wrap">
              <img src={preview} alt="Preview" className="dropzone__preview-img" />
            </div>
          ) : (
            <div className="dropzone__placeholder">
              <span className="dropzone__icon">🖼️</span>
              <p className="dropzone__text">
                {isDragActive
                  ? 'Drop the image here …'
                  : 'Drag & drop an image, or click to browse'}
              </p>
              <p className="dropzone__hint">PNG, JPG, WEBP · Max 5 MB</p>
            </div>
          )}
        </div>
      )}

      {/* ── Upload button (shown when file picked but upload not yet started) ── */}
      {preview && !uploading && !uploadedUrl && (
        <button
          type="button"
          className="btn btn--primary btn--full"
          onClick={() => {/* upload already triggered in handleFile */}}
          disabled
        >
          Uploading…
        </button>
      )}

      {/* ── Progress bar ───────────────────────────────────────────────────── */}
      {uploading && (
        <div className="upload-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="upload-progress__bar">
            <div
              className="upload-progress__fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="upload-progress__label">
            <Spinner size="16px" />
            <span>Uploading … {progress}%</span>
          </div>
        </div>
      )}

      {/* ── Success state — show uploaded image ────────────────────────────── */}
      {uploadedUrl && (
        <div className="upload-success">
          <div className="upload-success__badge">✅ Upload successful</div>
          <img
            src={uploadedUrl}
            alt="Uploaded product"
            className="upload-success__img"
          />
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handleReplace}
          >
            🔄 Replace image
          </button>
        </div>
      )}

      {/* ── Error message ───────────────────────────────────────────────────── */}
      {error && (
        <p className="upload-error" role="alert">
          ⚠️ {error}
        </p>
      )}
    </div>
  )
}
