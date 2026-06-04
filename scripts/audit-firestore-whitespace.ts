/**
 * Audit the dashboard's Firestore docs for whitespace gremlins.
 *
 * Manual Firestore-console entry silently injects leading/trailing spaces and
 * newlines into both FIELD NAMES and STRING VALUES. Because JS key/string
 * matching is exact, a key like " aggregateStats" or a value like "business\n"
 * reads as missing/non-matching with NO error — the UI just shows 0 or routes
 * to the wrong view. This script flags every such case so you can fix it
 * (ideally by re-running scripts/seed-demo.ts, which writes clean data).
 *
 * Read-only. Run with the same creds as the seed script:
 *   $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\path\to\service-account.json"
 *   npx tsx scripts/audit-firestore-whitespace.ts
 */

import * as admin from 'firebase-admin';

const COMPANY_ID = 'greenhabits';
const ADMIN_UID = 'Xg4OQ4UCzMMSDZHd120zMCGvKMf1';

interface Finding {
  doc: string;
  location: string; // "key" or "value at <field>"
  raw: string;      // JSON.stringify so whitespace is visible
}

const dirty = (s: string): boolean => s !== s.trim() || /[\n\r\t]/.test(s);

// Walk an object: flag any key OR string value carrying whitespace.
function scan(docPath: string, obj: Record<string, unknown>, prefix = ''): Finding[] {
  const out: Finding[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const fieldPath = prefix ? `${prefix}.${key}` : key;
    if (dirty(key)) {
      out.push({ doc: docPath, location: `KEY name`, raw: JSON.stringify(key) });
    }
    if (typeof value === 'string' && dirty(value)) {
      out.push({ doc: docPath, location: `value at "${fieldPath}"`, raw: JSON.stringify(value) });
    } else if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof admin.firestore.Timestamp)) {
      out.push(...scan(docPath, value as Record<string, unknown>, fieldPath));
    }
  }
  return out;
}

export async function audit(db: admin.firestore.Firestore): Promise<Finding[]> {
  const findings: Finding[] = [];

  const company = await db.collection('companies').doc(COMPANY_ID).get();
  if (company.exists) findings.push(...scan(`companies/${COMPANY_ID}`, company.data()!));

  const user = await db.collection('users').doc(ADMIN_UID).get();
  if (user.exists) {
    // Only the routing-relevant fields matter, but scan the whole doc for keys.
    const data = user.data()!;
    findings.push(...scan(`users/${ADMIN_UID}`, { role: data.role, companyId: data.companyId }));
  }

  // Every validation_jobs doc — companyId/status/type values gate the feed query.
  const jobs = await db.collection('validation_jobs').get();
  for (const j of jobs.docs) {
    const d = j.data();
    findings.push(...scan(`validation_jobs/${j.id}`, {
      companyId: d.companyId,
      status: d.status,
      type: d.type,
      category: d.category,
    }));
  }

  return findings;
}

async function main(): Promise<void> {
  if (admin.apps.length === 0) {
    const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    admin.initializeApp(
      key ? { credential: admin.credential.cert(JSON.parse(key)) } : undefined,
    );
  }
  const db = admin.firestore();
  console.log('Auditing dashboard docs for whitespace in keys/values...\n');
  const findings = await audit(db);

  if (findings.length === 0) {
    console.log('✓ Clean — no whitespace found in any audited key or value.');
    return;
  }
  console.log(`✗ Found ${findings.length} whitespace issue(s):\n`);
  for (const f of findings) {
    console.log(`  ${f.doc}\n    ${f.location}: ${f.raw}`);
  }
  console.log('\nFix by re-running: npx tsx scripts/seed-demo.ts (writes clean data).');
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Audit failed:', err);
    process.exit(1);
  });
}
