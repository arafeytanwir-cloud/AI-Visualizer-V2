'use client'

import { useRef, useCallback } from 'react'
import { Canvas, type RootState } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import type { Blueprint, Node } from '@/lib/types'
import KnowledgeGraph from './scene/KnowledgeGraph'
import TimelineScene from './scene/TimelineScene'
import HierarchyScene from './scene/HierarchyScene'
import FlowScene from './scene/FlowScene'
import SceneControls from './ui/SceneControls'
import NodeTooltip from './ui/NodeTooltip'

interface VisualizationCanvasProps {
  blueprint: Blueprint
  selectedNode: Node | null
  onNodeSelect: (node: Node | null) => void
  onReset: () => void
}

function handleContextLost(event: Event) {
  event.preventDefault()
}

function handleContextRestored() {
  window.location.reload()
}

export default function VisualizationCanvas({
  blueprint,
  selectedNode,
  onNodeSelect,
  onReset,
}: VisualizationCanvasProps) {
  const { visualization } = blueprint
  const controlsRef = useRef<any>(null)

  const handleNodeSelect = (node: Node | null) => {
    onNodeSelect(node)
  }

  const resetCamera = useCallback(() => {
    if (controlsRef.current) {
      controlsRef.current.object.position.set(0, 0, 40)
      controlsRef.current.target.set(0, 0, 0)
      controlsRef.current.update()
    }
  }, [])

  const onCanvasCreated = useCallback((state: RootState) => {
    const canvas = state.gl.domElement
    canvas.addEventListener('webglcontextlost', handleContextLost)
    canvas.addEventListener('webglcontextrestored', handleContextRestored)
    state.gl.setClearColor('#050810')
  }, [])

  const renderScene = () => {
    switch (visualization.type) {
      case 'timeline':
        return (
          <TimelineScene
            nodes={visualization.nodes}
            edges={visualization.edges}
            selectedNode={selectedNode}
            onNodeSelect={handleNodeSelect}
          />
        )
      case 'hierarchy':
        return (
          <HierarchyScene
            nodes={visualization.nodes}
            edges={visualization.edges}
            selectedNode={selectedNode}
            onNodeSelect={handleNodeSelect}
          />
        )
      case 'flow':
        return (
          <FlowScene
            nodes={visualization.nodes}
            edges={visualization.edges}
            selectedNode={selectedNode}
            onNodeSelect={handleNodeSelect}
          />
        )
      case 'knowledge_graph':
      default:
        return (
          <KnowledgeGraph
            nodes={visualization.nodes}
            edges={visualization.edges}
            groups={visualization.groups}
            selectedNode={selectedNode}
            onNodeSelect={handleNodeSelect}
          />
        )
    }
  }

  return (
    <div className="w-full h-full relative">
      <SceneControls onResetCamera={resetCamera} onNewVisualization={onReset} />
      <Canvas
        camera={{ position: [0, 0, 40], fov: 60 }}
        onPointerMissed={() => handleNodeSelect(null)}
        onCreated={onCanvasCreated}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.05}
        />
        <EffectComposer>
          <Bloom
            luminanceThreshold={0.6}
            intensity={0.4}
            mipmapBlur
          />
        </EffectComposer>
        {renderScene()}
        {selectedNode && (
          <NodeTooltip
            node={selectedNode}
            position={[0, selectedNode.size * 0.6 + 2.5, 0]}
          />
        )}
      </Canvas>
    </div>
  )
}
