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

const { runDig, runDocker, runGobuster, runHashcat, runIpconfig, runJohn, runNikto, runNslookup, runTestssl, runWhois, runYara } = await import(engineUrl);

assert.equal(runIpconfig('ipconfig').exitCode, 0);
assert.match(output(runIpconfig('ipconfig')), /10\.20\.0\.15/);
assert.match(output(runIpconfig('ipconfig /all')), /DNS Servers/);
assert.equal(runIpconfig('ipconfig /flushdns').exitCode, 2);
assert.match(output(runNslookup('nslookup staging.noname-logistics.test')), /10\.20\.0\.24/);
assert.match(output(runNslookup('nslookup -type=MX noname-logistics.test')), /mail\.noname-logistics\.test/);
assert.equal(runNslookup('nslookup staging.noname-logistics.test 8.8.8.8').exitCode, 2);
assert.equal(runNslookup('nslookup example.com').exitCode, 2);
assert.match(output(runNslookup('nslookup -type=CNAME www.noname-logistics.test')), /staging\.noname-logistics\.test/);
assert.equal(runNslookup('nslookup missing.noname-logistics.test').exitCode, 1);
assert.match(output(runDig('dig staging.noname-logistics.test A +short')), /10\.20\.0\.24/);
assert.match(output(runDig('dig @resolver.lab noname-logistics.test MX +short')), /mail\.noname-logistics\.test/);
assert.equal(runDig('dig @8.8.8.8 staging.noname-logistics.test').exitCode, 2);
assert.equal(runDig('dig example.com').exitCode, 2);
assert.match(output(runDig('dig www.noname-logistics.test CNAME +short')), /staging\.noname-logistics\.test/);
assert.equal(runDig('dig staging.noname-logistics.test +trace').exitCode, 2);
assert.match(output(runWhois('whois noname-logistics.test')), /NoName Logistics/);
assert.equal(runWhois('whois example.com').exitCode, 2);

assert.match(output(runGobuster('gobuster dir -u https://staging.noname-logistics.test')), /\/api\/docs/);
assert.match(output(runGobuster('gobuster dir -u https://staging.noname-logistics.test -s 403')), /\/admin/);
assert.doesNotMatch(output(runGobuster('gobuster dir -u https://staging.noname-logistics.test -s 403')), /\/api\/docs/);
assert.match(output(runGobuster('gobuster dir -u staging.noname-logistics.test -x txt')), /\/robots\.txt/);
assert.equal(runGobuster('gobuster dir -u https://example.com').exitCode, 2);
assert.equal(runGobuster('gobuster dir -u https://staging.noname-logistics.test/admin').exitCode, 2);
assert.equal(runGobuster('gobuster dir -u https://staging.noname-logistics.test -w /etc/passwd').exitCode, 2);
assert.equal(runGobuster('gobuster dir -u https://staging.noname-logistics.test -x exe').exitCode, 2);
assert.equal(runGobuster('gobuster dns -d staging.noname-logistics.test').exitCode, 2);
assert.equal(runGobuster('gobuster dir -u https://staging.noname-logistics.test --wildcard').exitCode, 2);
assert.match(output(runNikto('nikto -h staging.noname-logistics.test')), /X-Content-Type-Options/);
assert.match(output(runNikto('nikto -h portal.cloudnote.test -Display 2')), /Strict-Transport-Security/);
assert.equal(runNikto('nikto -h https://example.com').exitCode, 2);
assert.equal(runNikto('nikto -h staging.noname-logistics.test -Display 9').exitCode, 2);
assert.equal(runNikto('nikto -h staging.noname-logistics.test -Plugins all').exitCode, 2);
assert.match(output(runTestssl('testssl portal.cloudnote.test')), /TLS 1\.0 is enabled/);
assert.match(output(runTestssl('testssl catalog.greencart.test --fast')), /TLS 1\.3/);
assert.doesNotMatch(output(runTestssl('testssl catalog.greencart.test --fast')), /Cipher fixtures/);
assert.match(output(runTestssl('testssl portal.cloudnote.test --warnings')), /TLS 1\.0 is enabled/);
assert.doesNotMatch(output(runTestssl('testssl portal.cloudnote.test --warnings')), /Protocols:/);
assert.equal(runTestssl('testssl api.northstar.test').exitCode, 1);
assert.equal(runTestssl('testssl example.com').exitCode, 2);
assert.equal(runTestssl('testssl portal.cloudnote.test --json').exitCode, 2);
assert.equal(runTestssl('testssl portal.cloudnote.test extra.test').exitCode, 2);
assert.match(output(runYara('yara lab-rules.yar logs/')), /Suspicious_Persistence_Artifact/);
assert.match(output(runYara('yara -s lab-rules.yar logs/updater_tmp.log')), /matched string/);
assert.equal(runYara('yara lab-rules.yar logs/auth.log').exitCode, 1);
assert.equal(runYara('yara lab-rules.yar /etc/passwd').exitCode, 2);
assert.equal(runYara('yara /tmp/custom.yar logs/').exitCode, 2);
assert.equal(runYara('yara -r lab-rules.yar logs/').exitCode, 2);
assert.equal(runYara('yara lab-rules.yar logs/ extra').exitCode, 2);
assert.match(output(runJohn('john --show lab-demo-hashes.txt')), /training-user-01:password/);
assert.match(output(runJohn('john --show --format=raw-sha256 lab-demo-hashes.txt')), /raw-sha256/);
assert.doesNotMatch(output(runJohn('john --show --format=bcrypt lab-demo-hashes.txt')), /training-user-01:password/);
assert.equal(runJohn('john lab-demo-hashes.txt').exitCode, 2);
assert.equal(runJohn('john --show /etc/shadow').exitCode, 2);
assert.equal(runJohn('john --show --format=nt lab-demo-hashes.txt').exitCode, 2);
assert.equal(runJohn('john --show --format=raw-sha256 --format=bcrypt lab-demo-hashes.txt').exitCode, 2);
assert.match(output(runHashcat('hashcat --show lab-demo-hashes.txt')), /training-user-01:password/);
assert.match(output(runHashcat('hashcat --show -m 3200 lab-demo-hashes.txt')), /bcrypt/);
assert.doesNotMatch(output(runHashcat('hashcat --show -m 3200 lab-demo-hashes.txt')), /training-user-01:password/);
assert.equal(runHashcat('hashcat --show -m 999 lab-demo-hashes.txt').exitCode, 2);
assert.equal(runHashcat('hashcat --show -m 1400 -m 3200 lab-demo-hashes.txt').exitCode, 2);
assert.equal(runHashcat('hashcat -a 0 lab-demo-hashes.txt').exitCode, 2);
assert.equal(runHashcat('hashcat --show /etc/shadow').exitCode, 2);
const dockerRunning = [{ id: 'c12345', image: 'bh-nginx:training', name: 'web', status: 'running', ports: 'internal:80/tcp' }];
const dockerStopped = [{ ...dockerRunning[0], status: 'stopped' }];
assert.match(output(runDocker('docker ps', dockerRunning)), /web/);
assert.doesNotMatch(output(runDocker('docker ps', dockerStopped)), /web/);
assert.match(output(runDocker('docker ps -a', dockerStopped)), /web/);
assert.match(output(runDocker('docker images', [])), /bh-python:lab/);
assert.deepEqual(runDocker('docker run -d --name api bh-python:lab', []).action, { type: 'run', image: 'bh-python:lab', name: 'api' });
assert.equal(runDocker('docker run --name web bh-nginx:training', dockerRunning).exitCode, 2);
assert.equal(runDocker('docker run -p 8080:80 bh-nginx:training', []).exitCode, 2);
assert.equal(runDocker('docker run unknown:latest', []).exitCode, 2);
assert.deepEqual(runDocker('docker start web', dockerStopped).action, { type: 'start', target: 'web' });
assert.deepEqual(runDocker('docker stop c12345', dockerRunning).action, { type: 'stop', target: 'c12345' });
assert.equal(runDocker('docker rm web', dockerRunning).exitCode, 2);
assert.deepEqual(runDocker('docker rm web', dockerStopped).action, { type: 'rm', target: 'web' });
assert.equal(runDocker('docker stop missing', dockerRunning).exitCode, 2);
assert.equal(runDocker('docker ps --format json', dockerRunning).exitCode, 2);
assert.equal(runDocker('docker run --name "broken bh-nginx:training', []).exitCode, 2);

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

const evidenceSource = await readFile(new URL('../src/lab-tools/evidence.ts', import.meta.url), 'utf8');
const evidenceCompiled = ts.transpileModule(evidenceSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  reportDiagnostics: true
});
assert.equal((evidenceCompiled.diagnostics ?? []).filter(item => item.category === ts.DiagnosticCategory.Error).length, 0);
const evidenceUrl = 'data:text/javascript;base64,' + Buffer.from(evidenceCompiled.outputText).toString('base64');
const { createLabEvidence, readLabEvidence, findLabEvidence } = await import(evidenceUrl);
const memory = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: key => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
    removeItem: key => memory.delete(key)
  }
});
const evidenceRecord = createLabEvidence({
  name: 'recon-baseline',
  missionId: 'recon-01',
  target: 'staging.noname-logistics.test',
  command: 'nmap -sV staging.noname-logistics.test',
  output: ['80/tcp open http']
});
assert.equal(evidenceRecord.source, 'terminal');
assert.equal(evidenceRecord.simulated, true);
assert.equal(readLabEvidence().length, 1);
assert.equal(findLabEvidence([evidenceRecord.id]).length, 1);
memory.set('rh-lab-evidence-v1', JSON.stringify([evidenceRecord, { ...evidenceRecord, id: 'forged', simulated: false }]));
assert.equal(readLabEvidence().length, 1);
const clippedEvidence = createLabEvidence({
  name: 'x'.repeat(100),
  missionId: null,
  target: null,
  command: null,
  output: []
});
assert.equal(clippedEvidence.name.length, 64);

for (const path of ['src/BountyHub.tsx', 'src/AcademyHub.tsx', 'src/LaptopLab.tsx']) {
  const componentSource = await readFile(new URL('../' + path, import.meta.url), 'utf8');
  const componentCompiled = ts.transpileModule(componentSource, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    reportDiagnostics: true
  });
  const componentErrors = (componentCompiled.diagnostics ?? []).filter(item => item.category === ts.DiagnosticCategory.Error);
  assert.equal(componentErrors.length, 0, path + ' must transpile without syntax diagnostics');
}
const laptopIntegration = await readFile(new URL('../src/LaptopLab.tsx', import.meta.url), 'utf8');
assert.ok(laptopIntegration.includes("evidence show "), 'Terminal must expose evidence record detail lookup');
assert.ok(laptopIntegration.includes('runDocker(command, containers)'), 'Docker CLI must use the shared container state');
const bountyIntegration = await readFile(new URL('../src/BountyHub.tsx', import.meta.url), 'utf8');
assert.ok(bountyIntegration.includes('readLabEvidence()') && bountyIntegration.includes('evidenceRefs'), 'Bounty Hub must load and reference shared lab evidence');
assert.ok(bountyIntegration.includes("item.source==='terminal'&&item.simulated===true"), 'Bounty Hub must reject non-lab evidence references');

const bountyCss = await readFile(new URL('../src/bounty-hub.css', import.meta.url), 'utf8');
assert.equal((bountyCss.match(/{/g) ?? []).length, (bountyCss.match(/}/g) ?? []).length, 'BountyHub CSS braces must be balanced');

console.log('PASS: 109 deterministic DNS/web/TLS/YARA/password/Docker/Nmap/SQLMap/tokenizer/evidence/integration/component checks');
