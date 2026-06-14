'use client'

interface TextSectionProps {
  title: string
  content: string
  active: boolean
}

export default function TextSection({ title, content, active }: TextSectionProps) {
  return (
    <div
      className={`p-4 rounded-lg border-l-2 transition-all ${
        active
          ? 'border-[#06B6D4] bg-[#0F172A] shadow-[0_0_12px_rgba(6,182,212,0.15)]'
          : 'border-[#1E293B] bg-[#0A0F1C]'
      }`}
    >
      <h3 className="text-[#E2E8F0] font-semibold text-sm mb-2">{title}</h3>
      <p className="text-[#94A3B8] text-xs leading-relaxed whitespace-pre-wrap">{content}</p>
    </div>
  )
}
