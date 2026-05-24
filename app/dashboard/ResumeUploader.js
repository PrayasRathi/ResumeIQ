'use client'

import { useState } from 'react'

export default function ResumeUploader() {
  const [file, setFile] = useState(null)
  const [jobDesc, setJobDesc] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  function handleFileChange(e) {
    const selected = e.target.files[0]
    if (selected && selected.type === 'application/pdf') {
      setFile(selected)
    } else {
      alert('Please upload a PDF file')
    }
  }

  async function handleAnalyze() {
    if (!file || !jobDesc) return
    setLoading(true)
    setResult(null)
    setError(null)

    const formData = new FormData()
    formData.append('resume', file)
    formData.append('jobDescription', jobDesc)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (data.error) {
        setError(data.error)
        return
      }
      setResult(data)
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Upload Box */}
      <label style={{ display: 'block', border: '2px dashed #374151', borderRadius: '12px', padding: '2rem', textAlign: 'center', marginBottom: '1.5rem', cursor: 'pointer' }}>
        <input type="file" accept=".pdf" onChange={handleFileChange} style={{ display: 'none' }} />
        {file ? (
          <p style={{ color: '#6366f1', fontWeight: 'bold' }}>✅ {file.name}</p>
        ) : (
          <>
            <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>📄 Click to Upload Resume</p>
            <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>PDF format only — must be text-based, not scanned</p>
          </>
        )}
      </label>

      {/* Job Description */}
      <textarea
        placeholder="Paste the job description here..."
        value={jobDesc}
        onChange={(e) => setJobDesc(e.target.value)}
        style={{ width: '100%', minHeight: '150px', backgroundColor: '#111827', color: 'white', border: '1px solid #374151', borderRadius: '12px', padding: '1rem', fontSize: '1rem', resize: 'vertical', boxSizing: 'border-box' }}
      />

      {/* Analyze Button */}
      <button
        onClick={handleAnalyze}
        disabled={!file || !jobDesc || loading}
        style={{ marginTop: '1rem', width: '100%', backgroundColor: file && jobDesc ? '#6366f1' : '#374151', color: 'white', padding: '1rem', borderRadius: '10px', border: 'none', cursor: file && jobDesc ? 'pointer' : 'not-allowed', fontSize: '1.1rem', fontWeight: 'bold' }}
      >
        {loading ? '⏳ Analyzing...' : file && jobDesc ? 'Analyze My Resume →' : 'Upload resume & add job description'}
      </button>

      {/* Error */}
      {error && (
        <div style={{ marginTop: '1rem', backgroundColor: '#450a0a', border: '1px solid #ef4444', borderRadius: '10px', padding: '1rem', color: '#fca5a5' }}>
          ❌ {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div style={{ marginTop: '2rem' }}>

          {/* Match Score */}
          <div style={{ backgroundColor: '#111827', borderRadius: '12px', padding: '2rem', border: '1px solid #374151', marginBottom: '1rem', textAlign: 'center' }}>
            <p style={{ color: '#9ca3af', marginBottom: '0.5rem' }}>Your Resume Match Score</p>
            <h3 style={{ fontSize: '4rem', fontWeight: 'bold', color: result.matchScore >= 70 ? '#22c55e' : result.matchScore >= 40 ? '#f59e0b' : '#ef4444', margin: 0 }}>
              {result.matchScore}%
            </h3>
          </div>

          {/* Strengths */}
          <div style={{ backgroundColor: '#111827', borderRadius: '12px', padding: '1.5rem', border: '1px solid #374151', marginBottom: '1rem' }}>
            <h4 style={{ color: '#22c55e', marginBottom: '1rem', fontSize: '1.1rem' }}>✅ Strengths</h4>
            {result.strengths?.map((s, i) => (
              <p key={i} style={{ color: '#d1d5db', marginBottom: '0.5rem' }}>• {s}</p>
            ))}
          </div>

          {/* Gaps */}
          <div style={{ backgroundColor: '#111827', borderRadius: '12px', padding: '1.5rem', border: '1px solid #374151', marginBottom: '1rem' }}>
            <h4 style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '1.1rem' }}>❌ Gaps</h4>
            {result.gaps?.map((g, i) => (
              <p key={i} style={{ color: '#d1d5db', marginBottom: '0.5rem' }}>• {g}</p>
            ))}
          </div>

          {/* Suggestions */}
          <div style={{ backgroundColor: '#111827', borderRadius: '12px', padding: '1.5rem', border: '1px solid #374151' }}>
            <h4 style={{ color: '#6366f1', marginBottom: '1rem', fontSize: '1.1rem' }}>💡 Suggestions</h4>
            {result.suggestions?.map((s, i) => (
              <p key={i} style={{ color: '#d1d5db', marginBottom: '0.5rem' }}>• {s}</p>
            ))}
          </div>

          {/* View History Button */}
          <button
            onClick={() => window.location.reload()}
            style={{ marginTop: '1.5rem', width: '100%', backgroundColor: 'transparent', color: '#6366f1', padding: '0.75rem', borderRadius: '10px', border: '1px solid #6366f1', cursor: 'pointer', fontSize: '1rem' }}
          >
            View Analysis History ↓
          </button>

        </div>
      )}
    </div>
  )
}