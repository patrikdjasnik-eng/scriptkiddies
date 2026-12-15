import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateLabScope } from '../src/security/scopeGuard.ts';

const mission = 'staging.noname-logistics.test';

test('allows a direct target belonging to the active mission', () => {
  assert.deepEqual(evaluateLabScope('nmap -sV staging.noname-logistics.test', mission), {
    allowed: true,
    target: mission,
    reason: 'in-scope'
  });
});

test('allows the documented IP alias for the staging mission', () => {
  assert.equal(evaluateLabScope('nmap 10.20.0.24', mission).allowed, true);
});

test('blocks a direct out-of-scope target', () => {
  assert.deepEqual(evaluateLabScope('curl https://outside.example/api', mission), {
    allowed: false,
    target: 'outside.example',
    reason: 'outside-mission'
  });
});

test('checks every command in a semicolon-separated chain', () => {
  const result = evaluateLabScope(
    'nmap staging.noname-logistics.test; curl https://outside.example',
    mission
  );
  assert.equal(result.allowed, false);
  assert.equal(result.target, 'outside.example');
});

test('checks commands connected by a pipeline', () => {
  const result = evaluateLabScope(
    'nmap staging.noname-logistics.test | curl https://outside.example',
    mission
  );
  assert.equal(result.allowed, false);
  assert.equal(result.target, 'outside.example');
});

test('checks a URL passed through an equals-style option', () => {
  const result = evaluateLabScope('curl --url=https://outside.example/path', mission);
  assert.equal(result.allowed, false);
  assert.equal(result.target, 'outside.example');
});

test('rejects network commands without an explicit target', () => {
  assert.equal(evaluateLabScope('nmap -sV', mission).reason, 'missing-target');
});

test('does not split separators inside quoted arguments', () => {
  assert.equal(
    evaluateLabScope('curl -H "X-Note: one; two" https://staging.noname-logistics.test', mission).allowed,
    true
  );
});

test('fails closed on shell command substitution', () => {
  assert.equal(evaluateLabScope('curl "$(whoami)"', mission).allowed, false);
});

test('checks PowerShell call-operator invocations', () => {
  const result = evaluateLabScope('& curl https://outside.example', mission);
  assert.equal(result.allowed, false);
  assert.equal(result.target, 'outside.example');
});
