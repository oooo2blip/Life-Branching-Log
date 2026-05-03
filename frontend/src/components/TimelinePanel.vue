<template>
  <div class="apple-card p-6">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-apple bg-purple-100 flex items-center justify-center">
          <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h3 class="font-semibold text-apple-dark">时间线</h3>
          <p class="text-xs text-apple-medium">所有历史节点快照</p>
        </div>
      </div>
      <button
        @click="refreshTimeline"
        :disabled="lifeStore.timelineLoading"
        class="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-50"
      >
        <svg 
          class="w-5 h-5 text-gray-500" 
          :class="{ 'animate-spin': lifeStore.timelineLoading }"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>
    </div>
    
    <div v-if="lifeStore.timelineLoading && lifeStore.timeline.length === 0" class="flex items-center justify-center py-8">
      <div class="flex flex-col items-center gap-3">
        <svg class="w-6 h-6 text-apple-blue animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span class="text-sm text-apple-medium">加载时间线...</span>
      </div>
    </div>
    
    <div v-else-if="lifeStore.timeline.length > 0" class="space-y-0 max-h-96 overflow-y-auto">
      <template v-for="(item, index) in lifeStore.timeline" :key="item.id">
        <div class="relative flex items-start gap-4 pb-6 last:pb-0">
          <div 
            v-if="index < lifeStore.timeline.length - 1"
            class="absolute left-4 top-8 w-0.5 h-full"
            :class="item.isOnCurrentPath ? 'bg-apple-blue/30' : 'bg-gray-200'"
          ></div>
          
          <div class="relative z-10">
            <div 
              class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110"
              :class="{
                'bg-apple-blue shadow-lg shadow-blue-200 ring-4 ring-blue-100': item.isCurrent,
                'bg-white border-2 border-apple-blue': item.isOnCurrentPath && !item.isCurrent,
                'bg-gray-100 border-2 border-gray-200': !item.isOnCurrentPath
              }"
              @click="handleViewDetail(item.id)"
            >
              <span 
                class="text-xs font-medium"
                :class="item.isCurrent ? 'text-white' : item.isOnCurrentPath ? 'text-apple-blue' : 'text-gray-400'"
              >
                {{ lifeStore.timeline.length - index }}
              </span>
            </div>
          </div>
          
          <div class="flex-1 min-w-0">
            <div 
              class="p-3 rounded-lg cursor-pointer transition-all duration-200 group"
              :class="{
                'bg-apple-blue/5 border border-apple-blue/20': item.isCurrent,
                'bg-apple-gray hover:bg-gray-200': !item.isCurrent
              }"
              @click="handleViewDetail(item.id)"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <h4 
                      class="text-sm font-medium truncate"
                      :class="item.isCurrent ? 'text-apple-blue' : 'text-apple-dark'"
                    >
                      {{ item.title }}
                    </h4>
                    <span 
                      v-if="item.isCurrent"
                      class="flex-shrink-0 inline-flex items-center gap-1 text-xs font-medium text-apple-green"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-apple-green animate-pulse"></span>
                      当前
                    </span>
                  </div>
                  <p v-if="item.description" class="text-xs text-apple-medium line-clamp-1">
                    {{ item.description }}
                  </p>
                </div>
                <svg class="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
              
              <div class="flex items-center gap-3 mt-2">
                <span class="text-xs text-apple-medium">
                  {{ formatDate(item.created_at) }}
                </span>
                <span v-if="item.branchCount > 0" class="flex items-center gap-1 text-xs text-apple-medium">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                  {{ item.branchCount }} 分支
                </span>
                <span v-if="item.incoming_choice" class="flex items-center gap-1 text-xs text-apple-blue">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
                  </svg>
                  {{ item.incoming_choice }}
                </span>
              </div>
            </div>
            
            <div v-if="!item.isCurrent" class="flex items-center gap-2 mt-2">
              <button
                @click.stop="handleJumpToNode(item.id)"
                :disabled="lifeStore.loading"
                class="text-xs text-apple-blue hover:text-blue-600 font-medium flex items-center gap-1 disabled:opacity-50 transition-colors"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                跳转到此处
              </button>
            </div>
          </div>
        </div>
      </template>
    </div>
    
    <div v-else class="text-center py-8">
      <svg class="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p class="text-sm text-apple-medium">暂无历史记录</p>
    </div>
    
    <div v-if="lifeStore.timeline.length > 0" class="mt-4 pt-4 border-t border-gray-100">
      <div class="flex items-center justify-between text-xs text-apple-medium">
        <span>共 {{ lifeStore.timeline.length }} 个历史节点</span>
        <span>当前在第 {{ currentPosition }} 个节点</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useLifeStore } from '../stores/lifeStore'

const lifeStore = useLifeStore()

const currentPosition = computed(() => {
  const index = lifeStore.timeline.findIndex(item => item.isCurrent)
  return index >= 0 ? lifeStore.timeline.length - index : '-'
})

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

async function refreshTimeline() {
  await lifeStore.fetchTimeline()
}

async function handleViewDetail(nodeId) {
  await lifeStore.fetchNodeDetail(nodeId)
}

async function handleJumpToNode(nodeId) {
  await lifeStore.jumpToNode(nodeId)
  await refreshTimeline()
}
</script>
