<template>
  <Teleport to="body">
    <Transition name="fade">
      <div 
        v-if="lifeStore.showNodeDetail"
        class="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        @click.self="lifeStore.closeNodeDetail"
      >
        <Transition name="scale">
          <div 
            v-if="lifeStore.showNodeDetail"
            class="bg-white rounded-apple-large shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
          >
            <div class="flex items-center justify-between p-6 border-b border-gray-100">
              <div class="flex items-center gap-3">
                <div 
                  class="w-10 h-10 rounded-apple flex items-center justify-center"
                  :class="detail?.isCurrentNode ? 'bg-apple-blue' : detail?.isOnCurrentPath ? 'bg-apple-blue/20' : 'bg-gray-100'"
                >
                  <svg 
                    class="w-5 h-5" 
                    :class="detail?.isCurrentNode || detail?.isOnCurrentPath ? 'text-apple-blue' : 'text-gray-500'"
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-lg font-semibold text-apple-dark">节点详情</h3>
                  <div class="flex items-center gap-2 mt-1">
                    <span 
                      v-if="detail?.isCurrentNode"
                      class="inline-flex items-center gap-1 text-xs font-medium text-apple-blue bg-apple-blue/10 px-2 py-0.5 rounded-full"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-apple-green animate-pulse"></span>
                      当前节点
                    </span>
                    <span 
                      v-else-if="detail?.isOnCurrentPath"
                      class="inline-flex items-center gap-1 text-xs font-medium text-apple-blue bg-apple-blue/10 px-2 py-0.5 rounded-full"
                    >
                      当前路径上
                    </span>
                    <span 
                      v-else
                      class="inline-flex items-center gap-1 text-xs font-medium text-apple-medium bg-gray-100 px-2 py-0.5 rounded-full"
                    >
                      未选择路径
                    </span>
                  </div>
                </div>
              </div>
              <button
                @click="lifeStore.closeNodeDetail"
                class="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors"
              >
                <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div v-if="lifeStore.selectedNodeLoading" class="flex-1 flex items-center justify-center py-12">
              <div class="flex flex-col items-center gap-3">
                <svg class="w-8 h-8 text-apple-blue animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span class="text-sm text-apple-medium">加载中...</span>
              </div>
            </div>
            
            <div v-else-if="detail" class="flex-1 overflow-y-auto p-6 space-y-6">
              <div class="apple-card p-5">
                <h4 class="text-xl font-semibold text-apple-dark mb-2">
                  {{ detail.node.title }}
                </h4>
                <p v-if="detail.node.description" class="text-sm text-apple-medium leading-relaxed">
                  {{ detail.node.description }}
                </p>
                <div class="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
                  <div class="flex items-center gap-2 text-xs text-apple-medium">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {{ formatDate(detail.node.created_at) }}
                  </div>
                  <div v-if="detail.pathCount > 0" class="flex items-center gap-2 text-xs text-apple-medium">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    {{ detail.pathCount }} 条路径可达
                  </div>
                </div>
              </div>
              
              <div v-if="detail.parentNode" class="apple-card p-5">
                <h5 class="text-sm font-semibold text-apple-dark mb-3 flex items-center gap-2">
                  <svg class="w-4 h-4 text-apple-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
                  </svg>
                  来源（父节点）
                </h5>
                <div 
                  class="flex items-center gap-3 p-3 bg-apple-gray rounded-lg cursor-pointer hover:bg-gray-200 transition-colors"
                  @click="viewParentNode"
                >
                  <div class="w-10 h-10 rounded-lg bg-apple-blue/20 flex items-center justify-center">
                    <svg class="w-5 h-5 text-apple-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
                    </svg>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-apple-dark truncate">
                      {{ detail.parentNode.title }}
                    </p>
                    <p v-if="detail.incomingBranch?.choice_text" class="text-xs text-apple-blue truncate">
                      通过选择: {{ detail.incomingBranch.choice_text }}
                    </p>
                  </div>
                  <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
              
              <div v-if="detail.childrenNodes && detail.childrenNodes.length > 0" class="apple-card p-5">
                <h5 class="text-sm font-semibold text-apple-dark mb-3 flex items-center gap-2">
                  <svg class="w-4 h-4 text-apple-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                  分支去向（子节点）
                  <span class="text-xs text-apple-medium font-normal">
                    ({{ detail.childrenNodes.length }} 个)
                  </span>
                </h5>
                <div class="space-y-2">
                  <template v-for="child in detail.childrenNodes" :key="child.node.id">
                    <div 
                      class="flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors"
                      :class="child.branch.is_selected ? 'bg-apple-blue/10 border border-apple-blue/30' : 'bg-apple-gray hover:bg-gray-200'"
                      @click="viewChildNode(child.node.id)"
                    >
                      <div 
                        class="w-10 h-10 rounded-lg flex items-center justify-center"
                        :class="child.branch.is_selected ? 'bg-apple-blue' : 'bg-gray-200'"
                      >
                        <svg 
                          class="w-5 h-5" 
                          :class="child.branch.is_selected ? 'text-white' : 'text-gray-500'"
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path v-if="child.branch.is_selected" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                          <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-apple-dark truncate">
                          {{ child.node.title }}
                        </p>
                        <p class="text-xs text-apple-medium truncate">
                          选择: {{ child.branch.choice_text }}
                        </p>
                      </div>
                      <div v-if="child.branch.is_selected" class="flex items-center gap-1">
                        <span class="w-2 h-2 rounded-full bg-apple-green"></span>
                        <span class="text-xs text-apple-blue font-medium">已选择</span>
                      </div>
                      <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </template>
                </div>
              </div>
              
              <div v-if="detail.allPaths && detail.allPaths.length > 0" class="apple-card p-5">
                <h5 class="text-sm font-semibold text-apple-dark mb-3 flex items-center gap-2">
                  <svg class="w-4 h-4 text-apple-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  到达此节点的所有路径
                </h5>
                <div class="space-y-3">
                  <template v-for="(pathInfo, idx) in detail.allPaths" :key="idx">
                    <div class="p-3 bg-apple-gray rounded-lg">
                      <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-medium text-apple-dark">
                          路径 {{ idx + 1 }}
                        </span>
                        <span class="text-xs text-apple-medium">
                          {{ pathInfo.length }} 个节点
                        </span>
                      </div>
                      <div class="flex items-center gap-1 flex-wrap">
                        <template v-for="(node, nodeIdx) in pathInfo.path" :key="node.id">
                          <span 
                            class="text-xs px-2 py-1 rounded"
                            :class="node.id === detail.node.id ? 'bg-apple-blue text-white' : 'bg-white text-apple-medium border border-gray-200'"
                          >
                            {{ node.title }}
                          </span>
                          <svg v-if="nodeIdx < pathInfo.path.length - 1" class="w-3 h-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                          </svg>
                        </template>
                      </div>
                    </div>
                  </template>
                </div>
              </div>
            </div>
            
            <div class="p-6 border-t border-gray-100 flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <button
                  v-if="!detail?.isCurrentNode"
                  @click="handleJumpToNode"
                  :disabled="lifeStore.loading"
                  class="apple-button apple-button-primary flex items-center gap-2 text-sm disabled:opacity-50"
                >
                  <svg v-if="lifeStore.loading" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span v-if="lifeStore.loading">跳转中...</span>
                  <span v-else>跳转到此处</span>
                </button>
                <button
                  v-else
                  class="apple-button apple-button-secondary flex items-center gap-2 text-sm cursor-default"
                >
                  <svg class="w-4 h-4 text-apple-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                  当前位置
                </button>
              </div>
              <button
                @click="lifeStore.closeNodeDetail"
                class="apple-button apple-button-secondary text-sm"
              >
                关闭
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'
import { useLifeStore } from '../stores/lifeStore'

const lifeStore = useLifeStore()

const detail = computed(() => lifeStore.selectedNodeDetail)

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

async function viewParentNode() {
  if (detail.value?.parentNode) {
    await lifeStore.fetchNodeDetail(detail.value.parentNode.id)
  }
}

async function viewChildNode(nodeId) {
  await lifeStore.fetchNodeDetail(nodeId)
}

async function handleJumpToNode() {
  if (detail.value?.node?.id) {
    await lifeStore.jumpToNode(detail.value.node.id)
    lifeStore.closeNodeDetail()
  }
}
</script>
