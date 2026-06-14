'use client'

import { useRef, useEffect, useState } from 'react'
import type { Blueprint, Node } from '@/lib/types'
import TextSection from './TextSection'
import CodeSection from './CodeSection'

interface LessonSidebarProps {
  blueprint: Blueprint
  selectedNode: Node | null
  onNodeSelect: (node: Node | null) => void
}

export default function LessonSidebar({ blueprint, selectedNode }: LessonSidebarProps) {
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (selectedNode) {
      const el = sectionRefs.current.get(selectedNode.label)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  }, [selectedNode])

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed bottom-4 right-4 z-50 w-12 h-12 bg-[#06B6D4] rounded-full flex items-center justify-center shadow-lg"
      >
        <svg className="w-6 h-6 text-[#050810]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>

      <div className={`hidden md:block w-[380px] h-full bg-[#0A0F1C] border-l border-[#1E293B] overflow-y-auto flex-shrink-0`}>
        <SidebarContent blueprint={blueprint} selectedNode={selectedNode} sectionRefs={sectionRefs} />
      </div>

      {isOpen && (
        <div className="md:hidden fixed inset-0 z-40" onClick={() => setIsOpen(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <div
            className="absolute bottom-0 left-0 right-0 max-h-[70vh] bg-[#0A0F1C] border-t border-[#1E293B] rounded-t-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 bg-[#1E293B] rounded-full" />
            </div>
            <SidebarContent blueprint={blueprint} selectedNode={selectedNode} sectionRefs={sectionRefs} />
          </div>
        </div>
      )}
    </>
  )
}

function SidebarContent({
  blueprint,
  selectedNode,
  sectionRefs,
}: {
  blueprint: Blueprint
  selectedNode: Node | null
  sectionRefs: React.MutableRefObject<Map<string, HTMLDivElement>>
}) {
  return (
    <>
      <div className="p-6 border-b border-[#1E293B]">
        <h2 className="text-[#06B6D4] text-lg font-semibold mb-2">{blueprint.title}</h2>
        <p className="text-[#94A3B8] text-sm leading-relaxed">{blueprint.summary}</p>
      </div>

      <div className="p-4 space-y-4">
        {blueprint.sidebar.map((section, i) => {
          const active = selectedNode !== null && section.title.toLowerCase().includes(selectedNode.label.toLowerCase())

          if (section.type === 'code') {
            return (
              <div
                key={i}
                ref={(el) => { if (el) sectionRefs.current.set(section.title, el) }}
              >
                <CodeSection
                  title={section.title}
                  content={section.content}
                  language={section.language || 'text'}
                  active={active}
                />
              </div>
            )
          }

          return (
            <div
              key={i}
              ref={(el) => { if (el) sectionRefs.current.set(section.title, el) }}
            >
              <TextSection
                title={section.title}
                content={section.content}
                active={active}
              />
            </div>
          )
        })}
      </div>
    </>
  )
}
