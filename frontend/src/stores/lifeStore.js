import { defineStore } from 'pinia'
import axios from 'axios'

export const useLifeStore = defineStore('life', {
  state: () => ({
    tree: null,
    currentNode: null,
    currentPath: [],
    branches: [],
    loading: false,
    error: null,
    selectedNodeId: null,
    viewScale: 1,
    viewOffset: { x: 0, y: 0 }
  }),

  actions: {
    async fetchTree() {
      this.loading = true
      try {
        const response = await axios.get('/api/tree')
        this.tree = response.data.tree
        this.currentNode = response.data.currentNode
        this.currentPath = response.data.currentPath
      } catch (error) {
        this.error = error.message
        console.error('Failed to fetch tree:', error)
      } finally {
        this.loading = false
      }
    },

    async fetchCurrentNode() {
      this.loading = true
      try {
        const response = await axios.get('/api/current-node')
        this.currentNode = response.data.currentNode
        this.currentPath = response.data.currentPath
        this.branches = response.data.branches
      } catch (error) {
        this.error = error.message
        console.error('Failed to fetch current node:', error)
      } finally {
        this.loading = false
      }
    },

    async createBranches(fromNodeId, choices) {
      this.loading = true
      try {
        const response = await axios.post('/api/create-branches', {
          fromNodeId,
          choices
        })
        await this.fetchTree()
        await this.fetchCurrentNode()
        return response.data
      } catch (error) {
        this.error = error.message
        console.error('Failed to create branches:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async selectBranch(branchId) {
      this.loading = true
      try {
        const response = await axios.post('/api/select-branch', {
          branchId
        })
        await this.fetchTree()
        await this.fetchCurrentNode()
        return response.data
      } catch (error) {
        this.error = error.message
        console.error('Failed to select branch:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async rewindToNode(nodeId) {
      this.loading = true
      try {
        const response = await axios.post('/api/rewind', {
          targetNodeId: nodeId
        })
        await this.fetchTree()
        await this.fetchCurrentNode()
        return response.data
      } catch (error) {
        this.error = error.message
        console.error('Failed to rewind:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    selectNode(nodeId) {
      this.selectedNodeId = nodeId
    },

    clearSelection() {
      this.selectedNodeId = null
    },

    setViewScale(scale) {
      this.viewScale = Math.max(0.5, Math.min(2, scale))
    },

    setViewOffset(offset) {
      this.viewOffset = offset
    },

    resetView() {
      this.viewScale = 1
      this.viewOffset = { x: 0, y: 0 }
    }
  },

  getters: {
    currentPathIds: (state) => {
      return state.currentPath.map(node => node.id)
    },

    isOnCurrentPath: (state) => (nodeId) => {
      return state.currentPath.some(node => node.id === nodeId)
    },

    isCurrentNode: (state) => (nodeId) => {
      return state.currentNode && state.currentNode.id === nodeId
    },

    getAllNodes: (state) => {
      const nodes = []
      function traverse(node) {
        if (node) {
          nodes.push(node)
          if (node.children) {
            node.children.forEach(traverse)
          }
        }
      }
      if (state.tree) {
        traverse(state.tree)
      }
      return nodes
    },

    hasBranches: (state) => {
      return state.branches && state.branches.length > 0
    },

    canCreateBranches: (state) => {
      return !state.hasBranches
    }
  }
})
