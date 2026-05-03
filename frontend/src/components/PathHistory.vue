<template>
  <div class="apple-card p-6">
    <div class="flex items-center gap-3 mb-4">
      <div class="w-10 h-10 rounded-apple bg-apple-blue/10 flex items-center justify-center">
        <svg class="w-5 h-5 text-apple-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>
      <div>
        <h3 class="font-semibold text-apple-dark">人生轨迹</h3>
        <p class="text-xs text-apple-medium">当前路径上的所有节点</p>
      </div>
    </div>
    
    <div v-if="lifeStore.currentPath.length > 0" class="space-y-0">
      <template v-for="(node, index) in lifeStore.currentPath" :key="node.id">
        <div 
          class="group relative"
          :class="{
            'pb-4': index < lifeStore.currentPath.length - 1
          }"
        >
          <div class="flex items-start gap-3">
            <div class="relative flex flex-col items-center">
              <button
                @click="handleRewind(node)"
                class="w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200"
                :class="{
                  'bg-apple-blue shadow-lg shadow-blue-200': isCurrent(node),
                  'bg-white border-2 border-apple-blue': !isCurrent(node),
                  'hover:scale-110 cursor-pointer': !isCurrent(node)
                }"
              >
                <span 
                  class="w-2 h-2 rounded-full"
                  :class="isCurrent(node) ? 'bg-white' : 'bg-apple-blue'"
                ></span>
              </button>
              
              <div 
                v-if="index < lifeStore.currentPath.length - 1"
                class="w-0.5 h-8 bg-apple-blue/30"
              ></div>
            </div>
            
            <div class="flex-1 pb-2">
              <div class="flex items-center justify-between">
                <span 
                  class="text-sm font-medium transition-colors duration-200"
                  :class="isCurrent(node) ? 'text-apple-blue' : 'text-apple-dark group-hover:text-apple-blue'"
                >
                  {{ node.title }}
                </span>
                <span 
                  v-if="!isCurrent(node)"
                  class="text-xs text-apple-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  点击回溯
                </span>
              </div>
              
              <p v-if="node.description" class="text-xs text-apple-medium mt-1 line-clamp-1">
                {{ node.description }}
              </p>
              
              <p v-if="node.incomingBranch" class="text-xs text-apple-blue/70 mt-1">
                ← 通过: {{ node.incomingBranch.choice_text }}
              </p>
            </div>
          </div>
        </div>
      </template>
    </div>
    
    <div v-else class="text-center py-8">
      <svg class="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
      <p class="text-sm text-apple-medium">暂无历史记录</p>
    </div>
  </div>
</template>

<script setup>
import { useLifeStore } from '../stores/lifeStore'

const lifeStore = useLifeStore()

function isCurrent(node) {
  return lifeStore.currentNode && lifeStore.currentNode.id === node.id
}

async function handleRewind(node) {
  if (isCurrent(node)) return
  
  try {
    await lifeStore.rewindToNode(node.id)
  } catch (error) {
    console.error('Failed to rewind:', error)
  }
}
</script>
