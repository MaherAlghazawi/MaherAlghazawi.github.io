// Run with Node.js 20+: node examples/lead-dedup/index.mjs
import assert from 'node:assert/strict';

/**
 * Accepts canonical CRM contact keys or their formatted display equivalent.
 * These keys are deliberately synthetic; a production integration would
 * validate and normalize phone numbers with an explicit country context.
 */
function contactKey(value) {
  if (typeof value !== 'string') return null;
  const key = value.trim().toUpperCase().replace(/[\s-]/g, '');
  return /^DEMO\d{4}$/.test(key) ? key : null;
}

function partitionLeads(incoming, savedContacts) {
  const seen = new Set(savedContacts.map(contactKey).filter(Boolean));
  const insert = [];
  const skipped = [];

  for (const lead of incoming) {
    const key = contactKey(lead.contact);
    if (!key || seen.has(key)) {
      skipped.push({ id: lead.id, reason: key ? 'duplicate' : 'invalid contact key' });
      continue;
    }
    seen.add(key);
    insert.push({ id: lead.id, contact: key });
  }
  return { insert, skipped };
}

const sample = [
  { id: 'existing', contact: 'Demo-0100' },
  { id: 'new', contact: ' demo 0101 ' },
  { id: 'same batch', contact: 'DEMO-0101' },
  { id: 'invalid', contact: 'unverified' },
];
const firstRun = partitionLeads(sample, ['DEMO0100']);
// A rerun after saving the first insert must produce no additional writes.
const secondRun = partitionLeads(sample, ['DEMO0100', ...firstRun.insert.map((row) => row.contact)]);
assert.deepEqual(firstRun.insert, [{ id: 'new', contact: 'DEMO0101' }]);
assert.deepEqual(firstRun.skipped.map((row) => row.reason), ['duplicate', 'duplicate', 'invalid contact key']);
assert.deepEqual(secondRun.insert, []);
console.log(JSON.stringify({ firstRun, secondRun }, null, 2));
