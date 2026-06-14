'use client'

import { useMemo, useRef, useState } from 'react'
import { Line, Text, Billboard } from '@react-three/drei'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'
import type { Node, Edge, Group } from '@/lib/types'

interface KnowledgeGraphProps {
  nodes: Node[]
  edges: Edge[]
  groups?: Group[]
  selectedNode: Node | null
  onNodeSelect: (node: Node | null) => void
}

interface NodePosition {
  x: number
  y: number
  z: number
}

function forceLayout(nodes: Node[], edges: Edge[]): Map<string, NodePosition> {
  const positions = new Map<string, THREE.Vector3>()
  const velocity = new Map<string, THREE.Vector3>()

  for (const node of nodes) {
    positions.set(node.id, new THREE.Vector3(
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 10
    ))
    velocity.set(node.id, new THREE.Vector3())
  }

  for (let iter = 0; iter < 150; iter++) {
    const posArr = Array.from(positions.entries())
    const velArr = Array.from(velocity.entries())

    for (let i = 0; i < posArr.length; i++) {
      const [idA, posA] = posArr[i]
      const velA = velArr[i][1]

      for (let j = i + 1; j < posArr.length; j++) {
        const [idB, posB] = posArr[j]
        const velB = velArr[j][1]

        const diff = new THREE.Vector3().copy(posA).sub(posB)
        const dist = Math.max(diff.length(), 0.1)
        const force = 50 / (dist * dist)
        diff.normalize().multiplyScalar(force)

        velA.add(diff)
        velB.sub(diff)
      }
    }

    const edgeSpringForce = 0.02
    for (const edge of edges) {
      const posA = positions.get(edge.from)
      const posB = positions.get(edge.to)
      const velA = velocity.get(edge.from)
      const velB = velocity.get(edge.to)
      if (!posA || !posB || !velA || !velB) continue

      const diff = new THREE.Vector3().copy(posB).sub(posA)
      const dist = diff.length()
      const target = 8
      const force = (dist - target) * edgeSpringForce
      diff.normalize().multiplyScalar(force)

      velA.add(diff)
      velB.sub(diff)
    }

    const damping = 0.85
    for (let i = 0; i < posArr.length; i++) {
      const [id, pos] = posArr[i]
      const vel = velArr[i][1]
      vel.multiplyScalar(damping)
      pos.add(vel)

      const radius = 20
      if (pos.length() > radius) {
        pos.normalize().multiplyScalar(radius)
      }
    }
  }

  const result = new Map<string, NodePosition>()
  for (const [id, pos] of positions) {
    result.set(id, { x: pos.x, y: pos.y, z: pos.z })
  }
  return result
}

function GraphNode({
  node,
  position,
  isSelected,
  onSelect,
}: {
  node: Node
  position: NodePosition
  isSelected: boolean
  onSelect: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const meshRef = useRef<THREE.Mesh>(null)

  const { scale, emissiveIntensity } = useSpring({
    scale: isSelected ? 1.5 : hovered ? 1.3 : 1,
    emissiveIntensity: isSelected ? 0.4 : hovered ? 0.25 : 0.15,
    config: { tension: 200, friction: 20 },
  })

  return (
    <group position={[position.x, position.y, position.z]}>
      <animated.mesh
        ref={meshRef}
        scale={scale}
        onClick={(e) => { e.stopPropagation(); onSelect() }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true) }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[node.size * 0.6, 32, 32]} />
        <animated.meshStandardMaterial
          color={node.color}
          emissive={node.color}
          emissiveIntensity={emissiveIntensity}
        />
      </animated.mesh>
      <Billboard>
        <Text
          position={[0, node.size * 0.6 + 0.8, 0]}
          fontSize={0.6}
          color="#E2E8F0"
          anchorX="center"
          anchorY="bottom"
        >
          {node.label}
        </Text>
      </Billboard>
    </group>
  )
}

function GraphEdge({ edge, fromPos, toPos }: { edge: Edge; fromPos: NodePosition; toPos: NodePosition }) {
  const points = useMemo(() => {
    return [
      new THREE.Vector3(fromPos.x, fromPos.y, fromPos.z),
      new THREE.Vector3(toPos.x, toPos.y, toPos.z),
    ]
  }, [fromPos, toPos])

  return (
    <Line
      points={points}
      color="#334155"
      lineWidth={edge.weight * 2}
      transparent
      opacity={0.6}
    />
  )
}

function GroupIndicator({ group, positions }: { group: Group; positions: Map<string, NodePosition> }) {
  const center = useMemo(() => {
    const avg = new THREE.Vector3()
    let count = 0
    for (const nodeId of group.nodeIds) {
      const pos = positions.get(nodeId)
      if (pos) {
        avg.add(new THREE.Vector3(pos.x, pos.y, pos.z))
        count++
      }
    }
    if (count > 0) avg.divideScalar(count)
    return avg
  }, [group, positions])

  return (
    <mesh position={center}>
      <sphereGeometry args={[8, 32, 32]} />
      <meshStandardMaterial
        color="#334155"
        transparent
        opacity={0.08}
        wireframe
      />
    </mesh>
  )
}

export default function KnowledgeGraph({ nodes, edges, groups, selectedNode, onNodeSelect }: KnowledgeGraphProps) {
  const positions = useMemo(() => forceLayout(nodes, edges), [nodes, edges])
  const startTime = useRef(Date.now())

  const nodePositions = useMemo(() => {
    const map = new Map<string, NodePosition>()
    for (const node of nodes) {
      map.set(node.id, positions.get(node.id) || { x: 0, y: 0, z: 0 })
    }
    return map
  }, [nodes, positions])

  const edgeList = useMemo(() => {
    return edges.map((edge) => ({
      edge,
      fromPos: nodePositions.get(edge.from),
      toPos: nodePositions.get(edge.to),
    })).filter((e) => e.fromPos && e.toPos)
  }, [edges, nodePositions])

  return (
    <>
      {nodes.map((node) => {
        const pos = nodePositions.get(node.id)
        if (!pos) return null
        return (
          <GraphNode
            key={node.id}
            node={node}
            position={pos}
            isSelected={selectedNode?.id === node.id}
            onSelect={() => onNodeSelect(node)}
          />
        )
      })}

      {edgeList.map((e, i) => (
        <GraphEdge key={`edge-${i}`} edge={e.edge} fromPos={e.fromPos!} toPos={e.toPos!} />
      ))}

      {groups?.map((group) => (
        <GroupIndicator key={group.id} group={group} positions={nodePositions} />
      ))}
    </>
  )
}
