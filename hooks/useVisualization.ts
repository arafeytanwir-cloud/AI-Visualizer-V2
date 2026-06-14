'use client'

import { useState, useCallback } from 'react'
import type { Blueprint } from '@/lib/types'

interface UseVisualizationReturn {
  blueprint: Blueprint | null
  loading: boolean
  error: string | null
  phase: string
  generate: (input: { file?: File; topic?: string }) => Promise<void>
  reset: () => void
}

export function useVisualization(): UseVisualizationReturn {
  const [blueprint, setBlueprint] = useState<Blueprint | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [phase, setPhase] = useState('')

  const generate = useCallback(async (input: { file?: File; topic?: string }) => {
    setLoading(true)
    setError(null)
    // setBlueprint(null)

    try {
      let text: string | undefined

      if (input.file) {
        setPhase('Reading your document...')
        const formData = new FormData()
        formData.append('file', input.file)

        const extractRes = await fetch('/api/extract', {
          method: 'POST',
          body: formData,
        })

        if (!extractRes.ok) {
          const errData = await extractRes.json()
          throw new Error(errData.error || 'Failed to extract text from PDF')
        }

        const extractData = await extractRes.json()
        text = extractData.text
      }

      setPhase('Building visualization...')
      const visRes = await fetch('/api/visualize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text || undefined,
          topic: input.topic || undefined,
        }),
      })

      if (!visRes.ok) {
        const errData = await visRes.json()
        throw new Error(errData.error || 'Failed to generate visualization')
      }

      const blueprintData: Blueprint = await visRes.json()
      setBlueprint(blueprintData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
      setPhase('')
    }
  }, [])

  const reset = useCallback(() => {
    setBlueprint(null)
    setLoading(false)
    setError(null)
    setPhase('')
  }, [])

  return { blueprint, loading, error, phase, generate, reset }
}
