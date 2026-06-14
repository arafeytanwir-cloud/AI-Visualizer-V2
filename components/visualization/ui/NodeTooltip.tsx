'use client'

import { Html } from '@react-three/drei'
import type { Node } from '@/lib/types'

interface NodeTooltipProps {
  node: Node
  position: [number, number, number]
}

export default function NodeTooltip({ node, position }: NodeTooltipProps) {
  return (
    <Html position={position} center style={{ pointerEvents: 'none' }}>
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-lg p-4 max-w-xs shadow-xl">
        <h3 className="text-[#06B6D4] font-semibold text-sm mb-1">{node.label}</h3>
        <p className="text-[#E2E8F0] text-xs leading-relaxed">{node.description}</p>
      </div>
    </Html>
  )
}
