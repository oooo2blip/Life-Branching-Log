<template>
  <div class="apple-card p-6">
    <div class="flex items-center gap-3 mb-4">
      <div class="w-10 h-10 rounded-apple bg-apple-orange/10 flex items-center justify-center">
        <svg class="w-5 h-5 text-apple-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div>
        <h3 class="font-semibold text-apple-dark">选择你的人生</h3>
        <p class="text-xs text-apple-medium">选择一个分支继续前进</p>
      </div>
    </div>
    
    <div v-if="lifeStore.branches.length > 0" class="space-y-3">
      <template v-for="(branch, index) in lifeStore.branches" :key="branch.id">
        <div 
          class="p-4 rounded-apple-large border-2 transition-all duration-300 cursor-pointer group"
          :class="{
            'border-apple-blue bg-apple-blue/5 shadow-apple': branch.is_selected,
            'border-transparent bg-apple-gray hover:bg-white hover:shadow-apple-hover': !branch.is_selected
          }"
          @click="handleSelect(branch)"
        >
          <div class="flex items-start gap-3">
            <div 
              class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-300"
              :class="branch.is_selected ? 'bg-apple-blue' : 'bg-gray-200 group-hover:bg-apple-blue/20'"
            >
              <svg v-if="branch.is_selected" class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span v-else class="text-sm font-medium text-apple-medium group-hover:text-apple-blue">
                {{ index + 1 }}
              </span>
            </div>
            
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1">
                <svg class="w-4 h-4 text-apple-blue flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
                <span class="text-sm font-semibold text-apple-dark">
                  {{ branch.choice_text }}
                </span>
              </div>
              
              <h4 class="text-base font-medium text-apple-dark mb-1">
                {{ branch.to_node_title }}
              </h4>
              
              <p v-if="branch.to_node_description" class="text-xs text-apple-medium line-clamp-2">
                {{ branch.to_node_description }}
              </p>
            </div>
          </div>
          
          <div 
            v-if="!branch.is_selected"
            class="mt-3 pt-3 border-t border-gray-200/50 flex items-center justify-between"
          >
            <span class="text-xs text-apple-medium">
              点击选择此分支作为你的现实人生
            </span>
            <span class="text-xs text-apple-blue font-medium group-hover:translate-x-1 transition-transform duration-200">
              选择 →
            </span>
          </div>
          
          <div 
            v-else
            class="mt-3 pt-3 border-t border-apple-blue/20 flex items-center justify-between"
          >
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 rounded-full bg-apple-green animate-pulse"></div>
              <span class="text-xs text-apple-blue font-medium">
                当前选择的路径
              </span>
            </div>
            <button
              @click.stop="confirmSelection"
              :disabled="isConfirming"
              class="apple-button apple-button-primary text-xs py-2 px-4 disabled:opacity-50"
            >
              {{ isConfirming ? '确认中...' : '确认并继续' }}
            </button>
          </div>
        </div>
      </template>
    </div>
    
    <div v-else class="text-center py-8">
      <svg class="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 13l4 4L19 7" />
      </svg>
      <p class="text-sm text-apple-medium">暂无可用分支</p>
    </div>
    
    <div class="mt-4 p-3 bg-apple-blue/5 rounded-lg">
      <div class="flex items-start gap-2">
        <svg class="w-4 h-4 text-apple-blue mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div class="text-xs text-apple-medium">
          <p class="font-medium text-apple-dark mb-1">关于未选择的路径</p>
          <p>未被选择的分支不会消失，它们会作为人生的其他可能性永久保留。你可以随时在树状图中查看它们。</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useLifeStore } from '../stores/lifeStore'

const lifeStore = useLifeStore()

const isConfirming = ref(false)
const selectedBranchId = ref(null)

function handleSelect(branch) {
  if (branch.is_selected) return
  
  const db = lifeStore.branches
  db.forEach(b => {
    b.is_selected = b.id === branch.id ? 1 : 0
  })
}

async function confirmSelection() {
  const selectedBranch = lifeStore.branches.find(b => b.is_selected === 1)
  if (!selectedBranch) return
  
  isConfirming.value = true
  
  try {
    await lifeStore.selectBranch(selectedBranch.id)
  } catch (error) {
    console.error('Failed to select branch:', error)
  } finally {
    isConfirming.value = false
  }
}
</script>
