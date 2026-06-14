'use client'

import { useState, useCallback } from 'react'
import type { Node } from '@/lib/types'

interface UseNodeSelectionReturn {
  selectedNode: Node | null
  setSelectedNode: (node: Node | null) => void
  clearSelection: () => void
}

export function useNodeSelection(): UseNodeSelectionReturn {
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)

  const clearSelection = useCallback(() => {
    setSelectedNode(null)
  }, [])

  return { selectedNode, setSelectedNode, clearSelection }
}
