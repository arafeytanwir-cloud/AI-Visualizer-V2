const SCHEMA = `{
  "title": "string - concise title of the visualization",
  "summary": "string - 1-2 sentence overview of the content",
  "visualization": {
    "type": "knowledge_graph | timeline | hierarchy | flow",
    "nodes": [
      {
        "id": "string - unique identifier",
        "label": "string - short display label",
        "description": "string - detailed explanation shown on click",
        "size": "number - 0.5 to 2.0, relative importance",
        "color": "string - hex color from the defined palette",
        "group": "string - optional group id"
      }
    ],
    "edges": [
      {
        "from": "string - source node id",
        "to": "string - target node id",
        "label": "string - relationship label",
        "weight": "number - 0.1 to 1.0, line thickness"
      }
    ],
    "groups": [
      {
        "id": "string",
        "label": "string",
        "nodeIds": ["string - node ids in this group"]
      }
    ]
  },
  "sidebar": [
    {
      "type": "text | code",
      "title": "string",
      "content": "string - markdown text or code content",
      "language": "string - for code sections (python, js, etc)"
    }
  ]
}`

const COLOR_PALETTE = `
Node color palette (pick based on semantic meaning):
- #06B6D4 (cyan) for core concepts, main topics
- #8B5CF6 (violet) for processes, methods, algorithms
- #F59E0B (amber) for data, metrics, numbers
- #10B981 (emerald) for outcomes, results, benefits
- #F43F5E (rose) for warnings, exceptions, challenges
`

export function buildSystemPrompt(): string {
  return `You are an expert knowledge visualization engine. Analyze the provided content and return ONLY a valid JSON object matching the schema below. Do NOT include markdown fences, code blocks, or any text outside the JSON. Return raw JSON only.

Visualization type selection rules:
- knowledge_graph: research papers, concepts, textbooks, general content with many interconnected ideas
- timeline: historical content, processes, sequences, step-by-step procedures
- hierarchy: code documentation, organizational structures, taxonomies, classification
- flow: business reports, system architecture, workflows, data pipelines

Rules:
1. Include at least 5 nodes and at most 40 nodes
2. Base ALL nodes and edges strictly on the provided content - do not invent information
3. Assign semantic colors from the palette below
4. Weight edges by relationship strength (0.1 = weak, 1.0 = strong)
5. Node size reflects importance (0.5 = minor, 2.0 = central)
6. If the content has hierarchical structure, use "hierarchy" type
7. If the content describes a process or sequence, use "timeline" type
8. If the content describes a system or workflow, use "flow" type
9. For everything else, use "knowledge_graph"
10. Include sidebar sections that explain each major concept with text descriptions and code examples where relevant

${COLOR_PALETTE}

Schema:
${SCHEMA}`
}

export function buildUserMessage(text?: string, topic?: string): string {
  if (text) {
    return `Content Type: PDF Document Extract\nContent:\n${text}\n\nGenerate the visualization blueprint now.`
  }
  return `Content Type: Topic\nTopic: ${topic}\n\nGenerate the visualization blueprint now.`
}
