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
    viewOffset: { x: 0, y: 0 },
    
    allNodes: [],
    selectedNodeDetail: null,
    selectedNodeLoading: false,
    timeline: [],
    timelineLoading: false,
    showNodeDetail: false,
    showTimeline: false,
    showNodeIndex: false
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
    },

    async fetchAllNodes() {
      this.loading = true
      try {
        const response = await axios.get('/api/nodes')
        this.allNodes = response.data.nodes
        return response.data
      } catch (error) {
        this.error = error.message
        console.error('Failed to fetch all nodes:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchNodeDetail(nodeId) {
      this.selectedNodeLoading = true
      this.selectedNodeDetail = null
      
      try {
        const response = await axios.get(`/api/node/${nodeId}/detail`)
        this.selectedNodeDetail = response.data
        this.selectedNodeId = nodeId
        this.showNodeDetail = true
        return response.data
      } catch (error) {
        this.error = error.message
        console.error('Failed to fetch node detail:', error)
        throw error
      } finally {
        this.selectedNodeLoading = false
      }
    },

    async fetchTimeline() {
      this.timelineLoading = true
      try {
        const response = await axios.get('/api/timeline')
        this.timeline = response.data.timeline
        return response.data
      } catch (error) {
        this.error = error.message
        console.error('Failed to fetch timeline:', error)
        throw error
      } finally {
        this.timelineLoading = false
      }
    },

    async jumpToNode(nodeId) {
      this.loading = true
      try {
        const response = await axios.post('/api/jump-to-node', {
          nodeId
        })
        await this.fetchTree()
        await this.fetchCurrentNode()
        await this.fetchAllNodes()
        await this.fetchTimeline()
        return response.data
      } catch (error) {
        this.error = error.message
        console.error('Failed to jump to node:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async viewNodeDetail(nodeId) {
      await this.fetchNodeDetail(nodeId)
    },

    closeNodeDetail() {
      this.showNodeDetail = false
      this.selectedNodeDetail = null
    },

    toggleNodeIndex() {
      this.showNodeIndex = !this.showNodeIndex
      if (this.showNodeIndex && this.allNodes.length === 0) {
        this.fetchAllNodes()
      }
    },

    toggleTimeline() {
      this.showTimeline = !this.showTimeline
      if (this.showTimeline && this.timeline.length === 0) {
        this.fetchTimeline()
      }
    },

    async refreshAll() {
      await Promise.all([
        this.fetchTree(),
        this.fetchCurrentNode(),
        this.fetchAllNodes(),
        this.fetchTimeline()
      ])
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
