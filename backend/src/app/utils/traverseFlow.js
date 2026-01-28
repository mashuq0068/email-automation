import sendEmail from './sendEmail.js';
import processDelay from './processDelay.js';

export const traverseFlow = async (nodes, edges, recipients) => {
  const map = Object.fromEntries(nodes.map(n => [n.id, n]));
  const adj = {};

  edges.forEach(e => {
    if (!adj[e.source]) adj[e.source] = [];
    adj[e.source].push(e.target);
  });

  const start = nodes.find(n => n.type === 'start');
  const visited = new Set();
  const log = [];

  const exec = async (id) => {
    if (!id || visited.has(id)) return;
    visited.add(id);

    const node = map[id];
    if (!node) return;

    const entry = { nodeId: id, type: node.type, status: 'processing' };
    log.push(entry);

    if (node.type === 'action') {
      entry.results = [];
      for (const email of recipients) {
        const result = await sendEmail(node.data?.message || 'No message', email);
        entry.results.push({
          recipientEmail: email,
          emailResult: result
        });
      }
    }

    if (node.type === 'delay') {
      await processDelay(node.data);
    }

    entry.status = 'completed';

    for (const next of adj[id] || []) {
      await exec(next);
    }
  };

  await exec(start.id);
  return log;
};
