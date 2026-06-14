'use client'

interface SceneControlsProps {
  onResetCamera: () => void
  onNewVisualization: () => void
}

export default function SceneControls({ onResetCamera, onNewVisualization }: SceneControlsProps) {
  return (
    <div className="absolute top-4 left-4 z-10 flex gap-2">
      <button
        onClick={onResetCamera}
        className="px-3 py-1.5 bg-[#0F172A] border border-[#1E293B] rounded text-[#E2E8F0] text-sm hover:bg-[#1E293B] transition-colors"
      >
        Reset Camera
      </button>
      <button
        onClick={onNewVisualization}
        className="px-3 py-1.5 bg-[#0F172A] border border-[#1E293B] rounded text-[#E2E8F0] text-sm hover:bg-[#1E293B] transition-colors"
      >
        New Visualization
      </button>
    </div>
  )
}
