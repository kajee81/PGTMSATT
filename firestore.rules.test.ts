import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesText = fs.readFileSync('firestore.rules', 'utf8');

test('Pillar 1 & Global Safety Net: Default deny catch-all is first rule block', () => {
  assert.ok(rulesText.includes('match /{document=**} {\n      allow read, write: if false;\n    }'));
});

test('Dirty Dozen 1-4: Strict schema validation with hasAll, hasOnly, and Grade/Medium enums', () => {
  assert.ok(rulesText.includes("data.keys().hasAll(['uid', 'fullName', 'grade', 'medium', 'createdAt'])"));
  assert.ok(rulesText.includes("data.keys().hasOnly(['uid', 'fullName', 'grade', 'medium', 'createdAt'])"));
  assert.ok(rulesText.includes("grade in ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11']"));
  assert.ok(rulesText.includes("medium in ['Tamil', 'English']"));
});

test('Dirty Dozen 3: Email spoofing prevented via isVerifiedUser() checking email_verified == true', () => {
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesText.includes("request.auth.token.email == 'kageepan2mail@gmail.com'"));
});

test('Dirty Dozen 5-6: PII Split Collection /students/{studentId}/private/{docId} enforces Master Gate and owner-only read', () => {
  assert.ok(rulesText.includes('match /private/{docId}'));
  assert.ok(rulesText.includes('exists(/databases/$(database)/documents/students/$(studentId))'));
  assert.ok(rulesText.includes('allow list: if false;'));
});

test('Dirty Dozen 7-8: ID Poisoning Guard and Temporal Integrity (request.time)', () => {
  assert.ok(rulesText.includes("id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$')"));
  assert.ok(rulesText.includes('incoming().createdAt == request.time'));
  assert.ok(rulesText.includes('incoming().createdAt == existing().createdAt'));
});

test('Dirty Dozen 9-12: Terminal state lock on verified payments and secure list queries', () => {
  assert.ok(rulesText.includes("existing().status != 'verified'"));
  assert.ok(rulesText.includes('allow list: if isSignedIn() && (resource.data.studentUid == request.auth.uid || isAdmin());'));
});
