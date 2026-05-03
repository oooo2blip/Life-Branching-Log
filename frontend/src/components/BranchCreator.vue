<template>
  <div class="apple-card p-6">
    <div class="flex items-center gap-3 mb-4">
      <div class="w-10 h-10 rounded-apple bg-apple-blue/10 flex items-center justify-center">
        <svg class="w-5 h-5 text-apple-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      </div>
      <div>
        <h3 class="font-semibold text-apple-dark">创建分支</h3>
        <p class="text-xs text-apple-medium">记录这一刻的多种可能性</p>
      </div>
    </div>
    
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-apple-dark">可能的选择</span>
          <button
            type="button"
            @click="addChoice"
            :disabled="choices.length >= 5"
            class="text-sm text-apple-blue hover:text-blue-600 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            + 添加选项
          </button>
        </div>
        
        <div class="space-y-3">
          <template v-for="(choice, index) in choices" :key="index">
            <div class="p-4 bg-apple-gray rounded-apple-large relative group">
              <div class="absolute -left-3 top-4 w-6 h-6 rounded-full bg-apple-blue text-white text-xs font-medium flex items-center justify-center">
                {{ index + 1 }}
              </div>
              
              <button
                v-if="choices.length > 2"
                type="button"
                @click="removeChoice(index)"
                class="absolute -right-2 -top-2 w-6 h-6 rounded-full bg-apple-red text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-sm hover:bg-red-600"
              >
                ×
              </button>
              
              <div class="pl-2 space-y-3">
                <div>
                  <label class="block text-xs text-apple-medium mb-1.5">
                    选择描述（显示在分支线上）
                  </label>
                  <input
                    v-model="choice.choiceText"
                    type="text"
                    class="apple-input text-sm"
                    placeholder="例如: 接受这份工作"
                    required
                  />
                </div>
                
                <div>
                  <label class="block text-xs text-apple-medium mb-1.5">
                    节点标题
                  </label>
                  <input
                    v-model="choice.title"
                    type="text"
                    class="apple-input text-sm"
                    placeholder="例如: 入职新公司"
                    required
                  />
                </div>
                
                <div>
                  <label class="block text-xs text-apple-medium mb-1.5">
                    详细描述（可选）
                  </label>
                  <textarea
                    v-model="choice.description"
                    rows="2"
                    class="apple-textarea text-sm"
                    placeholder="记录这个选择的想法和感受..."
                  ></textarea>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
      
      <div class="pt-2">
        <button
          type="submit"
          :disabled="isSubmitting || !isFormValid"
          class="w-full apple-button apple-button-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg v-if="isSubmitting" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span v-if="isSubmitting">创建中...</span>
          <span v-else>创建这些分支</span>
        </button>
      </div>
      
      <p class="text-xs text-apple-medium text-center">
        创建后，你需要从这些分支中选择一个作为现实人生继续前进
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useLifeStore } from '../stores/lifeStore'

const lifeStore = useLifeStore()

const isSubmitting = ref(false)

const choices = reactive([
  { choiceText: '', title: '', description: '' },
  { choiceText: '', title: '', description: '' }
])

const isFormValid = computed(() => {
  return choices.every(c => c.choiceText.trim() && c.title.trim())
})

function addChoice() {
  if (choices.length < 5) {
    choices.push({ choiceText: '', title: '', description: '' })
  }
}

function removeChoice(index) {
  if (choices.length > 2) {
    choices.splice(index, 1)
  }
}

function resetChoices() {
  while (choices.length > 0) {
    choices.pop()
  }
  choices.push({ choiceText: '', title: '', description: '' })
  choices.push({ choiceText: '', title: '', description: '' })
}

async function handleSubmit() {
  if (!isFormValid.value || !lifeStore.currentNode) return
  
  isSubmitting.value = true
  
  try {
    await lifeStore.createBranches(
      lifeStore.currentNode.id,
      choices.map(c => ({
        choiceText: c.choiceText.trim(),
        title: c.title.trim(),
        description: c.description?.trim() || ''
      }))
    )
    
    resetChoices()
  } catch (error) {
    console.error('Failed to create branches:', error)
  } finally {
    isSubmitting.value = false
  }
}
</script>
