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

app.listen(PORT, () => {
  console.log(`Life Branching Log Backend running on http://localhost:${PORT}`);
});
