import { z } from 'zod';
import { jsonResult } from './_format.js';
import * as core from '../core/homeassistant.js';

export function registerHomeAssistantTools(server) {
  server.tool('ha_check_connection', 'Check the connection to the local Home Assistant instance', {}, async () => {
    try { return jsonResult(await core.checkConnection()); }
    catch (err) { return jsonResult({ success: false, error: err.message }, true); }
  });

  server.tool('ha_get_states', 'Get Home Assistant entity state(s). Omit entity_id to list all entities.', {
    entity_id: z.string().optional().describe('Specific entity ID (e.g. "sensor.living_room_temperature"). Omit to list all.'),
  }, async ({ entity_id }) => {
    try { return jsonResult(await core.getStates({ entity_id })); }
    catch (err) { return jsonResult({ success: false, error: err.message }, true); }
  });

  server.tool('ha_call_service', 'Call a Home Assistant service (e.g. light.turn_on, automation.trigger)', {
    domain: z.string().describe('Service domain (e.g. "light", "switch", "automation", "notify")'),
    service: z.string().describe('Service name (e.g. "turn_on", "turn_off", "trigger")'),
    entity_id: z.string().optional().describe('Target entity ID, if applicable'),
    data: z.record(z.any()).optional().describe('Additional service data payload'),
  }, async ({ domain, service, entity_id, data }) => {
    try { return jsonResult(await core.callService({ domain, service, entity_id, data })); }
    catch (err) { return jsonResult({ success: false, error: err.message }, true); }
  });

  server.tool('ha_notify', 'Send a notification via Home Assistant (e.g. from a trading alert)', {
    message: z.string().describe('Notification message body'),
    title: z.string().optional().describe('Notification title'),
    target: z.string().optional().describe('notify service target, e.g. "mobile_app_my_phone" (default: "notify")'),
  }, async ({ message, title, target }) => {
    try { return jsonResult(await core.notify({ message, title, target })); }
    catch (err) { return jsonResult({ success: false, error: err.message }, true); }
  });
}
