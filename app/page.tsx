'use client';

import { useState, useCallback, useRef } from 'react';

interface BlobResult {
  url: string;
  pathname: string;
  contentType: string;
  contentDisposition: string;
}

export default function Home() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<BlobResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((f: File) => {
    if (!f.type.startsWith('image/')) {
      setError('Only image files are supported.');
      return;
    }
    setFile(f);
    setResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const upload = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    setProgress(0);

    // Simulate progress while uploading
    const interval = setInterval(() => {
      setProgress(p => Math.min(p + Math.random() * 15, 85));
    }, 200);

    try {
      const response = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        body: file,
      });

      clearInterval(interval);

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Upload failed');
      }

      setProgress(100);
      const data: BlobResult = await response.json();
      setResult(data);
    } catch (err: unknown) {
      clearInterval(interval);
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setProgress(0);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      position: 'relative',
    }}>
      {/* Background grid */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0,
        backgroundImage: 'linear-gradient(rgba(232,255,71,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(232,255,71,0.03) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
        pointerEvents: 'none',
      }} />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '560px' }}>
        {/* Header */}
        <div style={{ marginBottom: '3rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            background: 'var(--accent-dim)', border: '1px solid var(--accent)',
            borderRadius: '2px', padding: '0.25rem 0.75rem', marginBottom: '1.5rem',
            fontSize: '0.7rem', letterSpacing: '0.15em', color: 'var(--accent)',
            fontFamily: 'DM Mono, monospace', textTransform: 'uppercase',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
            Vercel Blob
          </div>
          <h1 style={{
            fontFamily: 'Syne, sans-serif',
            fontSize: 'clamp(2.5rem, 8vw, 4.5rem)',
            fontWeight: 800,
            lineHeight: 0.9,
            letterSpacing: '-0.03em',
            marginBottom: '1rem',
          }}>
            IMAGE<br />
            <span style={{ color: 'var(--accent)' }}>UPLOADER</span>
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', letterSpacing: '0.05em' }}>
            Drop an image → upload to Vercel Blob → get a public URL
          </p>
        </div>

        {/* Drop Zone */}
        {!result && (
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            onClick={() => !file && inputRef.current?.click()}
            style={{
              border: `2px dashed ${isDragging ? 'var(--accent)' : file ? 'var(--border)' : '#333'}`,
              borderRadius: '4px',
              padding: '2rem',
              cursor: file ? 'default' : 'pointer',
              transition: 'all 0.2s ease',
              background: isDragging ? 'var(--accent-dim)' : 'var(--surface)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={onInputChange}
              style={{ display: 'none' }}
            />

            {preview ? (
              <div style={{ textAlign: 'center' }}>
                <img
                  src={preview}
                  alt="Preview"
                  style={{
                    maxHeight: '280px',
                    maxWidth: '100%',
                    borderRadius: '2px',
                    display: 'block',
                    margin: '0 auto 1.5rem',
                    objectFit: 'contain',
                  }}
                />
                <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--muted)', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <span style={{ background: '#1a1a1a', padding: '0.25rem 0.75rem', borderRadius: '2px', border: '1px solid var(--border)' }}>
                    {file?.name}
                  </span>
                  <span style={{ background: '#1a1a1a', padding: '0.25rem 0.75rem', borderRadius: '2px', border: '1px solid var(--border)' }}>
                    {file ? (file.size / 1024).toFixed(1) + ' KB' : ''}
                  </span>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <div style={{
                  width: 64, height: 64, margin: '0 auto 1.5rem',
                  border: '2px solid var(--border)', borderRadius: '2px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.5rem',
                }}>
                  ⬆
                </div>
                <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                  Drop image here
                </p>
                <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>
                  or click to browse · PNG, JPG, GIF, WebP
                </p>
              </div>
            )}

            {/* Progress bar */}
            {uploading && (
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                height: '3px', background: 'var(--border)',
              }}>
                <div style={{
                  height: '100%', width: `${progress}%`,
                  background: 'var(--accent)',
                  transition: 'width 0.2s ease',
                }} />
              </div>
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{
            marginTop: '1rem', padding: '0.75rem 1rem',
            background: 'rgba(255,79,106,0.1)', border: '1px solid var(--error)',
            borderRadius: '2px', color: 'var(--error)', fontSize: '0.8rem',
          }}>
            ✗ {error}
          </div>
        )}

        {/* Success */}
        {result && (
          <div style={{
            border: '1px solid #1a1a1a',
            borderRadius: '4px',
            overflow: 'hidden',
            background: 'var(--surface)',
          }}>
            <div style={{
              padding: '1rem 1.25rem',
              borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: '0.75rem',
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'rgba(79,255,176,0.15)', border: '1px solid var(--success)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', color: 'var(--success)',
              }}>✓</div>
              <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: 'var(--success)' }}>
                Upload Complete
              </span>
            </div>

            <div style={{ padding: '1.25rem' }}>
              {preview && (
                <img src={preview} alt="Uploaded"
                  style={{ width: '100%', maxHeight: '220px', objectFit: 'cover', borderRadius: '2px', marginBottom: '1.25rem' }}
                />
              )}

              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                  Public URL
                </div>
                <div style={{
                  display: 'flex', gap: '0.5rem', alignItems: 'center',
                }}>
                  <code style={{
                    flex: 1, fontSize: '0.72rem', background: '#0a0a0a',
                    padding: '0.6rem 0.75rem', borderRadius: '2px',
                    border: '1px solid var(--border)', color: 'var(--accent)',
                    wordBreak: 'break-all', display: 'block',
                  }}>
                    {result.url}
                  </code>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    flex: 1, padding: '0.7rem', textAlign: 'center',
                    background: 'var(--accent)', color: 'var(--bg)',
                    fontFamily: 'Syne, sans-serif', fontWeight: 700,
                    fontSize: '0.8rem', letterSpacing: '0.05em',
                    textDecoration: 'none', borderRadius: '2px',
                    display: 'block',
                  }}
                >
                  OPEN IMAGE ↗
                </a>
                <button
                  onClick={() => { navigator.clipboard.writeText(result.url); }}
                  style={{
                    padding: '0.7rem 1rem', background: 'transparent',
                    border: '1px solid var(--border)', color: 'var(--text)',
                    fontFamily: 'DM Mono, monospace', fontSize: '0.75rem',
                    cursor: 'pointer', borderRadius: '2px',
                  }}
                >
                  COPY
                </button>
                <button
                  onClick={reset}
                  style={{
                    padding: '0.7rem 1rem', background: 'transparent',
                    border: '1px solid var(--border)', color: 'var(--muted)',
                    fontFamily: 'DM Mono, monospace', fontSize: '0.75rem',
                    cursor: 'pointer', borderRadius: '2px',
                  }}
                >
                  NEW
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Upload button */}
        {file && !result && (
          <button
            onClick={upload}
            disabled={uploading}
            style={{
              width: '100%', marginTop: '1rem',
              padding: '1rem',
              background: uploading ? 'transparent' : 'var(--accent)',
              border: uploading ? '1px solid var(--accent)' : 'none',
              color: uploading ? 'var(--accent)' : 'var(--bg)',
              fontFamily: 'Syne, sans-serif', fontWeight: 800,
              fontSize: '1rem', letterSpacing: '0.1em',
              cursor: uploading ? 'not-allowed' : 'pointer',
              borderRadius: '2px',
              transition: 'all 0.2s ease',
            }}
          >
            {uploading ? `UPLOADING... ${Math.round(progress)}%` : 'UPLOAD TO BLOB →'}
          </button>
        )}

        {file && !result && (
          <button
            onClick={reset}
            style={{
              width: '100%', marginTop: '0.5rem', padding: '0.6rem',
              background: 'transparent', border: 'none',
              color: 'var(--muted)', fontFamily: 'DM Mono, monospace',
              fontSize: '0.75rem', cursor: 'pointer',
            }}
          >
            clear
          </button>
        )}

        {/* Footer */}
        <div style={{ marginTop: '3rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', color: 'var(--muted)', fontSize: '0.7rem' }}>
          <span>Powered by @vercel/blob</span>
          <span>Next.js · App Router</span>
        </div>
      </div>
    </main>
  );
}
