/**
 * Home Assistant REST API client (direct local connection, long-lived access token).
 * https://developers.home-assistant.io/docs/api/rest/
 */
import 'dotenv/config';

function baseUrl() {
  const url = process.env.HA_URL;
  if (!url) throw new Error('HA_URL is not set (add it to .env)');
  return url.replace(/\/+$/, '');
}

function token() {
  const t = process.env.HA_TOKEN;
  if (!t) throw new Error('HA_TOKEN is not set (add it to .env)');
  return t;
}

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${baseUrl()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token()}`,
      'Content-Type': 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) {
    throw new Error(`Home Assistant API ${res.status} ${res.statusText}: ${typeof data === 'string' ? data : JSON.stringify(data)}`);
  }
  return data;
}

export async function checkConnection() {
  const data = await request('/api/');
  return { success: true, message: data?.message || 'API running.' };
}

export async function getStates({ entity_id } = {}) {
  if (entity_id) {
    const state = await request(`/api/states/${encodeURIComponent(entity_id)}`);
    return { success: true, state };
  }
  const states = await request('/api/states');
  return { success: true, count: states.length, states };
}

export async function callService({ domain, service, entity_id, data }) {
  if (!domain) throw new Error('domain is required (e.g. "light", "notify", "automation")');
  if (!service) throw new Error('service is required (e.g. "turn_on", "notify")');
  const payload = { ...(data || {}), ...(entity_id ? { entity_id } : {}) };
  const result = await request(`/api/services/${encodeURIComponent(domain)}/${encodeURIComponent(service)}`, {
    method: 'POST',
    body: payload,
  });
  return { success: true, changed_states: result };
}

export async function notify({ message, title, target = 'notify' }) {
  if (!message) throw new Error('message is required');
  const result = await callService({
    domain: 'notify',
    service: target,
    data: { message, ...(title ? { title } : {}) },
  });
  return result;
}
