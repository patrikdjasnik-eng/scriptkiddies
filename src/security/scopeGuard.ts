export type ScopeDecision = {
  allowed: boolean;
  target: string | null;
  reason: 'in-scope' | 'missing-target' | 'outside-mission';
};

const NETWORK_COMMANDS = new Set([
  'nmap', 'curl', 'sqlmap', 'gobuster', 'nikto', 'ffuf', 'dirb',
  'whatweb', 'nuclei', 'dig', 'nslookup', 'traceroute', 'ping', 'whois'
]);

const HOST_OR_IP = /^(?:(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}|(?:\d{1,3}\.){3}\d{1,3})$/i;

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

/**
 * Validates network-oriented simulator commands against the active fictional mission.
 * This is a client-side training guard, not a network firewall; commands remain simulated.
 */
export function evaluateLabScope(command: string, activeTarget: string | null | undefined): ScopeDecision {
  const tokens = command.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? [];
  const executable = (tokens[0] ?? '').toLowerCase();
  const browserNavigation = (executable === 'start' || executable === 'open')
    && /^https?:\/\//i.test(tokens[1] ?? '');
  if (!NETWORK_COMMANDS.has(executable) && !browserNavigation) {
    return { allowed: true, target: null, reason: 'in-scope' };
  }

  const missionHost = activeTarget ? normalizeHost(activeTarget) : null;
  const candidates = tokens.slice(1).map(normalizeHost).filter((host): host is string => Boolean(host));
  const target = candidates[candidates.length - 1] ?? null;

  if (!target) return { allowed: false, target: null, reason: 'missing-target' };
  const allowedAliases = missionHost === 'staging.noname-logistics.test' ? ['10.20.0.24'] : [];
  if (!missionHost || (target !== missionHost && !allowedAliases.includes(target))) {
    return { allowed: false, target, reason: 'outside-mission' };
  }
  return { allowed: true, target, reason: 'in-scope' };
}
