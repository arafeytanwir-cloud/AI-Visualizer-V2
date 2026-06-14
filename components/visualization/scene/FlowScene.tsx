'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line, Text, Billboard } from '@react-three/drei'
import * as THREE from 'three'
import type { Node, Edge } from '@/lib/types'

interface FlowSceneProps {
  nodes: Node[]
  edges: Edge[]
  selectedNode: Node | null
  onNodeSelect: (node: Node | null) => void
}

function topoSort(nodes: Node[], edges: Edge[]): string[] {
  const inDegree = new Map<string, number>()
  const adj = new Map<string, string[]>()

  for (const n of nodes) {
    inDegree.set(n.id, 0)
    adj.set(n.id, [])
  }
  for (const e of edges) {
    adj.get(e.from)?.push(e.to)
    inDegree.set(e.to, (inDegree.get(e.to) || 0) + 1)
  }

  const queue: string[] = []
  for (const [id, deg] of inDegree) {
    if (deg === 0) queue.push(id)
  }

  const result: string[] = []
  while (queue.length > 0) {
    const id = queue.shift()!
    result.push(id)
    for (const neighbor of adj.get(id) || []) {
      const newDeg = (inDegree.get(neighbor) || 1) - 1
      inDegree.set(neighbor, newDeg)
      if (newDeg === 0) queue.push(neighbor)
    }
  }
  return result
}

export default function FlowScene({ nodes, edges, selectedNode, onNodeSelect }: FlowSceneProps) {
  const sorted = useMemo(() => topoSort(nodes, edges), [nodes, edges])
  const particleRefs = useRef<Map<string, number>>(new Map())

  const layout = useMemo(() => {
    const map = new Map<string, THREE.Vector3>()
    const nodeMap = new Map<string, Node>()
    for (const n of nodes) nodeMap.set(n.id, n)

    const cols = 4
    sorted.forEach((id, i) => {
      const col = Math.floor(i / cols)
      const row = i % cols
      const totalRows = Math.ceil(sorted.length / cols)
      map.set(id, new THREE.Vector3(
        col * 10,
        (row - (totalRows - 1) / 2) * 4,
        0
      ))
    })
    return map
  }, [sorted])

  const edgeData = useMemo(() => {
    return edges.map((e) => ({
      edge: e,
      from: layout.get(e.from),
      to: layout.get(e.to),
    })).filter((e) => e.from && e.to)
  }, [edges, layout])

  const particles = useMemo(() => {
    return edgeData.map((e, i) => {
      if (!particleRefs.current.has(`p-${i}`)) {
        particleRefs.current.set(`p-${i}`, Math.random())
      }
      return { edgeIdx: i, progress: particleRefs.current.get(`p-${i}`)! }
    })
  }, [edgeData])

  useFrame((_, delta) => {
    for (const p of particles) {
      p.progress += delta * 0.3
      if (p.progress > 1) p.progress = 0
      particleRefs.current.set(`p-${p.edgeIdx}`, p.progress)
    }
  })

  return (
    <>
      {edgeData.map((e, i) => (
        <Line
          key={`edge-${i}`}
          points={[e.from!, e.to!]}
          color="#334155"
          lineWidth={e.edge.weight * 2}
          transparent
          opacity={0.4}
        />
      ))}

      {particles.map((p) => {
        const edge = edgeData[p.edgeIdx]
        if (!edge.from || !edge.to) return null
        const pos = new THREE.Vector3().copy(edge.from).lerp(edge.to, p.progress)
        return (
          <mesh key={`p-${p.edgeIdx}`} position={pos}>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshStandardMaterial color="#06B6D4" emissive="#06B6D4" emissiveIntensity={0.5} />
          </mesh>
        )
      })}

      {Array.from(layout.entries()).map(([id, pos]) => {
        const node = nodes.find((n) => n.id === id)
        if (!node) return null
        return (
          <group key={id} position={pos}>
            <mesh
              onClick={(e) => { e.stopPropagation(); onNodeSelect(node) }}
            >
              <boxGeometry args={[node.size * 1.2, node.size * 1.2, node.size * 1.2]} />
              <meshStandardMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={selectedNode?.id === node.id ? 0.8 : 0.2}
              />
            </mesh>
            <Billboard>
              <Text
                position={[0, -1.2, 0]}
                fontSize={0.4}
                color="#E2E8F0"
                anchorX="center"
                anchorY="top"
              >
                {node.label}
              </Text>
            </Billboard>
          </group>
        )
      })}
    </>
  )
}
