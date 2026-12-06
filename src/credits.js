import { createHash } from 'node:crypto';

export function remainingPercent(data) {
  const quota = data?.quota_snapshots?.premium_interactions;
  if ((quota?.token_based_billing ?? data?.token_based_billing) !== true || quota?.unlimited === true) return null;
  const remaining = quota?.percent_remaining;
  return Number.isFinite(remaining) && remaining >= 0 && remaining <= 100 ? remaining : null;
}

// Status is polled locally once per second. Share a bounded snapshot across open cards.
export class CreditBalance {
  #entry;
  constructor(request = fetch) { this.request = request; }

  read(record, refresh = false) {
    const grant = record?.payload;
    if (record?.kind !== 'grant' || grant?.type !== 'oauth' || !grant.refresh ||
        (grant.enterpriseUrl && grant.enterpriseUrl !== 'github.com')) {
      this.clear();
      return null;
    }
    const key = createHash('sha256').update(grant.refresh).digest('hex');
    if (this.#entry?.key !== key) this.clear();
    const current = this.#entry;
    if (current && (current.pending || (!refresh && Date.now() < current.expires))) return current.value;
    const abort = new AbortController();
    const entry = {key, abort, pending:true, value:current?.value ?? {state:'loading'}};
    this.#entry = entry;
    this.load(entry, grant.refresh);
    return entry.value;
  }

  async load(entry, token) {
    try {
      const response = await this.request('https://api.github.com/copilot_internal/user', {
        redirect:'error', signal:AbortSignal.any([entry.abort.signal, AbortSignal.timeout(8000)]),
        headers:{Authorization:`Bearer ${token}`, Accept:'application/json', 'User-Agent':'dsh-plugin-github-copilot-provider'},
      });
      if (!response.ok) { await response.body?.cancel(); throw Error(); }
      const percent = remainingPercent(await response.json());
      entry.value = percent === null ? {state:'unavailable'} : {state:'ready', percent};
    } catch { entry.value = {state:'unavailable'}; }
    finally { entry.pending = false; entry.expires = Date.now() + 300_000; }
  }

  clear() { this.#entry?.abort.abort(); this.#entry = undefined; }
}
