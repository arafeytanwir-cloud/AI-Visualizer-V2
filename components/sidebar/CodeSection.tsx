'use client'

import { useState, useCallback } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface CodeSectionProps {
  title: string
  content: string
  language: string
  active: boolean
}

export default function CodeSection({ title, content, language, active }: CodeSectionProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [content])

  return (
    <div
      className={`rounded-lg overflow-hidden border transition-all ${
        active ? 'border-[#06B6D4] shadow-[0_0_12px_rgba(6,182,212,0.15)]' : 'border-[#1E293B]'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-2 bg-[#0F172A] border-b border-[#1E293B]">
        <span className="text-[#64748B] text-xs font-mono">{title}</span>
        <div className="flex items-center gap-2">
          <span className="text-[#64748B] text-xs bg-[#1E293B] px-2 py-0.5 rounded">{language}</span>
          <button
            onClick={handleCopy}
            className="text-[#64748B] hover:text-[#E2E8F0] text-xs transition-colors"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={oneDark}
        customStyle={{ margin: 0, borderRadius: 0, fontSize: '12px' }}
        showLineNumbers
      >
        {content}
      </SyntaxHighlighter>
    </div>
  )
}
