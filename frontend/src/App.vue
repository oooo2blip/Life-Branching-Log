<template>
  <div class="min-h-screen bg-apple-gray">
    <header class="bg-white shadow-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-gradient-to-br from-apple-blue to-purple-500 rounded-apple flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h1 class="text-xl font-semibold text-apple-dark">人生分岔记录器</h1>
            <p class="text-sm text-apple-medium">Life Branching Log</p>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <button 
            @click="resetView"
            class="apple-button apple-button-secondary flex items-center gap-2 text-sm"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            重置视图
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-6 py-6">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2">
          <LifeTree />
        </div>

        <div class="space-y-6">
          <CurrentNodePanel />
          
          <PathHistory />
          
          <BranchCreator v-if="lifeStore.canCreateBranches" />
          
          <BranchSelector v-else />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useLifeStore } from './stores/lifeStore'
import LifeTree from './components/LifeTree.vue'
import CurrentNodePanel from './components/CurrentNodePanel.vue'
import PathHistory from './components/PathHistory.vue'
import BranchCreator from './components/BranchCreator.vue'
import BranchSelector from './components/BranchSelector.vue'

const lifeStore = useLifeStore()

onMounted(async () => {
  await lifeStore.fetchTree()
  await lifeStore.fetchCurrentNode()
})

function resetView() {
  lifeStore.resetView()
}
</script>
