"use client";

import dynamic from "next/dynamic";
import { useVisualization } from "@/hooks/useVisualization";
import { useNodeSelection } from "@/hooks/useNodeSelection";
import UploadForm from "@/components/landing/UploadForm";
import LessonSidebar from "@/components/sidebar/LessonSidebar";

const VisualizationCanvas = dynamic(
  () => import("@/components/visualization/VisualizationCanvas"),
  { ssr: false },
);

export default function Home() {
  const { blueprint, loading, error, phase, generate, reset } =
    useVisualization();
  const { selectedNode, setSelectedNode, clearSelection } = useNodeSelection();

  return (
    <div className="flex h-screen bg-[#050810] overflow-hidden">
      {/* Landing — hidden when blueprint exists */}
      {!blueprint && (
        <div className="flex flex-col w-full items-center justify-center p-4">
          <div className="w-full max-w-2xl">
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-[#06B6D4] mb-3 font-mono">
                AI Visualizer
              </h1>
              <p className="text-[#64748B] text-lg">
                Upload a PDF or type a topic — AI builds an interactive 3D
                visualization
              </p>
            </div>
            <UploadForm
              onGenerate={generate}
              loading={loading}
              error={error}
              phase={phase}
            />
          </div>
        </div>
      )}

      {/* Canvas — mounted once, never remounts */}
      <div className={`flex-1 relative ${!blueprint ? "hidden" : ""}`}>
        <div className="absolute inset-0">
          {blueprint && (
            <VisualizationCanvas
              blueprint={blueprint}
              selectedNode={selectedNode}
              onNodeSelect={setSelectedNode}
              onReset={reset}
            />
          )}
        </div>
      </div>

      {/* Sidebar — only when blueprint exists */}
      {blueprint && (
        <LessonSidebar
          blueprint={blueprint}
          selectedNode={selectedNode}
          onNodeSelect={setSelectedNode}
        />
      )}
    </div>
  );
}
