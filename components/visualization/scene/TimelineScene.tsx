'use client'

import { useMemo, useEffect, useRef } from 'react'
import { Text, Billboard } from '@react-three/drei'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Node, Edge } from '@/lib/types'

interface TimelineSceneProps {
  nodes: Node[]
  edges: Edge[]
  selectedNode: Node | null
  onNodeSelect: (node: Node | null) => void
}

export default function TimelineScene({ nodes, selectedNode, onNodeSelect }: TimelineSceneProps) {
  const { camera } = useThree()
  const targetRef = useRef(0)
  const currentIndexRef = useRef(0)

  const nodePositions = useMemo(() => {
    return nodes.map((node, i) => ({
      node,
      position: new THREE.Vector3(0, 0, i * -12),
    }))
  }, [nodes])

  useEffect(() => {
    camera.position.set(0, 5, 15)
    camera.lookAt(0, 0, 0)
  }, [camera])

  useFrame(() => {
    if (nodePositions.length === 0) return
    const total = nodePositions.length
    const target = (Date.now() / 4000) % total
    currentIndexRef.current = target
    const pos = nodePositions[Math.floor(target)].position
    camera.position.lerp(new THREE.Vector3(0, 2, pos.z + 12), 0.02)
    camera.lookAt(0, 0, pos.z)
  })

  return (
    <>
      {nodePositions.map(({ node, position }, i) => (
        <group key={node.id} position={position}>
          <mesh
            onClick={(e) => { e.stopPropagation(); onNodeSelect(node) }}
          >
            <sphereGeometry args={[node.size * 0.8, 32, 32]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.color}
              emissiveIntensity={selectedNode?.id === node.id ? 0.8 : 0.3}
            />
          </mesh>
          <Billboard>
            <Text
              position={[0, 1.5, 0]}
              fontSize={0.6}
              color="#E2E8F0"
              anchorX="center"
              anchorY="bottom"
            >
              {node.label}
            </Text>
          </Billboard>
        </group>
      ))}
    </>
  )
}
