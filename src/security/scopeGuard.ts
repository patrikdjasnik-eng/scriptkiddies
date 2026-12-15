export type ScopeDecision = {
  allowed: boolean;
  target: string | null;
  reason: 'in-scope' | 'missing-target' | 'outside-mission';
};

const NETWORK_COMMANDS = new Set([
  'nmap', 'curl', 'sqlmap', 'gobuster', 'nikto', 'ffuf', 'dirb',
  'whatweb', 'nuclei', 'dig', 'nslookup', 'traceroute', 'tracepath',
  'ping', 'whois', 'wget', 'iwr', 'invoke-webrequest', 'irm',
  'invoke-restmethod', 'test-netconnection', 'tnc', 'nc', 'ncat',
  'netcat', 'telnet', 'ftp', 'ssh', 'sftp', 'socat'
]);

const HOST_OR_IP = /^(?:(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}|(?:\d{1,3}\.){3}\d{1,3})$/i;
const SHELL_EXPANSION = /\$\(|\$\{|\x60/;

/** Split shell command chains without splitting quoted separators. */
function splitCommands(command: string): string[] {
  const segments: string[] = [];
  let current = '';
  let quote: "'" | '"' | null = null;
  for (let i = 0; i < command.length; i += 1) {
    const char = command[i];
    if (char === '\\' && quote !== "'") {
      current += char;
      if (i + 1 < command.length) current += command[++i];
      continue;
    }
    if ((char === "'" || char === '"') && (!quote || quote === char)) {
      quote = quote ? null : char;
      current += char;
      continue;
    }
    if (!quote && (char === ';' || char === '\n' || char === '|' ||
      (char === '&' && (command[i + 1] === '&' || current.trim().length > 0)))) {
      if (current.trim()) segments.push(current.trim());
      current = '';
      if ((char === '|' || char === '&') && command[i + 1] === char) i += 1;
      continue;
    }
    current += char;
  }
  if (current.trim()) segments.push(current.trim());
  return segments;
}

function tokenize(segment: string): string[] {
  const tokens = segment.match(/(?:[^\s"'=]+|"[^"]*"|'[^']*')+/g) ?? [];
  return tokens[0] === '&' ? tokens.slice(1) : tokens;
}

function normalizeHost(value: string): string | null {
  const cleaned = value.trim().replace(/^['"]|['"]$/g, '').replace(/[),;]+$/, '');
  try {
    if (/^https?:\/\//i.test(cleaned)) return new URL(cleaned).hostname.toLowerCase();
  } catch {
    return null;
  }
  const host = cleaned.split('/')[0].split(':')[0].toLowerCase();
  return HOST_OR_IP.test(host) ? host : null;
}

function isBrowserNavigation(tokens: string[]): boolean {
  const executable = (tokens[0] ?? '').toLowerCase();
  return (executable === 'start' || executable === 'open') &&
    tokens.slice(1).some(token => /^https?:\/\//i.test(token.replace(/^['"]|['"]$/g, '')));
}

/**
 * Validates every command in a shell chain against the active fictional mission.
 * This is a client-side training guard, not a network firewall; commands remain simulated.
 */
export function evaluateLabScope(command: string, activeTarget: string | null | undefined): ScopeDecision {
  if (SHELL_EXPANSION.test(command)) {
    return { allowed: false, target: null, reason: 'missing-target' };
  }

  const missionHost = activeTarget ? normalizeHost(activeTarget) : null;
  const aliases = new Set(missionHost === 'staging.noname-logistics.test' ? ['10.20.0.24'] : []);
  const checkedTargets: string[] = [];

  for (const segment of splitCommands(command)) {
    const tokens = tokenize(segment);
    const executable = (tokens[0] ?? '').toLowerCase().replace(/^.*[\\/]/, '');
    const networkCommand = NETWORK_COMMANDS.has(executable) || isBrowserNavigation(tokens);
    if (!networkCommand) continue;

    const candidates = tokens.slice(1)
      .flatMap(token => [token, ...(token.includes('=') ? [token.slice(token.indexOf('=') + 1)] : [])])
      .map(normalizeHost)
      .filter((host): host is string => Boolean(host));

    const uniqueCandidates = [...new Set(candidates)];
    if (uniqueCandidates.length === 0) {
      return { allowed: false, target: null, reason: 'missing-target' };
    }

    const outside = uniqueCandidates.find(host =>
      host !== missionHost && !aliases.has(host)
    );
    if (!missionHost || outside) {
      return { allowed: false, target: outside ?? uniqueCandidates[0], reason: 'outside-mission' };
    }
    checkedTargets.push(...uniqueCandidates);
  }

  return {
    allowed: true,
    target: checkedTargets.at(-1) ?? null,
    reason: 'in-scope'
  };
}
