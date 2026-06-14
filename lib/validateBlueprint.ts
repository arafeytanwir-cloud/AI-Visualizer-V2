import type { Blueprint } from './types'

export function validateBlueprint(raw: string): Blueprint {
  let cleaned = raw.trim()

  const jsonMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (jsonMatch) {
    cleaned = jsonMatch[1].trim()
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    throw new Error('Failed to parse Gemini response as JSON')
  }

  const bp = parsed as Record<string, unknown>

  if (typeof bp.title !== 'string' || !bp.title) {
    throw new Error('Blueprint missing required field: title')
  }
  if (typeof bp.summary !== 'string' || !bp.summary) {
    throw new Error('Blueprint missing required field: summary')
  }

  const vis = bp.visualization as Record<string, unknown> | undefined
  if (!vis || typeof vis !== 'object') {
    throw new Error('Blueprint missing required field: visualization')
  }

  const validTypes = ['knowledge_graph', 'timeline', 'hierarchy', 'flow']
  if (!validTypes.includes(vis.type as string)) {
    throw new Error(`Invalid visualization type: ${vis.type}. Must be one of: ${validTypes.join(', ')}`)
  }

  const nodes = vis.nodes as Array<Record<string, unknown>> | undefined
  if (!Array.isArray(nodes) || nodes.length < 5) {
    throw new Error(`Visualization must have at least 5 nodes, got ${nodes?.length ?? 0}`)
  }
  if (nodes.length > 40) {
    throw new Error(`Visualization must have at most 40 nodes, got ${nodes.length}`)
  }

  const nodeIds = new Set<string>()
  for (const node of nodes) {
    if (typeof node.id !== 'string' || !node.id) {
      throw new Error('Each node must have a non-empty string id')
    }
    if (typeof node.label !== 'string' || !node.label) {
      throw new Error(`Node ${node.id} missing required field: label`)
    }
    if (typeof node.description !== 'string') {
      throw new Error(`Node ${node.id} missing required field: description`)
    }
    if (typeof node.size !== 'number' || node.size < 0.5 || node.size > 2.0) {
      throw new Error(`Node ${node.id} size must be between 0.5 and 2.0`)
    }
    if (typeof node.color !== 'string') {
      throw new Error(`Node ${node.id} missing required field: color`)
    }
    nodeIds.add(node.id as string)
  }

  const edges = vis.edges as Array<Record<string, unknown>> | undefined
  if (!Array.isArray(edges)) {
    throw new Error('Visualization missing required field: edges')
  }

  for (const edge of edges) {
    if (typeof edge.from !== 'string' || typeof edge.to !== 'string') {
      throw new Error('Each edge must have from and to string fields')
    }
    if (!nodeIds.has(edge.from as string)) {
      throw new Error(`Edge references non-existent node: ${edge.from}`)
    }
    if (!nodeIds.has(edge.to as string)) {
      throw new Error(`Edge references non-existent node: ${edge.to}`)
    }
    if (typeof edge.weight !== 'number' || edge.weight < 0.1 || edge.weight > 1.0) {
      throw new Error(`Edge ${edge.from}->${edge.to} weight must be between 0.1 and 1.0`)
    }
  }

  return parsed as Blueprint
}
