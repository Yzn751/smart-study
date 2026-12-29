// Stub added 2026-12-29 during local integration: original V13 file was
// missing from both the repo and the V23 delta. summary-v12.js accesses
// StudyFoundationVisualV13 with optional chaining, so an empty provider
// is safe; foundation diagrams/tables from V13 simply do not appear.
globalThis.StudyFoundationVisualV13 = { get() { return null; } };
