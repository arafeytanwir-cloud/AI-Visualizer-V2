export interface Node {
  id: string
  label: string
  description: string
  size: number
  color: string
  group?: string
}

export interface Edge {
  from: string
  to: string
  label: string
  weight: number
}

export interface Group {
  id: string
  label: string
  nodeIds: string[]
}

export interface VisualizationObject {
  type: 'knowledge_graph' | 'timeline' | 'hierarchy' | 'flow'
  nodes: Node[]
  edges: Edge[]
  groups: Group[]
}

export interface SidebarSection {
  type: 'text' | 'code'
  title: string
  content: string
  language?: string
}

export interface Blueprint {
  title: string
  summary: string
  visualization: VisualizationObject
  sidebar: SidebarSection[]
}
