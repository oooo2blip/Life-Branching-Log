<template>
  <div class="apple-card p-6">
    <div class="flex items-center gap-3 mb-4">
      <div class="w-10 h-10 rounded-apple bg-apple-blue/10 flex items-center justify-center">
        <svg class="w-5 h-5 text-apple-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </div>
      <div>
        <h3 class="font-semibold text-apple-dark">当前位置</h3>
        <p class="text-xs text-apple-medium">你人生的当前节点</p>
      </div>
    </div>
    
    <div v-if="lifeStore.currentNode" class="space-y-3">
      <div class="flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-apple-green animate-pulse"></span>
        <span class="text-sm text-apple-medium">当前节点</span>
      </div>
      
      <h2 class="text-xl font-semibold text-apple-dark">
        {{ lifeStore.currentNode.title }}
      </h2>
      
      <p v-if="lifeStore.currentNode.description" class="text-sm text-apple-medium leading-relaxed">
        {{ lifeStore.currentNode.description }}
      </p>
      
      <div class="pt-3 border-t border-gray-100">
        <p class="text-xs text-apple-medium">
          创建时间: {{ formatDate(lifeStore.currentNode.created_at) }}
        </p>
      </div>
      
      <div v-if="lifeStore.currentNode.incomingBranch" class="pt-3 border-t border-gray-100">
        <p class="text-xs text-apple-medium mb-2">通过选择进入:</p>
        <div class="flex items-center gap-2 px-3 py-2 bg-apple-blue/5 rounded-lg">
          <svg class="w-4 h-4 text-apple-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
          <span class="text-sm font-medium text-apple-blue">
            {{ lifeStore.currentNode.incomingBranch.choice_text }}
          </span>
        </div>
      </div>
    </div>
    
    <div v-else class="text-center py-8">
      <svg class="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p class="text-sm text-apple-medium">加载中...</p>
    </div>
  </div>
</template>

<script setup>
import { useLifeStore } from '../stores/lifeStore'

const lifeStore = useLifeStore()

function formatDate(dateStr) {
  if (!dateStr) return '未知'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>
