import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { initDatabase, saveDatabase, getDb } from './database.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

await initDatabase();

function getCurrentNodeId() {
  const db = getDb();
  const result = db.exec("SELECT value FROM current_state WHERE key = 'current_node_id'");
  if (result.length > 0 && result[0].values.length > 0) {
    return result[0].values[0][0];
  }
  return null;
}

function setCurrentNodeId(nodeId) {
  const db = getDb();
  db.run(`
    INSERT OR REPLACE INTO current_state (key, value)
    VALUES ('current_node_id', ?)
  `, [nodeId]);
  
  db.run("UPDATE nodes SET is_active = 0");
  db.run("UPDATE nodes SET is_active = 1 WHERE id = ?", [nodeId]);
  
  saveDatabase();
}

function getNodeById(nodeId) {
  const db = getDb();
  const result = db.exec("SELECT * FROM nodes WHERE id = ?", [nodeId]);
  if (result.length > 0 && result[0].values.length > 0) {
    const cols = result[0].columns;
    const vals = result[0].values[0];
    const node = {};
    cols.forEach((col, i) => {
      node[col] = vals[i];
    });
    return node;
  }
  return null;
}

function getOutgoingBranches(nodeId) {
  const db = getDb();
  const result = db.exec(`
    SELECT b.*, n.title as to_node_title, n.description as to_node_description
    FROM branches b
    JOIN nodes n ON b.to_node_id = n.id
    WHERE b.from_node_id = ?
  `, [nodeId]);
  
  const branches = [];
  if (result.length > 0) {
    const cols = result[0].columns;
    result[0].values.forEach(vals => {
      const branch = {};
      cols.forEach((col, i) => {
        branch[col] = vals[i];
      });
      branches.push(branch);
    });
  }
  return branches;
}

function getIncomingBranch(nodeId) {
  const db = getDb();
  const result = db.exec(`
    SELECT b.*, n.title as from_node_title
    FROM branches b
    JOIN nodes n ON b.from_node_id = n.id
    WHERE b.to_node_id = ?
  `, [nodeId]);
  
  if (result.length > 0 && result[0].values.length > 0) {
    const cols = result[0].columns;
    const vals = result[0].values[0];
    const branch = {};
    cols.forEach((col, i) => {
      branch[col] = vals[i];
    });
    return branch;
  }
  return null;
}

function buildTree(nodeId, visited = new Set()) {
  if (visited.has(nodeId)) return null;
  visited.add(nodeId);
  
  const node = getNodeById(nodeId);
  if (!node) return null;
  
  const outgoingBranches = getOutgoingBranches(nodeId);
  const incomingBranch = getIncomingBranch(nodeId);
  
  const children = outgoingBranches.map(branch => {
    const childNode = buildTree(branch.to_node_id, visited);
    if (childNode) {
      childNode.branchFromParent = branch;
    }
    return childNode;
  }).filter(c => c !== null);
  
  return {
    ...node,
    children,
    incomingBranch,
    hasBranches: outgoingBranches.length > 0
  };
}

function getCurrentPath() {
  const path = [];
  let currentNodeId = getCurrentNodeId();
  
  while (currentNodeId) {
    const node = getNodeById(currentNodeId);
    if (node) {
      path.unshift(node);
    }
    
    const incomingBranch = getIncomingBranch(currentNodeId);
    if (incomingBranch && incomingBranch.is_selected) {
      currentNodeId = incomingBranch.from_node_id;
    } else {
      break;
    }
  }
  
  return path;
}

function getRootNodeId() {
  const db = getDb();
  const result = db.exec("SELECT id FROM nodes WHERE is_root = 1");
  if (result.length > 0 && result[0].values.length > 0) {
    return result[0].values[0][0];
  }
  return null;
}

function getAllPathsToNode(targetNodeId) {
  const allPaths = [];
  const rootId = getRootNodeId();
  
  if (!rootId) return allPaths;
  
  function dfs(currentNodeId, path, branches) {
    const node = getNodeById(currentNodeId);
    if (!node) return;
    
    const currentPath = [...path, node];
    const currentBranches = [...branches];
    
    if (currentNodeId === targetNodeId) {
      allPaths.push({
        path: currentPath,
        branches: currentBranches,
        length: currentPath.length
      });
      return;
    }
    
    const outgoingBranches = getOutgoingBranches(currentNodeId);
    for (const branch of outgoingBranches) {
      dfs(branch.to_node_id, currentPath, [...currentBranches, branch]);
    }
  }
  
  dfs(rootId, [], []);
  
  return allPaths;
}

function getNodeDetailWithPaths(nodeId) {
  const node = getNodeById(nodeId);
  if (!node) return null;
  
  const incomingBranch = getIncomingBranch(nodeId);
  const outgoingBranches = getOutgoingBranches(nodeId);
  const allPaths = getAllPathsToNode(nodeId);
  
  const currentNodeId = getCurrentNodeId();
  const isCurrentNode = currentNodeId === nodeId;
  const isOnCurrentPath = getCurrentPath().some(n => n.id === nodeId);
  
  let parentNode = null;
  if (incomingBranch) {
    parentNode = getNodeById(incomingBranch.from_node_id);
  }
  
  const childrenNodes = outgoingBranches.map(branch => ({
    branch,
    node: getNodeById(branch.to_node_id)
  }));
  
  return {
    node,
    parentNode,
    incomingBranch,
    childrenNodes,
    outgoingBranches,
    allPaths,
    isCurrentNode,
    isOnCurrentPath,
    pathCount: allPaths.length
  };
}

function getAllNodes() {
  const db = getDb();
  const result = db.exec(`
    SELECT n.*, 
           b.choice_text as incoming_choice,
           b.is_selected as incoming_is_selected,
           fn.title as from_node_title
    FROM nodes n
    LEFT JOIN branches b ON n.id = b.to_node_id
    LEFT JOIN nodes fn ON b.from_node_id = fn.id
    ORDER BY n.created_at DESC
  `);
  
  const nodes = [];
  if (result.length > 0) {
    const cols = result[0].columns;
    result[0].values.forEach(vals => {
      const node = {};
      cols.forEach((col, i) => {
        node[col] = vals[i];
      });
      nodes.push(node);
    });
  }
  return nodes;
}

function getTimeline() {
  const allNodes = getAllNodes();
  const currentNodeId = getCurrentNodeId();
  const currentPath = getCurrentPath();
  const currentPathIds = new Set(currentPath.map(n => n.id));
  
  const timeline = allNodes.map(node => {
    const incomingBranch = getIncomingBranch(node.id);
    const outgoingBranches = getOutgoingBranches(node.id);
    
    return {
      ...node,
      isCurrent: node.id === currentNodeId,
      isOnCurrentPath: currentPathIds.has(node.id),
      incomingBranch,
      hasBranches: outgoingBranches.length > 0,
      branchCount: outgoingBranches.length
    };
  });
  
  return timeline;
}

app.get('/api/tree', (req, res) => {
  try {
    const db = getDb();
    const rootResult = db.exec("SELECT id FROM nodes WHERE is_root = 1");
    if (rootResult.length === 0 || rootResult[0].values.length === 0) {
      return res.json({ tree: null, currentNode: null, currentPath: [] });
    }
    
    const rootId = rootResult[0].values[0][0];
    const tree = buildTree(rootId, new Set());
    const currentNodeId = getCurrentNodeId();
    const currentNode = getNodeById(currentNodeId);
    const currentPath = getCurrentPath();
    
    res.json({
      tree,
      currentNode,
      currentPath
    });
  } catch (error) {
    console.error('Error getting tree:', error);
    res.status(500).json({ error: 'Failed to get tree' });
  }
});

app.get('/api/current-node', (req, res) => {
  try {
    const currentNodeId = getCurrentNodeId();
    const currentNode = getNodeById(currentNodeId);
    const outgoingBranches = getOutgoingBranches(currentNodeId);
    const currentPath = getCurrentPath();
    
    res.json({
      currentNode,
      branches: outgoingBranches,
      currentPath
    });
  } catch (error) {
    console.error('Error getting current node:', error);
    res.status(500).json({ error: 'Failed to get current node' });
  }
});

app.post('/api/create-branches', (req, res) => {
  try {
    const { fromNodeId, choices } = req.body;
    
    if (!fromNodeId || !choices || !Array.isArray(choices) || choices.length < 2) {
      return res.status(400).json({ error: 'Invalid request: need fromNodeId and at least 2 choices' });
    }
    
    const db = getDb();
    
    const fromNode = getNodeById(fromNodeId);
    if (!fromNode) {
      return res.status(404).json({ error: 'Node not found' });
    }
    
    const existingBranches = getOutgoingBranches(fromNodeId);
    if (existingBranches.length > 0) {
      return res.status(400).json({ error: 'This node already has branches' });
    }
    
    const createdBranches = [];
    
    for (const choice of choices) {
      const nodeId = 'node-' + uuidv4();
      const branchId = 'branch-' + uuidv4();
      
      db.run(`
        INSERT INTO nodes (id, title, description, is_root, is_active)
        VALUES (?, ?, ?, 0, 0)
      `, [nodeId, choice.title, choice.description || '']);
      
      db.run(`
        INSERT INTO branches (id, from_node_id, to_node_id, choice_text, is_selected)
        VALUES (?, ?, ?, ?, 0)
      `, [branchId, fromNodeId, nodeId, choice.choiceText]);
      
      createdBranches.push({
        id: branchId,
        nodeId,
        choiceText: choice.choiceText,
        title: choice.title,
        description: choice.description
      });
    }
    
    saveDatabase();
    
    res.json({
      success: true,
      branches: createdBranches
    });
  } catch (error) {
    console.error('Error creating branches:', error);
    res.status(500).json({ error: 'Failed to create branches' });
  }
});

app.post('/api/select-branch', (req, res) => {
  try {
    const { branchId } = req.body;
    
    if (!branchId) {
      return res.status(400).json({ error: 'Branch ID is required' });
    }
    
    const db = getDb();
    const branchResult = db.exec("SELECT * FROM branches WHERE id = ?", [branchId]);
    
    if (branchResult.length === 0 || branchResult[0].values.length === 0) {
      return res.status(404).json({ error: 'Branch not found' });
    }
    
    const cols = branchResult[0].columns;
    const vals = branchResult[0].values[0];
    const branch = {};
    cols.forEach((col, i) => {
      branch[col] = vals[i];
    });
    
    db.run(`
      UPDATE branches SET is_selected = 0 WHERE from_node_id = ?
    `, [branch.from_node_id]);
    
    db.run(`
      UPDATE branches SET is_selected = 1 WHERE id = ?
    `, [branchId]);
    
    setCurrentNodeId(branch.to_node_id);
    
    const newCurrentNode = getNodeById(branch.to_node_id);
    const currentPath = getCurrentPath();
    
    res.json({
      success: true,
      currentNode: newCurrentNode,
      currentPath
    });
  } catch (error) {
    console.error('Error selecting branch:', error);
    res.status(500).json({ error: 'Failed to select branch' });
  }
});

app.post('/api/rewind', (req, res) => {
  try {
    const { targetNodeId } = req.body;
    
    if (!targetNodeId) {
      return res.status(400).json({ error: 'Target node ID is required' });
    }
    
    const targetNode = getNodeById(targetNodeId);
    if (!targetNode) {
      return res.status(404).json({ error: 'Node not found' });
    }
    
    setCurrentNodeId(targetNodeId);
    
    const currentPath = getCurrentPath();
    
    res.json({
      success: true,
      currentNode: targetNode,
      currentPath
    });
  } catch (error) {
    console.error('Error rewinding:', error);
    res.status(500).json({ error: 'Failed to rewind' });
  }
});

app.get('/api/node/:nodeId', (req, res) => {
  try {
    const { nodeId } = req.params;
    const node = getNodeById(nodeId);
    
    if (!node) {
      return res.status(404).json({ error: 'Node not found' });
    }
    
    const outgoingBranches = getOutgoingBranches(nodeId);
    const incomingBranch = getIncomingBranch(nodeId);
    
    res.json({
      node,
      outgoingBranches,
      incomingBranch
    });
  } catch (error) {
    console.error('Error getting node:', error);
    res.status(500).json({ error: 'Failed to get node' });
  }
});

app.get('/api/node/:nodeId/detail', (req, res) => {
  try {
    const { nodeId } = req.params;
    const detail = getNodeDetailWithPaths(nodeId);
    
    if (!detail) {
      return res.status(404).json({ error: 'Node not found' });
    }
    
    res.json(detail);
  } catch (error) {
    console.error('Error getting node detail:', error);
    res.status(500).json({ error: 'Failed to get node detail' });
  }
});

app.get('/api/nodes', (req, res) => {
  try {
    const nodes = getAllNodes();
    const currentPath = getCurrentPath();
    const currentPathIds = new Set(currentPath.map(n => n.id));
    const currentNodeId = getCurrentNodeId();
    
    const nodesWithStatus = nodes.map(node => ({
      ...node,
      isCurrent: node.id === currentNodeId,
      isOnCurrentPath: currentPathIds.has(node.id)
    }));
    
    res.json({
      nodes: nodesWithStatus,
      total: nodesWithStatus.length,
      currentNodeId
    });
  } catch (error) {
    console.error('Error getting all nodes:', error);
    res.status(500).json({ error: 'Failed to get all nodes' });
  }
});

app.get('/api/timeline', (req, res) => {
  try {
    const timeline = getTimeline();
    const currentPath = getCurrentPath();
    
    res.json({
      timeline,
      currentPath,
      totalNodes: timeline.length
    });
  } catch (error) {
    console.error('Error getting timeline:', error);
    res.status(500).json({ error: 'Failed to get timeline' });
  }
});

app.post('/api/jump-to-node', (req, res) => {
  try {
    const { nodeId } = req.body;
    
    if (!nodeId) {
      return res.status(400).json({ error: 'Node ID is required' });
    }
    
    const targetNode = getNodeById(nodeId);
    if (!targetNode) {
      return res.status(404).json({ error: 'Node not found' });
    }
    
    setCurrentNodeId(nodeId);
    
    const currentPath = getCurrentPath();
    
    res.json({
      success: true,
      currentNode: targetNode,
      currentPath,
      message: `已跳转到节点: ${targetNode.title}`
    });
  } catch (error) {
    console.error('Error jumping to node:', error);
    res.status(500).json({ error: 'Failed to jump to node' });
  }
});

app.listen(PORT, () => {
  console.log(`Life Branching Log Backend running on http://localhost:${PORT}`);
});
