'use client'

import { useMemo } from 'react'
import { Text, Billboard } from '@react-three/drei'
import * as THREE from 'three'
import type { Node, Edge } from '@/lib/types'

interface HierarchySceneProps {
  nodes: Node[]
  edges: Edge[]
  selectedNode: Node | null
  onNodeSelect: (node: Node | null) => void
}

interface TreeNode {
  node: Node
  x: number
  y: number
  children: TreeNode[]
}

function buildTree(nodes: Node[], edges: Edge[]): TreeNode | null {
  const nodeMap = new Map<string, Node>()
  for (const n of nodes) nodeMap.set(n.id, n)

  const childrenMap = new Map<string, string[]>()
  const parentMap = new Map<string, string>()
  for (const edge of edges) {
    if (!childrenMap.has(edge.from)) childrenMap.set(edge.from, [])
    childrenMap.get(edge.from)!.push(edge.to)
    parentMap.set(edge.to, edge.from)
  }

  const rootId = nodes.find((n) => !parentMap.has(n.id))?.id || nodes[0]?.id
  if (!rootId) return null

  function layout(nodeId: string, depth: number, offset: number): { tree: TreeNode; width: number } {
    const node = nodeMap.get(nodeId)!
    const children = childrenMap.get(nodeId) || []
    const childLayouts = children.map((childId, i) => layout(childId, depth + 1, i))

    const totalWidth = childLayouts.reduce((sum, c) => sum + c.width, 0) || 1
    let xOffset = -totalWidth / 2

    const childNodes: TreeNode[] = childLayouts.map((c) => {
      const tn = c.tree
      tn.x = xOffset + c.width / 2
      tn.y = -(depth + 1) * 6
      xOffset += c.width
      return tn
    })

    return {
      tree: { node, x: 0, y: -depth * 6, children: childNodes },
      width: totalWidth,
    }
  }

  const result = layout(rootId, 0, 0)
  return result.tree
}

function flattenTree(node: TreeNode): TreeNode[] {
  return [node, ...node.children.flatMap(flattenTree)]
}

function CylinderEdge({ from, to }: { from: THREE.Vector3; to: THREE.Vector3 }) {
  const mid = new THREE.Vector3().copy(from).add(to).multiplyScalar(0.5)
  const direction = new THREE.Vector3().copy(to).sub(from)
  const length = direction.length()
  direction.normalize()

  return (
    <mesh position={mid} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction)}>
      <cylinderGeometry args={[0.05, 0.05, length, 8]} />
      <meshStandardMaterial color="#334155" transparent opacity={0.5} />
    </mesh>
  )
}

export default function HierarchyScene({ nodes, edges, selectedNode, onNodeSelect }: HierarchySceneProps) {
  const flatNodes = useMemo(() => {
    const tree = buildTree(nodes, edges)
    if (!tree) return []
    return flattenTree(tree)
  }, [nodes, edges])

  const cylinders = useMemo(() => {
    const result: Array<{ from: THREE.Vector3; to: THREE.Vector3 }> = []
    function walk(node: TreeNode) {
      for (const child of node.children) {
        result.push({
          from: new THREE.Vector3(node.x, node.y, 0),
          to: new THREE.Vector3(child.x, child.y, 0),
        })
        walk(child)
      }
    }
    if (flatNodes.length > 0) walk(flatNodes[0])
    return result
  }, [flatNodes])

  return (
    <>
      {cylinders.map((c, i) => (
        <CylinderEdge key={i} from={c.from} to={c.to} />
      ))}
      {flatNodes.map((tn) => (
        <group key={tn.node.id} position={[tn.x, tn.y, 0]}>
          <mesh
            onClick={(e) => { e.stopPropagation(); onNodeSelect(tn.node) }}
          >
            <sphereGeometry args={[tn.node.size * 0.6, 32, 32]} />
            <meshStandardMaterial
              color={tn.node.color}
              emissive={tn.node.color}
              emissiveIntensity={selectedNode?.id === tn.node.id ? 0.8 : 0.3}
            />
          </mesh>
          <Billboard>
            <Text
              position={[0, tn.node.size * 0.6 + 0.8, 0]}
              fontSize={0.5}
              color="#E2E8F0"
              anchorX="center"
              anchorY="bottom"
            >
              {tn.node.label}
            </Text>
          </Billboard>
        </group>
      ))}
    </>
  )
}
