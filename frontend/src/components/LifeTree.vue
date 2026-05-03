<template>
  <div class="apple-card p-6 overflow-hidden">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-apple-dark">人生树</h2>
      <div class="flex items-center gap-2">
        <button 
          @click="zoomOut"
          class="w-8 h-8 rounded-lg bg-apple-gray flex items-center justify-center hover:bg-gray-200 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
          </svg>
        </button>
        <span class="text-sm text-apple-medium w-12 text-center">{{ Math.round(scale * 100) }}%</span>
        <button 
          @click="zoomIn"
          class="w-8 h-8 rounded-lg bg-apple-gray flex items-center justify-center hover:bg-gray-200 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>
    </div>
    
    <div 
      ref="containerRef"
      class="relative w-full bg-apple-gray rounded-apple overflow-hidden cursor-grab active:cursor-grabbing"
      :style="{ height: '500px' }"
      @mousedown="startDrag"
      @mousemove="onDrag"
      @mouseup="endDrag"
      @mouseleave="endDrag"
      @wheel="onWheel"
    >
      <svg 
        ref="svgRef"
        :width="svgWidth" 
        :height="svgHeight"
        class="absolute"
        :style="{ 
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          transformOrigin: 'top left',
          transition: isDragging ? 'none' : 'transform 0.2s ease-out'
        }"
      >
        <defs>
          <marker 
            id="arrowhead" 
            markerWidth="10" 
            markerHeight="7" 
            refX="9" 
            refY="3.5" 
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#86868B" />
          </marker>
          <marker 
            id="arrowhead-current" 
            markerWidth="10" 
            markerHeight="7" 
            refX="9" 
            refY="3.5" 
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#007AFF" />
          </marker>
          <marker 
            id="arrowhead-unselected" 
            markerWidth="10" 
            markerHeight="7" 
            refX="9" 
            refY="3.5" 
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#D1D1D6" />
          </marker>
          
          <filter id="node-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.15"/>
          </filter>
          
          <filter id="node-shadow-active" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" flood-opacity="0.25"/>
          </filter>
        </defs>

        <template v-if="lifeStore.tree && nodesWithPositions.length > 0">
          <g class="edges">
            <template v-for="edge in edges" :key="edge.id">
              <path
                :d="edge.path"
                :stroke="edge.strokeColor"
                :stroke-width="edge.strokeWidth"
                :stroke-dasharray="edge.isCurrent ? 'none' : '6,4'"
                fill="none"
                :marker-end="edge.markerType"
                class="transition-all duration-300"
              />
              <text 
                :x="edge.labelX" 
                :y="edge.labelY"
                :fill="edge.isCurrent ? '#007AFF' : '#86868B'"
                font-size="11"
                text-anchor="middle"
                class="pointer-events-none select-none"
              >
                {{ edge.choiceText }}
              </text>
            </template>
          </g>

          <g class="nodes">
            <template v-for="node in nodesWithPositions" :key="node.id">
              <g 
                :transform="`translate(${node.x}, ${node.y})`"
                @click.stop="handleNodeClick(node)"
                class="cursor-pointer"
              >
                <ellipse
                  :rx="node.rx"
                  :ry="node.ry"
                  :fill="node.fillColor"
                  :stroke="node.strokeColor"
                  :stroke-width="node.strokeWidth"
                  :filter="node.isCurrent ? 'url(#node-shadow-active)' : 'url(#node-shadow)'"
                  class="transition-all duration-300"
                />
                <text
                  text-anchor="middle"
                  dy="0.35em"
                  :fill="node.textColor"
                  :font-weight="node.isCurrent ? '600' : '400'"
                  font-size="13"
                  class="pointer-events-none select-none"
                >
                  {{ displayTitle(node.title) }}
                </text>
                
                <circle
                  v-if="node.isCurrent"
                  :cx="node.rx + 8"
                  :cy="-node.ry + 8"
                  r="8"
                  fill="#007AFF"
                  class="animate-pulse"
                />
                <text
                  v-if="node.isCurrent"
                  :x="node.rx + 8"
                  :y="-node.ry + 12"
                  text-anchor="middle"
                  fill="white"
                  font-size="10"
                  font-weight="bold"
                >
                  ●
                </text>
              </g>
            </template>
          </g>
        </template>

        <g v-else class="empty-state">
          <text 
            :x="svgWidth / 2" 
            :y="svgHeight / 2" 
            text-anchor="middle" 
            fill="#86868B"
            font-size="14"
          >
            正在加载人生树...
          </text>
        </g>
      </svg>

      <div class="absolute bottom-4 left-4 flex gap-4 text-xs text-apple-medium">
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-apple-blue"></div>
          <span>当前节点</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full border-2 border-apple-blue bg-white"></div>
          <span>当前路径</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-gray-300"></div>
          <span>未选择路径</span>
        </div>
      </div>

      <div class="absolute top-4 left-4 text-xs text-apple-medium">
        鼠标拖拽移动 · 滚轮缩放 · 点击节点查看详情
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useLifeStore } from '../stores/lifeStore'

const lifeStore = useLifeStore()

const containerRef = ref(null)
const svgRef = ref(null)

const scale = ref(1)
const offset = ref({ x: 50, y: 50 })
const isDragging = ref(false)
const lastPosition = ref({ x: 0, y: 0 })

const svgWidth = ref(800)
const svgHeight = ref(600)

const NODE_WIDTH = 120
const NODE_HEIGHT = 50
const LEVEL_SPACING = 100
const SIBLING_SPACING = 20

const nodesWithPositions = computed(() => {
  if (!lifeStore.tree) return []
  
  const nodes = []
  const positions = new Map()
  
  function calculateLayout(node, level = 0, siblingIndex = 0, totalSiblings = 1) {
    const subtreeWidth = getSubtreeWidth(node)
    
    const x = calculateX(node, level, siblingIndex, totalSiblings)
    const y = 50 + level * LEVEL_SPACING
    
    positions.set(node.id, { x, y, level })
    nodes.push({ ...node, x, y })
    
    if (node.children && node.children.length > 0) {
      node.children.forEach((child, index) => {
        calculateLayout(child, level + 1, index, node.children.length)
      })
    }
  }
  
  function getSubtreeWidth(node) {
    if (!node.children || node.children.length === 0) {
      return NODE_WIDTH
    }
    
    let totalWidth = 0
    node.children.forEach((child, index) => {
      totalWidth += getSubtreeWidth(child)
      if (index < node.children.length - 1) {
        totalWidth += SIBLING_SPACING
      }
    })
    
    return Math.max(totalWidth, NODE_WIDTH)
  }
  
  function calculateX(node, level, siblingIndex, totalSiblings) {
    const parentX = 400
    
    if (level === 0) {
      return parentX
    }
    
    const parentNode = findParent(lifeStore.tree, node.id)
    if (!parentNode) return parentX
    
    const subtreeWidths = parentNode.children.map(getSubtreeWidth)
    const totalSubtreeWidth = subtreeWidths.reduce((a, b) => a + b, 0) + 
                              SIBLING_SPACING * (parentNode.children.length - 1)
    
    let offsetX = -totalSubtreeWidth / 2
    for (let i = 0; i < siblingIndex; i++) {
      offsetX += subtreeWidths[i] + SIBLING_SPACING
    }
    offsetX += subtreeWidths[siblingIndex] / 2
    
    return parentX + offsetX
  }
  
  function findParent(root, nodeId, parent = null) {
    if (root.id === nodeId) return parent
    if (root.children) {
      for (const child of root.children) {
        const found = findParent(child, nodeId, root)
        if (found) return found
      }
    }
    return null
  }
  
  calculateLayout(lifeStore.tree)
  
  let maxX = 0
  let maxY = 0
  
  nodes.forEach(node => {
    maxX = Math.max(maxX, node.x + NODE_WIDTH / 2 + 50)
    maxY = Math.max(maxY, node.y + NODE_HEIGHT / 2 + 50)
  })
  
  svgWidth.value = Math.max(800, maxX)
  svgHeight.value = Math.max(600, maxY)
  
  return nodes.map(node => {
    const pos = positions.get(node.id)
    const isCurrent = lifeStore.isCurrentNode(node.id)
    const isOnPath = lifeStore.isOnCurrentPath(node.id)
    
    let fillColor = '#FFFFFF'
    let strokeColor = '#D1D1D6'
    let strokeWidth = 1.5
    let textColor = '#1D1D1F'
    
    if (isCurrent) {
      fillColor = '#007AFF'
      strokeColor = '#007AFF'
      strokeWidth = 2
      textColor = '#FFFFFF'
    } else if (isOnPath) {
      strokeColor = '#007AFF'
      strokeWidth = 2
    }
    
    return {
      ...node,
      x: pos.x,
      y: pos.y,
      rx: NODE_WIDTH / 2,
      ry: NODE_HEIGHT / 2,
      isCurrent,
      isOnPath,
      fillColor,
      strokeColor,
      strokeWidth,
      textColor
    }
  })
})

const edges = computed(() => {
  if (!lifeStore.tree) return []
  
  const edges = []
  
  function traverse(node) {
    if (node.children && node.children.length > 0) {
      const fromNode = nodesWithPositions.find(n => n.id === node.id)
      
      node.children.forEach(child => {
        const toNode = nodesWithPositions.find(n => n.id === child.id)
        const branch = child.branchFromParent
        
        if (fromNode && toNode && branch) {
          const isCurrent = branch.is_selected === 1
          
          const startX = fromNode.x
          const startY = fromNode.y + NODE_HEIGHT / 2
          const endX = toNode.x
          const endY = toNode.y - NODE_HEIGHT / 2
          
          const midY = (startY + endY) / 2
          
          const path = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`
          
          const labelX = (startX + endX) / 2
          const labelY = midY - 5
          
          let strokeColor = '#D1D1D6'
          let strokeWidth = 1.5
          let markerType = 'url(#arrowhead-unselected)'
          
          if (isCurrent) {
            strokeColor = '#007AFF'
            strokeWidth = 2.5
            markerType = 'url(#arrowhead-current)'
          } else if (lifeStore.isOnCurrentPath(node.id)) {
            strokeColor = '#86868B'
          }
          
          edges.push({
            id: `edge-${branch.id}`,
            path,
            labelX,
            labelY,
            choiceText: branch.choice_text || '',
            isCurrent,
            strokeColor,
            strokeWidth,
            markerType
          })
        }
        
        traverse(child)
      })
    }
  }
  
  traverse(lifeStore.tree)
  return edges
})

function displayTitle(title) {
  if (!title) return ''
  if (title.length > 8) {
    return title.substring(0, 8) + '...'
  }
  return title
}

function zoomIn() {
  scale.value = Math.min(2, scale.value + 0.1)
}

function zoomOut() {
  scale.value = Math.max(0.5, scale.value - 0.1)
}

function startDrag(event) {
  isDragging.value = true
  lastPosition.value = { x: event.clientX, y: event.clientY }
}

function onDrag(event) {
  if (!isDragging.value) return
  
  const dx = event.clientX - lastPosition.value.x
  const dy = event.clientY - lastPosition.value.y
  
  offset.value = {
    x: offset.value.x + dx,
    y: offset.value.y + dy
  }
  
  lastPosition.value = { x: event.clientX, y: event.clientY }
}

function endDrag() {
  isDragging.value = false
}

function onWheel(event) {
  event.preventDefault()
  
  const delta = event.deltaY > 0 ? -0.05 : 0.05
  scale.value = Math.max(0.5, Math.min(2, scale.value + delta))
}

function handleNodeClick(node) {
  lifeStore.selectNode(node.id)
}

watch(() => lifeStore.viewScale, (newScale) => {
  scale.value = newScale
}, { immediate: true })

watch(() => lifeStore.viewOffset, (newOffset) => {
  offset.value = { ...newOffset }
}, { immediate: true, deep: true })

watch(scale, (newScale) => {
  lifeStore.setViewScale(newScale)
})

watch(offset, (newOffset) => {
  lifeStore.setViewOffset({ ...newOffset })
}, { deep: true })
</script>
