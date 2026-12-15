export type LabToolLine = { text: string; tone?: 'good' | 'warn' | 'error' | 'muted' };
export type LabToolResult = { lines: LabToolLine[]; exitCode: number; supported: string[] };

export function tokenizeLabCommand(input: string): string[] {
  const tokens: string[] = [];
  let value = '';
  let quote: '"' | "'" | null = null;
  let escaped = false;
  let active = false;
  for (const char of input) {
    if (escaped) { value += char; escaped = false; active = true; continue; }
    if (char === '\\' && quote !== "'") { escaped = true; active = true; continue; }
    if (quote) { if (char === quote) quote = null; else value += char; active = true; continue; }
    if (char === '"' || char === "'") { quote = char; active = true; continue; }
    if (/\s/.test(char)) { if (active) tokens.push(value); value = ''; active = false; continue; }
    value += char; active = true;
  }
  if (escaped) value += '\\';
  if (quote) return ['__LEX_ERROR_UNCLOSED_QUOTE__'];
  if (active) tokens.push(value);
  return tokens;
}

const fail = (message: string, supported: string[]): LabToolResult =>
  ({ lines: [{ text: message, tone: 'error' }], exitCode: 2, supported });
const ok = (lines: LabToolLine[], supported: string[]): LabToolResult =>
  ({ lines, exitCode: 0, supported });

type PortFixture = { port: number; protocol: 'tcp' | 'udp'; state: 'open' | 'closed' | 'filtered'; service: string; version?: string; reason: string };
type HostFixture = { names: string[]; address: string; latency: string; os: string; ports: PortFixture[] };

const inventory: HostFixture[] = [
  { names: ['staging.noname-logistics.test', 'noname-logistics.test'], address: '10.20.0.24', latency: '0.012s', os: 'Linux 6.x (fixture fingerprint)', ports: [
    { port: 22, protocol: 'tcp', state: 'open', service: 'ssh', version: 'OpenSSH 9.2', reason: 'syn-ack' },
    { port: 53, protocol: 'udp', state: 'closed', service: 'domain', reason: 'port-unreach' },
    { port: 80, protocol: 'tcp', state: 'open', service: 'http', version: 'nginx 1.24.0', reason: 'syn-ack' },
    { port: 443, protocol: 'tcp', state: 'open', service: 'https', version: 'nginx 1.24.0', reason: 'syn-ack' },
    { port: 3000, protocol: 'tcp', state: 'open', service: 'http', version: 'Node.js API (fixture)', reason: 'syn-ack' },
    { port: 3306, protocol: 'tcp', state: 'filtered', service: 'mysql', reason: 'no-response' }
  ]},
  { names: ['portal.cloudnote.test'], address: '10.20.0.31', latency: '0.018s', os: 'Linux 6.x (fixture fingerprint)', ports: [
    { port: 22, protocol: 'tcp', state: 'closed', service: 'ssh', reason: 'reset' },
    { port: 80, protocol: 'tcp', state: 'open', service: 'http', version: 'nginx 1.24.0', reason: 'syn-ack' },
    { port: 443, protocol: 'tcp', state: 'open', service: 'https', version: 'nginx 1.24.0', reason: 'syn-ack' }
  ]},
  { names: ['catalog.greencart.test'], address: '10.20.0.41', latency: '0.021s', os: 'Linux 6.x (fixture fingerprint)', ports: [
    { port: 80, protocol: 'tcp', state: 'open', service: 'http', version: 'Caddy 2.8 (fixture)', reason: 'syn-ack' },
    { port: 443, protocol: 'tcp', state: 'open', service: 'https', version: 'Caddy 2.8 (fixture)', reason: 'syn-ack' },
    { port: 5432, protocol: 'tcp', state: 'filtered', service: 'postgresql', reason: 'no-response' }
  ]}
];

type DnsRecordType = 'A' | 'AAAA' | 'MX' | 'NS' | 'TXT' | 'CNAME';
const dnsInventory: Record<string, Partial<Record<DnsRecordType, string[]>>> = {
  'staging.noname-logistics.test': { A: ['10.20.0.24'], MX: ['10 mail.noname-logistics.test'], NS: ['ns1.lab.test'], TXT: ['"v=spf1 include:mail.noname-logistics.test -all"'] },
  'www.noname-logistics.test': { CNAME: ['staging.noname-logistics.test'] },
  'noname-logistics.test': { A: ['10.20.0.24'], MX: ['10 mail.noname-logistics.test'], NS: ['ns1.lab.test'], TXT: ['"v=spf1 include:mail.noname-logistics.test -all"'] },
  'catalog.greencart.test': { A: ['10.20.0.41'], NS: ['ns1.lab.test'] },
  'portal.cloudnote.test': { A: ['10.20.0.31'], NS: ['ns1.lab.test'] },
  'api.northstar.test': { A: ['10.20.0.52'], NS: ['ns1.lab.test'] },
  'mail.noname-logistics.test': { A: ['10.20.0.25'] },
  'ns1.lab.test': { A: ['10.20.0.2'] }
};
const DNS_TYPES: DnsRecordType[] = ['A', 'AAAA', 'MX', 'NS', 'TXT', 'CNAME'];
const DNS_RESOLVERS = new Set(['resolver.lab', '10.20.0.1']);

function dnsAnswers(host: string, type: DnsRecordType): string[] {
  return Object.prototype.hasOwnProperty.call(dnsInventory, host) ? (dnsInventory[host]?.[type] ?? []) : [];
}

export function runIpconfig(input: string): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('ipconfig: unterminated quoted argument.', ['/all']);
  if (args.some(arg => !/^\/all$/i.test(arg)) || args.length > 1) return fail('ipconfig: unsupported option. This lab build supports only ipconfig and ipconfig /all.', ['/all']);
  const detailed = args.length === 1;
  const lines: LabToolLine[] = [
    { text: 'Windows IP Configuration · BH-LAB', tone: 'good' },
    { text: 'Ethernet adapter LabNet:' },
    { text: '   Connection-specific DNS Suffix  . : lab' },
    { text: '   IPv4 Address. . . . . . . . . . . : 10.20.0.15' },
    { text: '   Subnet Mask . . . . . . . . . . . : 255.255.255.0' },
    { text: '   Default Gateway . . . . . . . . . : 10.20.0.1' }
  ];
  if (detailed) lines.push(
    { text: '   Physical Address. . . . . . . . . : 02-52-48-00-00-15' },
    { text: '   DHCP Enabled. . . . . . . . . . . : Yes' },
    { text: '   DHCP Server . . . . . . . . . . . : 10.20.0.1' },
    { text: '   DNS Servers . . . . . . . . . . . : 10.20.0.1' },
    { text: '   NetBIOS over Tcpip. . . . . . . . : Disabled' }
  );
  lines.push({ text: 'SIMULATION: adapter data belongs to the isolated lab workstation.', tone: 'muted' });
  return ok(lines, ['/all']);
}

export function runNslookup(input: string): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  const supported = ['-type=A|AAAA|MX|NS|TXT|CNAME', '<lab-host>', '[resolver.lab]'];
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('nslookup: unterminated quoted argument.', supported);
  if (!args.length || args.includes('--help') || args.includes('-h')) return ok([
    { text: 'Nslookup · BH-LAB DNS fixture', tone: 'good' },
    { text: 'Usage: nslookup [-type=TYPE] <lab-host> [resolver.lab]' },
    { text: 'Supported types: ' + DNS_TYPES.join(', ') },
    { text: 'Only the local resolver and fictional .test/.lab records are available.', tone: 'muted' }
  ], supported);
  let type: DnsRecordType = 'A';
  const positional: string[] = [];
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (/^-type=/i.test(arg)) {
      const value = arg.slice(arg.indexOf('=') + 1).toUpperCase();
      if (!DNS_TYPES.includes(value as DnsRecordType)) return fail('nslookup: unsupported record type: ' + value, supported);
      type = value as DnsRecordType;
    } else if (/^-type$/i.test(arg)) {
      const value = (args[++i] ?? '').toUpperCase();
      if (!DNS_TYPES.includes(value as DnsRecordType)) return fail('nslookup: -type requires A, AAAA, MX, NS, TXT or CNAME.', supported);
      type = value as DnsRecordType;
    } else if (arg.startsWith('-')) return fail('nslookup: unsupported option: ' + arg, supported);
    else positional.push(arg);
  }
  if (positional.length < 1 || positional.length > 2) return fail('nslookup: specify one lab hostname and optionally resolver.lab.', supported);
  const host = positional[0].toLowerCase().replace(/\.$/, '');
  if (!host.endsWith('.test') && !host.endsWith('.lab')) return fail('dig: external hostnames are blocked; use a fictional .test or .lab target.', supported);
  if (!host.endsWith('.test') && !host.endsWith('.lab')) return fail('nslookup: external hostnames are blocked; use a fictional .test or .lab target.', supported);
  const resolver = positional[1] ?? 'resolver.lab';
  if (!DNS_RESOLVERS.has(resolver.toLowerCase())) return fail('nslookup: resolver is outside the lab allowlist.', supported);
  const answers = dnsAnswers(host, type);
  const lines: LabToolLine[] = [
    { text: 'Server:  ' + resolver, tone: 'muted' },
    { text: 'Address: 10.20.0.1' },
    { text: '' },
    { text: 'Name:    ' + host }
  ];
  if (answers.length) lines.push(...answers.map(answer => ({ text: type + ':     ' + answer, tone: 'good' as const })));
  else lines.push({ text: Object.prototype.hasOwnProperty.call(dnsInventory, host) ? '*** No ' + type + ' records available' : '*** resolver.lab: NXDOMAIN', tone: 'warn' });
  lines.push({ text: 'SIMULATION: local DNS fixture only; no resolver query was sent.', tone: 'muted' });
  return { lines, exitCode: answers.length ? 0 : 1, supported };
}

export function runDig(input: string): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  const supported = ['@resolver.lab', '-t TYPE', '-p 53', '+short', '+noall', '+answer'];
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('dig: unterminated quoted argument.', supported);
  if (!args.length || args.includes('--help') || args.includes('-h')) return ok([
    { text: 'DiG 9.x · BH-LAB DNS fixture', tone: 'good' },
    { text: 'Usage: dig [@resolver.lab] <lab-host> [TYPE] [+short|+noall +answer]' },
    { text: 'Types: ' + DNS_TYPES.join(', ') + ' · Port: 53 only' },
    { text: 'Supported options: ' + supported.join(', '), tone: 'muted' }
  ], supported);
  let resolver = 'resolver.lab', type: DnsRecordType = 'A', short = false, noall = false, answerOnly = false;
  const positional: string[] = [];
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg.startsWith('@')) resolver = arg.slice(1);
    else if (/^-t$/i.test(arg)) {
      const value = (args[++i] ?? '').toUpperCase();
      if (!DNS_TYPES.includes(value as DnsRecordType)) return fail('dig: -t requires A, AAAA, MX, NS, TXT or CNAME.', supported);
      type = value as DnsRecordType;
    } else if (/^-p$/i.test(arg)) {
      if ((args[++i] ?? '') !== '53') return fail('dig: this lab resolver supports DNS port 53 only.', supported);
    } else if (arg === '+short') short = true;
    else if (arg === '+noall') noall = true;
    else if (arg === '+answer') answerOnly = true;
    else if (arg.startsWith('+')) return fail('dig: unsupported display option: ' + arg, supported);
    else if (arg.startsWith('-')) return fail('dig: unsupported option: ' + arg, supported);
    else positional.push(arg);
  }
  if (!DNS_RESOLVERS.has(resolver.toLowerCase())) return fail('dig: resolver is outside the lab allowlist.', supported);
  if (positional.length < 1 || positional.length > 2) return fail('dig: specify one lab hostname and optionally a record type.', supported);
  if (positional[1]) {
    const value = positional[1].toUpperCase();
    if (!DNS_TYPES.includes(value as DnsRecordType)) return fail('dig: unsupported record type: ' + value, supported);
    type = value as DnsRecordType;
  }
  const host = positional[0].toLowerCase().replace(/\.$/, '');
  const answers = dnsAnswers(host, type);
  if (short) return { lines: answers.length ? answers.map(answer => ({ text: answer, tone: 'good' as const })) : [{ text: Object.prototype.hasOwnProperty.call(dnsInventory, host) ? '; no ' + type + ' answer' : '; NXDOMAIN', tone: 'warn' }], exitCode: answers.length ? 0 : 1, supported };
  const lines: LabToolLine[] = [];
  if (!noall) lines.push(
    { text: ';; ->>HEADER<<- opcode: QUERY, status: ' + (Object.prototype.hasOwnProperty.call(dnsInventory, host) ? 'NOERROR' : 'NXDOMAIN') + ', id: 4242' },
    { text: ';; flags: qr rd ra; QUERY: 1, ANSWER: ' + answers.length + ', AUTHORITY: 0, ADDITIONAL: 1' },
    { text: ';; QUESTION SECTION:' },
    { text: ';' + host + '.\tIN\t' + type }
  );
  if (!noall || answerOnly) {
    if (answers.length) lines.push({ text: ';; ANSWER SECTION:' }, ...answers.map(answer => ({ text: host + '.\t60\tIN\t' + type + '\t' + answer, tone: 'good' as const })));
    else if (!noall) lines.push({ text: ';; no answer section', tone: 'warn' });
  }
  if (!noall) lines.push({ text: ';; Query time: 1 msec · SERVER: 10.20.0.1#53(resolver.lab) · WHEN: fixture-time' }, { text: ';; MSG SIZE  rcvd: 92' }, { text: 'SIMULATION: deterministic DNS fixture; no packets were sent.', tone: 'muted' });
  return { lines, exitCode: answers.length ? 0 : 1, supported };
}

export function runWhois(input: string): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  const supported = ['<lab-domain>'];
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('whois: unterminated quoted argument.', supported);
  if (!args.length || args.includes('--help') || args.includes('-h')) return ok([
    { text: 'WHOIS · BH-LAB registry fixture', tone: 'good' },
    { text: 'Usage: whois <lab-domain>' },
    { text: 'Only fictional .test registry entries are available. No public WHOIS service is queried.', tone: 'muted' }
  ], supported);
  if (args.length !== 1 || args[0].startsWith('-')) return fail('whois: this lab build accepts one domain and no server or network options.', supported);
  const domain = args[0].toLowerCase().replace(/\.$/, '');
  if (!['noname-logistics.test', 'greencart.test', 'cloudnote.test', 'northstar.test'].includes(domain)) return fail('whois: domain is not present in the fictional registry fixture.', supported);
  const registrant = domain === 'noname-logistics.test' ? 'NoName Logistics' : domain === 'greencart.test' ? 'GreenCart Training' : domain === 'cloudnote.test' ? 'CloudNote Labs' : 'Northstar Payments';
  return ok([
    { text: 'Domain Name: ' + domain.toUpperCase(), tone: 'good' },
    { text: 'Registry Domain ID: RH-LAB-' + domain.split('.')[0].toUpperCase() },
    { text: 'Registrar: RabbitHollow Training Registry' },
    { text: 'Registrant Organization: ' + registrant + ' (fictional training data)' },
    { text: 'Creation Date: 2024-01-15T00:00:00Z' },
    { text: 'Registry Expiry Date: 2028-01-15T00:00:00Z' },
    { text: 'Name Server: NS1.LAB.TEST' },
    { text: 'Domain Status: LAB-ONLY' },
    { text: 'NOTICE: no public WHOIS lookup was performed.', tone: 'muted' }
  ], supported);
}

export type LabDockerContainer = { id: string; image: string; name: string; status: 'running' | 'stopped'; ports: string };
export type LabDockerAction =
  | { type: 'run'; image: string; name: string }
  | { type: 'start' | 'stop' | 'rm'; target: string };
export type LabDockerResult = LabToolResult & { action?: LabDockerAction };

const dockerImages = [
  { image: 'bh-nginx:training', size: '42MB', purpose: 'Training web server' },
  { image: 'bh-python:lab', size: '68MB', purpose: 'Python exercise runtime' },
  { image: 'bh-analyst:latest', size: '95MB', purpose: 'Analyst workstation fixture' }
];

export function runDocker(input: string, containers: LabDockerContainer[]): LabDockerResult {
  const args = tokenizeLabCommand(input).slice(1);
  const supported = ['ps [-a|--all]', 'images', 'run [-d|--detach] [--name NAME] IMAGE', 'start|stop|rm CONTAINER'];
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('docker: unterminated quoted argument.', supported);
  if (!args.length || args[0] === '--help' || args[0] === 'help') return ok([
    { text: 'Docker CLI · BH-LAB isolated container simulator', tone: 'good' },
    { text: 'Usage: docker ps [-a] | images | run [--name NAME] [-d] IMAGE | start|stop|rm CONTAINER' },
    { text: 'No daemon, image pull, host process, volume mount or host port is available.', tone: 'muted' }
  ], supported);
  if (args[0] === 'version' && args.length === 1) return ok([
    { text: 'Docker CLI fixture 27.0 · BH-LAB', tone: 'good' },
    { text: 'Engine: simulated · API: fixture-only · no Docker daemon connection.', tone: 'muted' }
  ], supported);
  const action = args[0];
  if (action === 'images') {
    if (args.length !== 1) return fail('docker images: unsupported options; only the local fixture image list is available.', supported);
    return ok([
      { text: 'REPOSITORY          TAG        SIZE      DESCRIPTION', tone: 'good' },
      ...dockerImages.map(item => ({ text: item.image.padEnd(20) + item.size.padEnd(10) + item.purpose }))
    ], supported);
  }
  if (action === 'ps') {
    const all = args.length === 2 && (args[1] === '-a' || args[1] === '--all');
    if (args.length > 1 && !all) return fail('docker ps: supported option is -a/--all only.', supported);
    const rows = containers.filter(item => all || item.status === 'running');
    return ok([
      { text: 'CONTAINER ID   IMAGE                 STATUS      NAMES', tone: 'good' },
      ...(rows.length ? rows.map(item => ({ text: item.id.padEnd(15) + item.image.padEnd(22) + item.status.padEnd(12) + item.name })) : [{ text: '(no matching containers)', tone: 'muted' as const }]),
      { text: 'SIMULATION: container metadata only; no host processes or ports exist.', tone: 'muted' }
    ], supported);
  }
  if (action === 'run') {
    let image: string | null = null, name: string | null = null, detached = false;
    for (let i = 1; i < args.length; i += 1) {
      const arg = args[i];
      if (arg === '-d' || arg === '--detach') { if (detached) return fail('docker run: duplicate detach option.', supported); detached = true; }
      else if (arg === '--name') {
        if (name !== null) return fail('docker run: duplicate --name option.', supported);
        name = args[++i] ?? '';
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,62}$/.test(name)) return fail('docker run: --name requires a valid container name (1–63 letters, digits, dot, underscore or hyphen).', supported);
      } else if (arg.startsWith('-')) return fail('docker run: unsupported option "' + arg + '". Host ports, volumes, privileged mode and networking are disabled.', supported);
      else if (image) return fail('docker run: exactly one image is supported.', supported);
      else image = arg;
    }
    if (!image) return fail('docker run: missing image name.', supported);
    if (!dockerImages.some(item => item.image === image)) return fail('docker run: image "' + image + '" is not in the local fixture catalog. Use docker images.', supported);
    if (!name) {
      let index = 1;
      while (containers.some(item => item.name === 'lab-' + index)) index += 1;
      name = 'lab-' + index;
    }
    if (containers.some(item => item.name === name)) return fail('docker run: container name "' + name + '" is already in use.', supported);
    return { lines: [
      { text: 'SIMULATED CONTAINER CREATED: ' + name + ' (' + image + ')', tone: 'good' },
      { text: detached ? 'Detached mode requested; fixture container state is running.' : 'Foreground mode represented as a running fixture; no process was attached.' },
      { text: 'No host port is published. Only internal lab metadata is created.', tone: 'muted' }
    ], exitCode: 0, supported, action: { type: 'run', image, name } };
  }
  if (action === 'start' || action === 'stop' || action === 'rm') {
    if (args.length !== 2 || args[1].startsWith('-')) return fail('docker ' + action + ': specify exactly one container name or full ID.', supported);
    const target = args[1];
    const container = containers.find(item => item.id === target || item.name === target);
    if (!container) return fail('docker ' + action + ': No such container: ' + target, supported);
    if (action === 'start' && container.status === 'running') return fail('docker start: container is already running.', supported);
    if (action === 'stop' && container.status === 'stopped') return fail('docker stop: container is already stopped.', supported);
    if (action === 'rm' && container.status === 'running') return fail('docker rm: cannot remove a running container; stop it first.', supported);
    const message = action === 'rm' ? 'Removed container ' + container.name : (action === 'start' ? 'Started ' : 'Stopped ') + container.name;
    return { lines: [{ text: message, tone: 'good' }, { text: 'SIMULATION: only local fixture state changed.', tone: 'muted' }], exitCode: 0, supported, action: { type: action, target } };
  }
  return fail('docker: unsupported subcommand "' + action + '". Use docker --help.', supported);
}

type TlsFixture = { server: string; protocols: string[]; certificate: string; daysToExpiry: number; warnings: string[]; cipher: string };
const tlsInventory: Record<string, TlsFixture> = {
  'portal.cloudnote.test': { server: 'nginx/1.24.0', protocols: ['TLS 1.0', 'TLS 1.2', 'TLS 1.3'], certificate: 'valid fixture certificate', daysToExpiry: 21, warnings: ['TLS 1.0 is enabled (legacy protocol).', 'HTTP Strict-Transport-Security header is missing.'], cipher: 'TLS_AES_128_GCM_SHA256' },
  'staging.noname-logistics.test': { server: 'nginx/1.24.0', protocols: ['TLS 1.2', 'TLS 1.3'], certificate: 'valid fixture certificate', daysToExpiry: 48, warnings: ['Certificate renewal should be scheduled before expiry.'], cipher: 'TLS_AES_256_GCM_SHA384' },
  'api.northstar.test': { server: 'envoy', protocols: ['TLS 1.2', 'TLS 1.3'], certificate: 'expired fixture certificate', daysToExpiry: -3, warnings: ['Certificate fixture expired 3 days ago.'], cipher: 'TLS_CHACHA20_POLY1305_SHA256' },
  'catalog.greencart.test': { server: 'caddy/2.8', protocols: ['TLS 1.2', 'TLS 1.3'], certificate: 'valid fixture certificate', daysToExpiry: 94, warnings: [], cipher: 'TLS_AES_256_GCM_SHA384' }
};

export function runTestssl(input: string): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  const supported = ['<lab-host>', '--fast', '--warnings'];
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('testssl: unterminated quoted argument.', supported);
  if (!args.length || args.includes('--help') || args.includes('-h')) return ok([
    { text: 'testssl.sh · BH-LAB TLS fixture', tone: 'good' },
    { text: 'Usage: testssl [--fast] [--warnings] <lab-host>' },
    { text: 'Profiles are read from the local inventory; no TLS handshake is performed.', tone: 'muted' }
  ], supported);
  let fast = false, warningsOnly = false;
  const positional: string[] = [];
  for (const arg of args) {
    if (arg === '--fast') fast = true;
    else if (arg === '--warnings') warningsOnly = true;
    else if (arg.startsWith('-')) return fail('testssl: unsupported option: ' + arg, supported);
    else positional.push(arg);
  }
  if (positional.length !== 1) return fail('testssl: specify exactly one fictional lab host.', supported);
  const target = parseLabWebTarget(positional[0]);
  if (!target || !Object.prototype.hasOwnProperty.call(tlsInventory, target.host)) return fail('testssl: target is outside the TLS fixture allowlist.', supported);
  const profile = tlsInventory[target.host];
  const lines: LabToolLine[] = [
    { text: 'testssl.sh · BH-LAB TLS configuration review', tone: 'good' },
    { text: 'Target: ' + target.host + ' · Server fixture: ' + profile.server }
  ];
  if (!warningsOnly) {
    lines.push({ text: 'Supported protocols: ' + profile.protocols.join(', ') });
    if (!fast) lines.push(
      { text: 'Certificate: ' + profile.certificate },
      { text: 'Days until expiry: ' + profile.daysToExpiry },
      { text: 'Preferred cipher fixture: ' + profile.cipher }
    );
  }
  if (profile.warnings.length) lines.push({ text: 'Warnings:', tone: 'warn' }, ...profile.warnings.map(warning => ({ text: '- ' + warning, tone: 'warn' as const })));
  else lines.push({ text: 'No warning recorded in this fixture profile.', tone: 'good' });
  lines.push({ text: 'SIMULATION: profile data only; no TLS handshake or remote probe was performed.', tone: 'muted' });
  return { lines, exitCode: profile.daysToExpiry < 0 ? 1 : 0, supported };
}

type YaraFixtureFile = { path: string; matches: string[]; sha256: string };
const yaraFiles: YaraFixtureFile[] = [
  { path: 'logs/updater_tmp.log', matches: ['Suspicious_Persistence_Artifact'], sha256: '6a5d8a4c0f6c2b9f4e1a7d3c8b0f2a6e9d1c4b7a0e3f6c9d2a5b8e1f4c7d0a3b' },
  { path: 'logs/auth.log', matches: [], sha256: '2b7e151628aed2a6abf7158809cf4f3c762e7160f38b4da56a4c0b9f6b3a1d2e' },
  { path: 'samples/clean.txt', matches: [], sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08' }
];

export function runYara(input: string): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  const supported = ['<rules-file> <fixture-path>', '-s <rules-file> <fixture-path>'];
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('yara: unterminated quoted argument.', supported);
  if (!args.length || args.includes('--help') || args.includes('-h')) return ok([
    { text: 'YARA · BH-LAB fixture rule matcher', tone: 'good' },
    { text: 'Usage: yara [-s] <rules-file> <fixture-path>' },
    { text: 'Only lab-rules.yar and allowlisted fixture paths are available.', tone: 'muted' }
  ], supported);
  let showStrings = false;
  const values = [...args];
  if (values[0] === '-s') { showStrings = true; values.shift(); }
  if (values.length !== 2) return fail('yara: expected one rule file and one fixture path.', supported);
  const [ruleFile, target] = values;
  if (ruleFile !== 'lab-rules.yar') return fail('yara: rule file is not in the built-in lab allowlist.', supported);
  if (target !== 'logs/' && !yaraFiles.some(file => file.path === target)) return fail('yara: target must be an allowlisted fixture path (logs/ or a known sample file).', supported);
  const selected = target === 'logs/' ? yaraFiles.filter(file => file.path.startsWith('logs/')) : yaraFiles.filter(file => file.path === target);
  const matches = selected.flatMap(file => file.matches.map(rule => ({ file, rule })));
  const lines: LabToolLine[] = [
    { text: 'YARA · BH-LAB fixture rule matcher', tone: 'good' },
    ...matches.map(({ file, rule }) => ({ text: rule + '  ' + file.path, tone: 'warn' as const })),
    ...(showStrings && matches.length ? [{ text: '  matched string: "RunOnce\\Updater"', tone: 'muted' as const }] : []),
    { text: matches.length ? '1 rule match in ' + selected.length + ' fixture file(s).' : 'No rule matched ' + selected.length + ' fixture file(s).', tone: matches.length ? 'warn' : 'good' },
    { text: 'SIMULATION: no filesystem scan occurred; only named fixture metadata was evaluated.', tone: 'muted' }
  ];
  return { lines, exitCode: matches.length ? 0 : 1, supported };
}

type PasswordFixture = { hash: string; format: 'raw-sha256' | 'bcrypt'; plaintext: string | null; label: string };
const passwordFixtures: PasswordFixture[] = [
  { hash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', format: 'raw-sha256', plaintext: 'password', label: 'training-user-01' },
  { hash: '$2b$12$trainingFixtureHashOnly0000000000000000000000000000000000000', format: 'bcrypt', plaintext: null, label: 'training-user-02' },
  { hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', format: 'raw-sha256', plaintext: null, label: 'training-user-03' }
];

function runPasswordShow(input: string, tool: 'john' | 'hashcat'): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  const supported = tool === 'john'
    ? ['--show', '--format=raw-sha256|bcrypt', 'lab-demo-hashes.txt']
    : ['--show', '-m 1400|-m 3200', 'lab-demo-hashes.txt'];
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail(tool + ': unterminated quoted argument.', supported);
  if (!args.length || args.includes('--help') || args.includes('-h')) return ok([
    { text: tool + ' · BH-LAB synthetic hash audit', tone: 'good' },
    { text: tool === 'john' ? 'Usage: john --show [--format=raw-sha256|bcrypt] lab-demo-hashes.txt' : 'Usage: hashcat --show [-m 1400|-m 3200] lab-demo-hashes.txt' },
    { text: 'Only precomputed synthetic training records are displayed; no cracking is performed.', tone: 'muted' }
  ], supported);
  let show = false, format: string | null = null, mode: string | null = null, file: string | null = null;
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--show') { if (show) return fail(tool + ': duplicate --show option.', supported); show = true; }
    else if (tool === 'john' && arg.startsWith('--format=')) {
      if (format !== null) return fail('john: duplicate --format option.', supported);
      format = arg.slice(9);
    }
    else if (tool === 'john' && arg === '--format') {
      if (format !== null) return fail('john: duplicate --format option.', supported);
      format = args[++i] ?? '';
    }
    else if (tool === 'hashcat' && arg === '-m') {
      if (mode !== null) return fail('hashcat: duplicate -m option.', supported);
      mode = args[++i] ?? '';
    }
    else if (arg.startsWith('-')) return fail(tool + ': unsupported option: ' + arg + '.', supported);
    else if (file) return fail(tool + ': exactly one fixture file is supported.', supported);
    else file = arg;
  }
  if (!show) return fail(tool + ': this safe lab build supports display-only mode; add --show.', supported);
  if (file !== 'lab-demo-hashes.txt') return fail(tool + ': only lab-demo-hashes.txt is available; arbitrary paths are blocked.', supported);
  if (tool === 'john' && format && !['raw-sha256', 'bcrypt'].includes(format)) return fail('john: unsupported fixture format "' + format + '".', supported);
  if (tool === 'hashcat' && mode && !['1400', '3200'].includes(mode)) return fail('hashcat: unsupported fixture mode "' + mode + '". Use 1400 (SHA-256) or 3200 (bcrypt).', supported);
  const selectedFormat = tool === 'john' ? (format === 'bcrypt' ? 'bcrypt' : format === 'raw-sha256' ? 'raw-sha256' : null) : mode === '3200' ? 'bcrypt' : mode === '1400' ? 'raw-sha256' : null;
  const rows = passwordFixtures.filter(row => !selectedFormat || row.format === selectedFormat);
  const lines: LabToolLine[] = [
    { text: tool + ' · BH-LAB synthetic hash show', tone: 'good' },
    { text: 'File: lab-demo-hashes.txt · selected records: ' + rows.length },
    ...rows.map(row => ({ text: row.label + ':' + (row.plaintext ? row.plaintext : row.hash) + ' (' + row.format + ')' })),
    { text: rows.filter(row => row.plaintext).length + ' precomputed training result(s) shown; ' + rows.filter(row => !row.plaintext).length + ' record(s) remain unresolved.', tone: 'muted' },
    { text: 'SIMULATION: no hash verification, wordlist attack, GPU work or password cracking was performed.', tone: 'muted' }
  ];
  return ok(lines, supported);
}

export function runJohn(input: string): LabToolResult { return runPasswordShow(input, 'john'); }
export function runHashcat(input: string): LabToolResult { return runPasswordShow(input, 'hashcat'); }

type WebFixtureFinding = { path: string; status: number; size: number; note?: string };
const webInventory: Record<string, { server: string; paths: WebFixtureFinding[]; nikto: string[] }> = {
  'staging.noname-logistics.test': {
    server: 'nginx/1.24.0',
    paths: [
      { path: '/api/docs', status: 200, size: 1842, note: 'API documentation' },
      { path: '/api/v1', status: 200, size: 920, note: 'API root' },
      { path: '/admin', status: 403, size: 128, note: 'Restricted admin route' },
      { path: '/uploads', status: 301, size: 0, note: 'Redirect' },
      { path: '/robots.txt', status: 200, size: 76, note: 'Robots policy' },
      { path: '/backup.txt', status: 403, size: 128, note: 'Restricted backup fixture' },
      { path: '/config.php', status: 404, size: 162, note: 'Not found' }
    ],
    nikto: [
      '+ Server: nginx/1.24.0',
      '+ X-Content-Type-Options header missing (training finding)',
      '+ /api/docs is publicly reachable (verify business impact)'
    ]
  },
  'portal.cloudnote.test': {
    server: 'nginx/1.24.0',
    paths: [
      { path: '/login', status: 200, size: 1240 },
      { path: '/assets', status: 301, size: 0 },
      { path: '/admin', status: 403, size: 128 },
      { path: '/robots.txt', status: 200, size: 62 }
    ],
    nikto: [
      '+ Server: nginx/1.24.0',
      '+ Strict-Transport-Security header missing (training finding)',
      '+ Legacy TLS profile is documented in the separate testssl fixture'
    ]
  },
  'catalog.greencart.test': {
    server: 'caddy',
    paths: [
      { path: '/item', status: 200, size: 640 },
      { path: '/api', status: 200, size: 420 },
      { path: '/admin', status: 404, size: 160 }
    ],
    nikto: ['+ Server: caddy', '+ No confirmed Nikto finding in this fixture.']
  },
  'api.northstar.test': {
    server: 'envoy',
    paths: [
      { path: '/health', status: 200, size: 24 },
      { path: '/v1', status: 200, size: 512 },
      { path: '/metrics', status: 403, size: 128 }
    ],
    nikto: ['+ Server: envoy', '+ /metrics is access restricted (verify authorization separately).']
  }
};

function parseLabWebTarget(value: string): { host: string; protocol: string } | null {
  try {
    const url = new URL(value.includes('://') ? value : 'http://' + value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
    if (url.port && !['80', '443'].includes(url.port)) return null;
    if (url.pathname !== '/' || url.search || url.hash) return null;
    const host = url.hostname.toLowerCase();
    if (!host.endsWith('.test') || !Object.prototype.hasOwnProperty.call(webInventory, host)) return null;
    return { host, protocol: url.protocol };
  } catch {
    return null;
  }
}

export function runGobuster(input: string): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  const supported = ['dir', '-u <http(s)://lab-host>', '-w common.txt|web-small.txt', '-x txt|php', '-s <status-codes>'];
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('gobuster: unterminated quoted argument.', supported);
  if (!args.length || args.includes('--help') || args.includes('-h')) return ok([
    { text: 'Gobuster 3.x · BH-LAB directory fixture', tone: 'good' },
    { text: 'Usage: gobuster dir -u http(s)://<lab-host> [-w common.txt|web-small.txt] [-x txt|php] [-s 200,301,403]' },
    { text: 'Only known paths from the local web inventory are evaluated.', tone: 'muted' }
  ], supported);
  if (args[0] !== 'dir') return fail('gobuster: only the dir mode is implemented in this lab build.', supported);
  let target: string | null = null, wordlist = 'common.txt', extensions: string[] = [], statuses = new Set([200, 204, 301, 302, 307, 401, 403]);
  for (let i = 1; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '-u') target = args[++i] ?? null;
    else if (arg === '-w') wordlist = args[++i] ?? '';
    else if (arg === '-x') extensions = (args[++i] ?? '').split(',').map(x => x.trim().replace(/^\./, '').toLowerCase()).filter(Boolean);
    else if (arg === '-s') {
      const raw = args[++i] ?? '';
      const values = raw.split(',').map(x => Number(x.trim()));
      if (!values.length || values.some(x => !Number.isInteger(x) || x < 100 || x > 599)) return fail('gobuster: -s requires comma-separated HTTP status codes (100–599).', supported);
      statuses = new Set(values);
    } else return fail('gobuster: unsupported or incomplete option: ' + arg, supported);
  }
  if (!target) return fail('gobuster: missing required -u target.', supported);
  if (!['common.txt', 'web-small.txt'].includes(wordlist)) return fail('gobuster: wordlist is not in the built-in lab allowlist.', supported);
  if (extensions.some(ext => !['txt', 'php'].includes(ext))) return fail('gobuster: supported fixture extensions are txt and php.', supported);
  const parsed = parseLabWebTarget(target);
  if (!parsed) return fail('gobuster: target must be an allowlisted fictional .test host at the web root (HTTP/HTTPS, ports 80/443).', supported);
  const fixture = webInventory[parsed.host];
  const basePaths = fixture.paths.filter(item => !item.path.includes('.'));
  const extensionPaths = fixture.paths.filter(item => extensions.some(ext => item.path.endsWith('.' + ext)));
  const candidates = wordlist === 'web-small.txt' ? basePaths.slice(0, 3) : basePaths;
  const matches = [...candidates, ...extensionPaths].filter(item => statuses.has(item.status));
  const lines: LabToolLine[] = [
    { text: 'Gobuster 3.x · BH-LAB directory enumeration', tone: 'good' },
    { text: 'Target: ' + parsed.protocol + '//' + parsed.host + ' · Wordlist: ' + wordlist },
    ...matches.map(item => ({ text: item.path.padEnd(22) + '(Status: ' + item.status + ')  Size: ' + item.size, tone: item.status >= 400 ? 'warn' as const : 'good' as const })),
    { text: 'Found ' + matches.length + ' matching fixture path(s).', tone: 'muted' },
    { text: 'SIMULATION: no HTTP requests were sent; results come from the local web inventory.', tone: 'muted' }
  ];
  return { lines, exitCode: 0, supported };
}

export function runNikto(input: string): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  const supported = ['-h <lab-host>', '-Display 1|2|3|4'];
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('nikto: unterminated quoted argument.', supported);
  if (!args.length || args.includes('--help') || args.includes('-Help')) return ok([
    { text: 'Nikto 2.x · BH-LAB web configuration fixture', tone: 'good' },
    { text: 'Usage: nikto -h <lab-host> [-Display 1|2|3|4]' },
    { text: 'Only the local web inventory is reviewed; no HTTP probes are sent.', tone: 'muted' }
  ], supported);
  let target: string | null = null, detail = 3;
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '-h' || arg === '-host') target = args[++i] ?? null;
    else if (/^-display$/i.test(arg)) {
      const value = Number(args[++i]);
      if (!Number.isInteger(value) || value < 1 || value > 4) return fail('nikto: -Display requires a value from 1 to 4.', supported);
      detail = value;
    } else return fail('nikto: unsupported or incomplete option: ' + arg, supported);
  }
  if (!target) return fail('nikto: missing required -h target.', supported);
  const parsed = parseLabWebTarget(target);
  if (!parsed) return fail('nikto: target must be an allowlisted fictional .test host (HTTP/HTTPS, ports 80/443).', supported);
  const fixture = webInventory[parsed.host];
  const findings = fixture.nikto.slice(0, detail === 1 ? 1 : detail === 2 ? 2 : fixture.nikto.length);
  return ok([
    { text: 'Nikto 2.x · BH-LAB web configuration review', tone: 'good' },
    { text: 'Target: ' + parsed.host + ' · Server fixture: ' + fixture.server },
    ...findings.map((item, index) => ({ text: item, tone: item.includes('No confirmed') ? 'muted' as const : index ? 'warn' as const : 'muted' as const })),
    { text: 'SIMULATION: findings are curated fixture observations, not results from live probes.', tone: 'muted' }
  ], supported);
}

const NMAP_FLAGS = ['-sS', '-sT', '-sU', '-sV', '-O', '-Pn', '-n', '-p <ports>', '-F', '--top-ports <n>', '-T0..5', '--open', '--reason', '-v', '--version-intensity 0..9', '--help', '-V'];

function parsePorts(value: string): Set<number> | null {
  const result = new Set<number>();
  if (value === '-') { for (let p = 1; p <= 65535; p += 1) result.add(p); return result; }
  for (const part of value.split(',')) {
    const match = part.match(/^(\d+)(?:-(\d*))?$/);
    if (!match) return null;
    const first = Number(match[1]);
    const last = match[2] === undefined ? first : (match[2] ? Number(match[2]) : 65535);
    if (first < 1 || last > 65535 || first > last) return null;
    for (let p = first; p <= last; p += 1) result.add(p);
  }
  return result;
}

export function runNmap(input: string): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('nmap: unterminated quoted argument.', NMAP_FLAGS);
  if (!args.length || args.some(arg => ['--help', '-h', '-?'].includes(arg))) return ok([
    { text: 'Nmap 7.99 · BH-LAB COMPATIBILITY BUILD', tone: 'good' },
    { text: 'Usage: nmap [Scan Type(s)] [Options] {target specification}' },
    { text: 'Scan: -sS SYN, -sT connect, -sU UDP; -sV service/version detection; -O fixture OS fingerprint.' },
    { text: 'Ports: -p <port-ranges>, -p- (1–65535), -F, --top-ports <n>.' },
    { text: 'Other: -Pn, -n, -T0..5, --open, --reason, -v, --version-intensity. Output-file writing is not implemented.' },
    { text: 'Only deterministic lab inventory is queried. Unsupported options fail; no packets are sent.', tone: 'muted' }
  ], NMAP_FLAGS);
  if (args.includes('-V') || args.includes('--version')) return ok([{ text: 'Nmap version 7.99 (BH-LAB compatibility engine; simulated execution)', tone: 'good' }], NMAP_FLAGS);

  let scan: 'tcp' | 'udp' = 'tcp';
  let scanType = 'SYN';
  let version = false, os = false, noDns = false, pn = false, onlyOpen = false, reason = false, verbose = false, fast = false;
  let ports: string | null = null, top: number | null = null, timing = 3, intensity = 7, target = '';
  const seenScan = new Set<string>();
  for (let i = 0; i < args.length; i += 1) {
    let arg = args[i];
    const next = () => args[++i];
    if (arg === '-sS' || arg === '-sT' || arg === '-sU') {
      if (seenScan.size) return fail('nmap: only one scan technique is supported per lab run. TCP/UDP combined runs are not implemented.', NMAP_FLAGS);
      seenScan.add(arg); scan = arg === '-sU' ? 'udp' : 'tcp'; scanType = arg === '-sS' ? 'SYN' : arg === '-sT' ? 'CONNECT' : 'UDP';
    } else if (arg === '-sV') version = true;
    else if (arg === '-O') os = true;
    else if (arg === '-Pn') pn = true;
    else if (arg === '-n') noDns = true;
    else if (arg === '--open') onlyOpen = true;
    else if (arg === '--reason') reason = true;
    else if (arg === '-v' || arg === '-vv') verbose = true;
    else if (arg === '-F') fast = true;
    else if (arg === '-p') { ports = next() ?? ''; if (!ports) return fail('nmap: option -p requires a value, e.g. -p 22,80,443 or -p-.', NMAP_FLAGS); }
    else if (arg.startsWith('-p') && arg.length > 2) ports = arg.slice(2);
    else if (arg === '--top-ports') { const raw = next() ?? ''; if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 1000) return fail('nmap: --top-ports expects an integer from 1 to 1000.', NMAP_FLAGS); top = Number(raw); }
    else if (/^-T[0-5]$/.test(arg)) timing = Number(arg.slice(2));
    else if (arg === '-T') { const raw = next() ?? ''; if (!/^[0-5]$/.test(raw)) return fail('nmap: -T expects a timing template from 0 to 5.', NMAP_FLAGS); timing = Number(raw); }
    else if (arg === '--version-intensity') { const raw = next() ?? ''; if (!/^[0-9]$/.test(raw)) return fail('nmap: --version-intensity expects a value from 0 to 9.', NMAP_FLAGS); intensity = Number(raw); }
    else if (arg === '-oN' || arg.startsWith('-o')) return fail('nmap: output-file options are not implemented in this lab build; use the Evidence registry to preserve results.', NMAP_FLAGS);
    else if (arg.startsWith('-')) return fail('nmap: unrecognized or unsupported option: ' + arg + '. Run nmap --help for this lab build.', NMAP_FLAGS);
    else if (!target) target = arg;
    else return fail('nmap: this lab build accepts one target per invocation; unexpected argument: ' + arg, NMAP_FLAGS);
  }
  if (!target) return fail('nmap: no target specified. Usage: nmap [options] <lab-host>.', NMAP_FLAGS);
  if (ports && top !== null) return fail('nmap: -p and --top-ports cannot be combined in this lab build.', NMAP_FLAGS);
  if (ports && fast) return fail('nmap: -p and -F cannot be combined in this lab build.', NMAP_FLAGS);
  if (top !== null && fast) return fail('nmap: --top-ports and -F cannot be combined in this lab build.', NMAP_FLAGS);
  const host = inventory.find(item => item.address === target || item.names.includes(target.toLowerCase()));
  if (!host) return fail('Nmap: Failed to resolve "' + target + '". Target is not in the isolated lab inventory; external targets are blocked.', NMAP_FLAGS);
  const selected = ports === null ? null : parsePorts(ports);
  if (ports !== null && !selected) return fail('nmap: invalid port range "' + ports + '". Use comma-separated ports/ranges from 1 to 65535.', NMAP_FLAGS);
  let rows = host.ports.filter(item => item.protocol === scan);
  if (selected) rows = rows.filter(item => selected.has(item.port));
  else if (top !== null) rows = rows.filter(item => item.port <= top!);
  else if (fast) rows = rows.filter(item => [22, 80, 443, 8080].includes(item.port));
  else rows = rows.filter(item => [22, 80, 443, 3000, 3306, 5432, 8080].includes(item.port));
  if (onlyOpen) rows = rows.filter(item => item.state === 'open');
  const lines: LabToolLine[] = [
    { text: 'Starting Nmap 7.99 ( BH-LAB SIMULATED EXECUTION )', tone: 'good' },
    { text: 'Nmap scan report for ' + (noDns ? host.address : target) + ' (' + host.address + ')' },
    { text: 'Host is up (' + host.latency + ' simulated latency).' },
    { text: 'PORT      STATE     SERVICE' + (version ? '       VERSION' : '') + (reason ? '       REASON' : '') }
  ];
  if (!rows.length) lines.push({ text: 'No ports matched the requested selection.', tone: 'warn' });
  for (const item of rows.sort((a, b) => a.port - b.port)) lines.push({
    text: String(item.port).padEnd(10) + (item.protocol + '/').padEnd(10) + item.state.padEnd(10) + item.service + (version ? '       ' + (item.version ?? 'unknown') : '') + (reason ? '       ' + item.reason : '')
  });
  if (os) lines.push({ text: 'OS details: ' + host.os, tone: 'muted' });
  if (verbose) lines.push({ text: 'Scan technique: ' + scanType + ' · timing template: T' + timing, tone: 'muted' });
  if (version) lines.push({ text: 'Service detection intensity: ' + intensity + '/9 (fixture metadata lookup; no probes sent).', tone: 'muted' });
  if (pn) lines.push({ text: 'Host discovery skipped (-Pn); target availability assumed.', tone: 'muted' });
  lines.push({ text: 'Nmap done: 1 IP address (1 host up) scanned in 0.42 seconds (simulated).', tone: 'good' });
  lines.push({ text: 'SIMULATION: observations came from deterministic lab fixtures; no packets were sent.', tone: 'muted' });
  return ok(lines, NMAP_FLAGS);
}

const SQLMAP_FLAGS = ['-u/--url', '-p', '--data', '--method', '--cookie', '--headers', '--level', '--risk', '--technique', '--dbms', '--batch', '--current-db', '--banner', '--tables', '--columns', '--dump'];

export function runSqlmap(input: string): LabToolResult {
  const args = tokenizeLabCommand(input).slice(1);
  if (args.includes('__LEX_ERROR_UNCLOSED_QUOTE__')) return fail('sqlmap: unterminated quoted argument.', SQLMAP_FLAGS);
  if (!args.length || args.includes('--help') || args.includes('-h')) return ok([
    { text: 'sqlmap 1.9 · BH-LAB COMPATIBILITY BUILD', tone: 'good' },
    { text: 'Usage: sqlmap -u URL [options]' },
    { text: 'Request: -u/--url, -p, --data, --method, --cookie, --headers.' },
    { text: 'Detection: --level 1..5, --risk 1..3, --technique B/E/U/S/T/Q, --dbms.' },
    { text: 'Enumeration: --current-db, --banner, --tables, --columns, --dump; --batch.' },
    { text: 'Only synthetic catalog fixtures are available. No external HTTP or database requests are made.', tone: 'muted' }
  ], SQLMAP_FLAGS);
  const valueOptions = new Set(['-u', '--url', '-p', '--data', '--method', '--cookie', '--headers', '--level', '--risk', '--technique', '--dbms']);
  const boolOptions = new Set(['--batch', '--current-db', '--banner', '--tables', '--columns', '--dump']);
  const values: Record<string, string> = {};
  const flags = new Set<string>();
  for (let i = 0; i < args.length; i += 1) {
    const [key, inline] = args[i].includes('=') ? [args[i].slice(0, args[i].indexOf('=')), args[i].slice(args[i].indexOf('=') + 1)] : [args[i], undefined];
    if (valueOptions.has(key)) {
      const value = inline ?? args[++i];
      if (!value || value.startsWith('-')) return fail('sqlmap: option ' + key + ' requires a value.', SQLMAP_FLAGS);
      values[key] = value;
    } else if (boolOptions.has(key) && inline === undefined) flags.add(key);
    else return fail('sqlmap: unrecognized or unsupported option: ' + args[i] + '. Run sqlmap --help for this lab build.', SQLMAP_FLAGS);
  }
  const url = values['-u'] ?? values['--url'];
  if (!url) return fail('sqlmap: missing target URL. Use -u "https://catalog.greencart.test/item?id=1".', SQLMAP_FLAGS);
  let parsed: URL;
  try { parsed = new URL(url); } catch { return fail('sqlmap: invalid URL: ' + url, SQLMAP_FLAGS); }
  if (!['catalog.greencart.test', 'staging.noname-logistics.test'].includes(parsed.hostname)) return fail('sqlmap: target is outside the lab allowlist. External targets are blocked.', SQLMAP_FLAGS);
  if (parsed.hostname === 'catalog.greencart.test' && parsed.pathname !== '/item') return fail('sqlmap: the catalog fixture exposes only /item.', SQLMAP_FLAGS);
  const method = (values['--method'] ?? (values['--data'] ? 'POST' : 'GET')).toUpperCase();
  if (!/^(GET|POST)$/.test(method)) return fail('sqlmap: this fixture supports GET and POST only.', SQLMAP_FLAGS);
  if (method === 'GET' && values['--data']) return fail('sqlmap: --data supplies a POST body in this lab build; use --method=POST.', SQLMAP_FLAGS);
  if (method === 'POST' && !values['--data']) return fail('sqlmap: --method=POST requires --data in this lab build.', SQLMAP_FLAGS);
  const postParams = new URLSearchParams(values['--data'] ?? '');
  const queryParams = new URLSearchParams(parsed.search);
  const parameter = values['-p'] ?? (method === 'POST' ? [...postParams.keys()][0] : [...queryParams.keys()][0]);
  const parameterExists = !!parameter && (method === 'POST' ? postParams.has(parameter) : queryParams.has(parameter));
  if (!parameterExists) return fail('sqlmap: parameter "' + (parameter ?? '') + '" was not found in the selected ' + method + ' request data.', SQLMAP_FLAGS);
  const level = Number(values['--level'] ?? '1'), risk = Number(values['--risk'] ?? '1');
  if (!Number.isInteger(level) || level < 1 || level > 5) return fail('sqlmap: --level must be an integer from 1 to 5.', SQLMAP_FLAGS);
  if (!Number.isInteger(risk) || risk < 1 || risk > 3) return fail('sqlmap: --risk must be an integer from 1 to 3.', SQLMAP_FLAGS);
  const technique = values['--technique'] ?? 'BEUSTQ';
  if (!/^[BEUSTQ]+$/.test(technique)) return fail('sqlmap: --technique accepts a combination of B, E, U, S, T and Q.', SQLMAP_FLAGS);
  if (values['--dbms'] && !/^mysql$/i.test(values['--dbms'])) return fail('sqlmap: DBMS mismatch. This target fixture runs MySQL 8.0; use --dbms=mysql or omit the option.', SQLMAP_FLAGS);
  if (values['--cookie'] && !/^[^=;\s]+=[^;]*$/.test(values['--cookie'])) return fail('sqlmap: malformed --cookie value; expected a name=value pair.', SQLMAP_FLAGS);
  if (values['--headers'] && !values['--headers'].split(/\r?\n/).every(header => /^[A-Za-z0-9-]+\s*:\s*.+$/.test(header))) return fail('sqlmap: malformed --headers value; use one Header: value pair per line.', SQLMAP_FLAGS);
  const injectable = parsed.hostname === 'catalog.greencart.test' && parsed.pathname === '/item' && parameter === 'id';
  if (!injectable) return ok([
    { text: 'sqlmap 1.9 · BH-LAB SIMULATED RUN', tone: 'good' },
    { text: '[INFO] testing ' + method + ' parameter "' + parameter + '" against local fixture' },
    { text: '[INFO] no injectable behavior was observed for this parameter.', tone: 'muted' },
    { text: 'Conclusion: no finding in this fixture run. This does not prove that the real application is secure.', tone: 'warn' },
    { text: 'SIMULATION: deterministic local fixture only; no external request was sent.', tone: 'muted' }
  ], SQLMAP_FLAGS);
  const lines: LabToolLine[] = [
    { text: 'sqlmap 1.9 · BH-LAB SIMULATED RUN', tone: 'good' },
    { text: '[INFO] testing connection to the target URL (local fixture)' },
    { text: '[INFO] testing if the target URL content is stable' },
    { text: '[INFO] testing if ' + method + ' parameter "' + parameter + '" is dynamic' },
    { text: '[INFO] heuristic (basic) test shows that parameter might be injectable' }
  ];
  if (technique.includes('B')) lines.push({ text: '[INFO] boolean-based blind test: true/false fixture differential detected', tone: 'warn' });
  if (technique.includes('E')) lines.push({ text: '[INFO] error-based test: controlled database error signature available' });
  if (technique.includes('U')) lines.push({ text: '[INFO] UNION query test: synthetic column-count fixture matched' });
  if (technique.includes('S')) lines.push({ text: '[INFO] stacked-query test: fixture parser recognized a safe marker; no second statement executed' });
  if (technique.includes('T')) lines.push({ text: '[INFO] time-based test: synthetic timing marker; no delay executed' });
  if (technique.includes('Q')) lines.push({ text: '[INFO] inline-query test: fixture recognized a nested query marker' });
  lines.push({ text: '[CRITICAL] parameter "' + parameter + '" appears injectable in the training fixture', tone: 'warn' });
  const detectedType = technique.includes('B') ? 'boolean-based blind' : technique.includes('E') ? 'error-based' : technique.includes('U') ? 'UNION-based' : technique.includes('S') ? 'stacked-query marker' : technique.includes('T') ? 'time-based marker' : 'inline-query marker';
  lines.push({ text: 'Type: ' + detectedType + ' · back-end DBMS: MySQL (fixture)' });
  lines.push({ text: 'Fixture profile: deterministic vulnerable parameter id; --level/--risk are validated and reported, but do not change fixture payload coverage.' });
  if (flags.has('--current-db')) lines.push({ text: '[INFO] current database: greencart_training' });
  if (flags.has('--banner')) lines.push({ text: '[INFO] banner: MySQL 8.0.36 (fixture)' });
  if (flags.has('--tables') || flags.has('--columns') || flags.has('--dump')) lines.push({ text: 'Database: greencart_training · Tables: products, training_orders' });
  if (flags.has('--columns') || flags.has('--dump')) lines.push({ text: 'Table: training_orders · Columns: order_id, owner_alias, item_code, status' });
  if (flags.has('--dump')) lines.push({ text: 'Synthetic rows: 2 · no real personal data · training fixtures only', tone: 'muted' });
  lines.push({ text: 'Request: ' + method + ' · parameter=' + parameter + ' · cookie=' + (values['--cookie'] ? 'provided' : 'none') + ' · custom headers=' + (values['--headers'] ? 'provided' : 'none') });
  lines.push({ text: 'Options: level=' + level + ' · risk=' + risk + ' · technique=' + technique + ' · batch=' + flags.has('--batch') });
  lines.push({ text: 'SIMULATION: local fixture responses only; no external request or real database query was executed.', tone: 'muted' });
  return ok(lines, SQLMAP_FLAGS);
}
