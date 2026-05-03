<template>
  <div class="apple-card p-6">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-apple bg-green-100 flex items-center justify-center">
          <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
        </div>
        <div>
          <h3 class="font-semibold text-apple-dark">节点索引</h3>
          <p class="text-xs text-apple-medium">所有节点列表</p>
        </div>
      </div>
      <button
        @click="refreshNodes"
        :disabled="lifeStore.loading"
        class="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-50"
      >
        <svg 
          class="w-5 h-5 text-gray-500" 
          :class="{ 'animate-spin': lifeStore.loading }"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>
    </div>
    
    <div class="mb-4">
      <div class="relative">
        <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          class="w-full pl-10 pr-4 py-2.5 text-sm apple-input"
          placeholder="搜索节点标题或描述..."
        />
      </div>
      
      <div class="flex items-center gap-2 mt-3">
        <button
          @click="setFilter('all')"
          class="px-3 py-1 text-xs font-medium rounded-full transition-colors"
          :class="filter === 'all' ? 'bg-apple-blue text-white' : 'bg-gray-100 text-apple-medium hover:bg-gray-200'"
        >
          全部
        </button>
        <button
          @click="setFilter('currentPath')"
          class="px-3 py-1 text-xs font-medium rounded-full transition-colors"
          :class="filter === 'currentPath' ? 'bg-apple-blue text-white' : 'bg-gray-100 text-apple-medium hover:bg-gray-200'"
        >
          当前路径
        </button>
        <button
          @click="setFilter('unselected')"
          class="px-3 py-1 text-xs font-medium rounded-full transition-colors"
          :class="filter === 'unselected' ? 'bg-gray-500 text-white' : 'bg-gray-100 text-apple-medium hover:bg-gray-200'"
        >
          未选择
        </button>
      </div>
    </div>
    
    <div v-if="filteredNodes.length > 0" class="space-y-2 max-h-72 overflow-y-auto">
      <template v-for="node in filteredNodes" :key="node.id">
        <div 
          class="p-3 rounded-lg cursor-pointer transition-all duration-200 group"
          :class="{
            'bg-apple-blue/5 border border-apple-blue/30': node.isCurrent,
            'bg-apple-blue/5 border-l-4 border-apple-blue': node.isOnCurrentPath && !node.isCurrent,
            'bg-apple-gray hover:bg-gray-200': !node.isOnCurrentPath
          }"
          @click="handleViewDetail(node.id)"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 mb-1">
                <div 
                  class="w-2 h-2 rounded-full flex-shrink-0"
                  :class="{
                    'bg-apple-green animate-pulse': node.isCurrent,
                    'bg-apple-blue': node.isOnCurrentPath && !node.isCurrent,
                    'bg-gray-300': !node.isOnCurrentPath
                  }"
                ></div>
                <h4 
                  class="text-sm font-medium truncate"
                  :class="node.isCurrent ? 'text-apple-blue' : 'text-apple-dark'"
                >
                  {{ node.title }}
                </h4>
                <span v-if="node.isCurrent" class="flex-shrink-0 text-xs text-apple-blue font-medium">
                  当前
                </span>
              </div>
              <p v-if="node.description" class="text-xs text-apple-medium line-clamp-1">
                {{ node.description }}
              </p>
            </div>
            <svg class="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
          
          <div class="flex items-center gap-3 mt-2">
            <span class="text-xs text-apple-medium">
              {{ formatDate(node.created_at) }}
            </span>
            <span v-if="node.incoming_choice" class="flex items-center gap-1 text-xs text-apple-blue truncate">
              <svg class="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
              </svg>
              <span class="truncate">{{ node.incoming_choice }}</span>
            </span>
          </div>
          
          <div v-if="!node.isCurrent" class="flex items-center gap-3 mt-2 pt-2 border-t border-gray-200/50">
            <button
              @click.stop="handleJumpToNode(node.id)"
              :disabled="lifeStore.loading"
              class="text-xs text-apple-blue hover:text-blue-600 font-medium flex items-center gap-1 disabled:opacity-50 transition-colors"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              跳转到此处
            </button>
            <span class="text-xs text-apple-medium">
              {{ node.is_on_current_path ? '在当前路径上' : '未选择的路径' }}
            </span>
          </div>
        </div>
      </template>
    </div>
    
    <div v-else-if="lifeStore.allNodes.length > 0 && filteredNodes.length === 0" class="text-center py-8">
      <svg class="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <p class="text-sm text-apple-medium">没有找到匹配的节点</p>
    </div>
    
    <div v-else class="text-center py-8">
      <svg class="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
      </svg>
      <p class="text-sm text-apple-medium">暂无节点数据</p>
    </div>
    
    <div v-if="lifeStore.allNodes.length > 0" class="mt-4 pt-4 border-t border-gray-100">
      <div class="grid grid-cols-3 gap-3 text-center">
        <div class="p-2 bg-apple-gray rounded-lg">
          <p class="text-lg font-semibold text-apple-dark">{{ lifeStore.allNodes.length }}</p>
          <p class="text-xs text-apple-medium">总节点</p>
        </div>
        <div class="p-2 bg-apple-blue/10 rounded-lg">
          <p class="text-lg font-semibold text-apple-blue">{{ currentPathCount }}</p>
          <p class="text-xs text-apple-medium">当前路径</p>
        </div>
        <div class="p-2 bg-gray-100 rounded-lg">
          <p class="text-lg font-semibold text-apple-medium">{{ unselectedCount }}</p>
          <p class="text-xs text-apple-medium">未选择</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useLifeStore } from '../stores/lifeStore'

const lifeStore = useLifeStore()

const searchQuery = ref('')
const filter = ref('all')

const filteredNodes = computed(() => {
  let nodes = [...lifeStore.allNodes]
  
  if (filter.value === 'currentPath') {
    nodes = nodes.filter(n => n.isOnCurrentPath)
  } else if (filter.value === 'unselected') {
    nodes = nodes.filter(n => !n.isOnCurrentPath)
  }
  
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    nodes = nodes.filter(n => 
      n.title?.toLowerCase().includes(query) || 
      n.description?.toLowerCase().includes(query) ||
      n.incoming_choice?.toLowerCase().includes(query)
    )
  }
  
  return nodes
})

const currentPathCount = computed(() => {
  return lifeStore.allNodes.filter(n => n.isOnCurrentPath).length
})

const unselectedCount = computed(() => {
  return lifeStore.allNodes.filter(n => !n.isOnCurrentPath).length
})

function setFilter(type) {
  filter.value = type
}

function formatDate(dateStr) {
  if (!dateStr) return '未知'
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMins < 1) return '刚刚'
  if (diffMins < 60) return `${diffMins} 分钟前`
  if (diffHours < 24) return `${diffHours} 小时前`
  if (diffDays < 7) return `${diffDays} 天前`
  
  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric'
  })
}

async function refreshNodes() {
  await lifeStore.fetchAllNodes()
}

async function handleViewDetail(nodeId) {
  await lifeStore.fetchNodeDetail(nodeId)
}

async function handleJumpToNode(nodeId) {
  await lifeStore.jumpToNode(nodeId)
  await refreshNodes()
}
</script>
