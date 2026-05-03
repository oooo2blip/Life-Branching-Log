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
        <div class="flex items-center gap-3">
          <button 
            @click="toggleNodeIndex"
            class="apple-button flex items-center gap-2 text-sm transition-all duration-200"
            :class="activeTab === 'index' ? 'apple-button-primary' : 'apple-button-secondary'"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            节点索引
          </button>
          <button 
            @click="toggleTimeline"
            class="apple-button flex items-center gap-2 text-sm transition-all duration-200"
            :class="activeTab === 'timeline' ? 'apple-button-primary' : 'apple-button-secondary'"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            时间线
          </button>
          <button 
            @click="resetView"
            class="w-10 h-10 rounded-apple apple-button-secondary flex items-center justify-center"
            title="重置视图"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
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
          <div class="apple-card p-2 rounded-apple-large bg-gray-100/50">
            <div class="flex gap-1">
              <button
                @click="activeTab = 'current'"
                class="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200"
                :class="activeTab === 'current' ? 'bg-white shadow-sm text-apple-dark' : 'text-apple-medium hover:text-apple-dark'"
              >
                <span class="flex items-center justify-center gap-1.5">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  当前
                </span>
              </button>
              <button
                @click="activeTab = 'index'"
                class="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200"
                :class="activeTab === 'index' ? 'bg-white shadow-sm text-apple-dark' : 'text-apple-medium hover:text-apple-dark'"
              >
                <span class="flex items-center justify-center gap-1.5">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                  索引
                </span>
              </button>
              <button
                @click="activeTab = 'timeline'"
                class="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200"
                :class="activeTab === 'timeline' ? 'bg-white shadow-sm text-apple-dark' : 'text-apple-medium hover:text-apple-dark'"
              >
                <span class="flex items-center justify-center gap-1.5">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  时间线
                </span>
              </button>
            </div>
          </div>
          
          <Transition name="fade" mode="out-in">
            <template v-if="activeTab === 'current'">
              <div class="space-y-6">
                <CurrentNodePanel />
                
                <PathHistory />
                
                <BranchCreator v-if="lifeStore.canCreateBranches" />
                
                <BranchSelector v-else />
              </div>
            </template>
            
            <template v-else-if="activeTab === 'index'">
              <NodeIndexPanel />
            </template>
            
            <template v-else-if="activeTab === 'timeline'">
              <TimelinePanel />
            </template>
          </Transition>
        </div>
      </div>
    </main>
    
    <NodeDetailModal />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useLifeStore } from './stores/lifeStore'
import LifeTree from './components/LifeTree.vue'
import CurrentNodePanel from './components/CurrentNodePanel.vue'
import PathHistory from './components/PathHistory.vue'
import BranchCreator from './components/BranchCreator.vue'
import BranchSelector from './components/BranchSelector.vue'
import NodeDetailModal from './components/NodeDetailModal.vue'
import NodeIndexPanel from './components/NodeIndexPanel.vue'
import TimelinePanel from './components/TimelinePanel.vue'

const lifeStore = useLifeStore()

const activeTab = ref('current')

onMounted(async () => {
  await lifeStore.fetchTree()
  await lifeStore.fetchCurrentNode()
  await lifeStore.fetchAllNodes()
  await lifeStore.fetchTimeline()
})

function resetView() {
  lifeStore.resetView()
}

function toggleNodeIndex() {
  activeTab.value = activeTab.value === 'index' ? 'current' : 'index'
}

function toggleTimeline() {
  activeTab.value = activeTab.value === 'timeline' ? 'current' : 'timeline'
}

watch(activeTab, async (newTab) => {
  if (newTab === 'index' && lifeStore.allNodes.length === 0) {
    await lifeStore.fetchAllNodes()
  }
  if (newTab === 'timeline' && lifeStore.timeline.length === 0) {
    await lifeStore.fetchTimeline()
  }
})
</script>
