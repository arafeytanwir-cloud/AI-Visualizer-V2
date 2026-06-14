'use client'

import { useState, useRef, useCallback } from 'react'

interface UploadFormProps {
  onGenerate: (input: { file?: File; topic?: string }) => Promise<void>
  loading: boolean
  error: string | null
  phase: string
}

export default function UploadForm({ onGenerate, loading, error, phase }: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null)
  const [topic, setTopic] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile)
      setTopic('')
    }
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setTopic('')
    }
  }, [])

  const handleSubmit = useCallback(async () => {
    if (file) {
      await onGenerate({ file })
    } else if (topic.trim()) {
      await onGenerate({ topic: topic.trim() })
    }
  }, [file, topic, onGenerate])

  const canSubmit = (file !== null || topic.trim() !== '') && !loading

  return (
    <div className="space-y-6">
      <div
        className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer
          ${dragOver ? 'border-[#06B6D4] bg-[#06B6D4]/5' : 'border-[#1E293B] hover:border-[#334155]'}
          ${file ? 'bg-[#0F172A] border-[#06B6D4]/50' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleFileDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={handleFileSelect}
        />
        {file ? (
          <div className="space-y-2">
            <div className="text-[#06B6D4] text-lg font-medium">{file.name}</div>
            <div className="text-[#64748B] text-sm">
              {(file.size / 1024 / 1024).toFixed(1)} MB
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); setFile(null) }}
              className="text-[#F43F5E] text-sm hover:underline"
            >
              Remove
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-[#64748B] text-4xl">+</div>
            <div className="text-[#E2E8F0] font-medium">Drop PDF here or click to browse</div>
            <div className="text-[#64748B] text-sm">Maximum file size: 10MB</div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-[#1E293B]" />
        <span className="text-[#64748B] text-sm">or</span>
        <div className="flex-1 h-px bg-[#1E293B]" />
      </div>

      <input
        type="text"
        value={topic}
        onChange={(e) => { setTopic(e.target.value); setFile(null) }}
        placeholder="Type a topic to visualize..."
        className="w-full px-4 py-3 bg-[#0A0F1C] border border-[#1E293B] rounded-lg text-[#E2E8F0] placeholder-[#64748B] focus:outline-none focus:border-[#06B6D4] transition-colors"
        disabled={loading}
      />

      {error && (
        <div className="p-4 bg-[#F43F5E]/10 border border-[#F43F5E]/30 rounded-lg text-[#F43F5E] text-sm">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex items-center gap-3 text-[#64748B]">
          <div className="w-5 h-5 border-2 border-[#06B6D4] border-t-transparent rounded-full animate-spin" />
          <span>{phase || 'Processing...'}</span>
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className={`w-full py-3 rounded-lg font-medium transition-colors
          ${canSubmit
            ? 'bg-[#06B6D4] text-[#050810] hover:bg-[#06B6D4]/90'
            : 'bg-[#1E293B] text-[#64748B] cursor-not-allowed'
          }`}
      >
        Generate Visualization
      </button>
    </div>
  )
}
