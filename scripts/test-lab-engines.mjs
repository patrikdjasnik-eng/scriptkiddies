import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/lab-tools/engines.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  reportDiagnostics: true
});
const errors = (compiled.diagnostics ?? []).filter(item => item.category === ts.DiagnosticCategory.Error);
assert.equal(errors.length, 0, 'Engine TypeScript must transpile without syntax diagnostics');
const engineUrl = 'data:text/javascript;base64,' + Buffer.from(compiled.outputText).toString('base64');
const { runNmap, runSqlmap, tokenizeLabCommand } = await import(engineUrl);
const output = result => result.lines.map(line => line.text).join('\n');

const nmap = runNmap('nmap -sV -p 22,80 staging.noname-logistics.test');
assert.equal(nmap.exitCode, 0);
assert.match(output(nmap), /OpenSSH 9\.2/);
assert.match(output(nmap), /nginx 1\.24\.0/);
assert.match(output(runNmap('nmap -sU -p 53 staging.noname-logistics.test')), /closed/);
assert.equal(runNmap('nmap -p 70000 staging.noname-logistics.test').exitCode, 2);
assert.equal(runNmap('nmap -oN scan.txt staging.noname-logistics.test').exitCode, 2);
assert.equal(runNmap('nmap example.com').exitCode, 2);
assert.equal(runNmap('nmap "unterminated').exitCode, 2);

const sqlmap = runSqlmap('sqlmap -u "https://catalog.greencart.test/item?id=1"');
assert.equal(sqlmap.exitCode, 0);
assert.match(output(sqlmap), /appears injectable/);
assert.match(output(sqlmap), /GET · parameter=id/);
assert.equal(runSqlmap('sqlmap -u "https://catalog.greencart.test/item?id=1" --method=DELETE').exitCode, 2);
const negative = runSqlmap('sqlmap -u "https://catalog.greencart.test/item?category=books" -p category');
assert.equal(negative.exitCode, 0);
assert.match(output(negative), /no injectable behavior/);
const post = runSqlmap('sqlmap -u "https://catalog.greencart.test/item" --method=POST --data="id=1" -p id --technique=E');
assert.equal(post.exitCode, 0);
assert.match(output(post), /POST/);
assert.match(output(post), /error-based/);
assert.equal(runSqlmap('sqlmap -u "https://catalog.greencart.test/item?id=1" --method=POST --data="category=books" -p id').exitCode, 2);
assert.equal(runSqlmap('sqlmap -u "https://catalog.greencart.test/item?id=1" --cookie=invalid').exitCode, 2);
assert.equal(runSqlmap('sqlmap -u "https://catalog.greencart.test/item?id=1" --dbms=postgresql').exitCode, 2);
assert.equal(runSqlmap('sqlmap -u "https://example.com/item?id=1"').exitCode, 2);
assert.equal(runSqlmap('sqlmap -u "https://catalog.greencart.test/item?id=1" --technique=Z').exitCode, 2);
assert.deepEqual(tokenizeLabCommand('nmap -p "22, 80" host'), ['nmap', '-p', '22, 80', 'host']);

console.log('PASS: 24 deterministic Nmap/sqlmap/tokenizer checks');
