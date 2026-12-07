// Plain-assert tests for the control model (run: node test/controls.test.mjs).
import assert from "node:assert/strict";
import { deviceControls, buildView, hasControls } from "../src/controls/model.js";
import { resolveEntities } from "../src/entities.js";
import { createAppliance } from "../src/appliances/index.js";

const rows = [
  ["select.w_programme", "app_program_select", "Cottons"],
  ["switch.w_short", "app_option_143_washer", "off"],
  ["switch.w_soak", "app_option_156", "unavailable"],
  ["select.w_delayed_start", "app_start_mode", "start_at"],
  ["time.w_start_at", "app_start_at", "07:30:00"],
  ["time.w_finish_at", "app_finish_at", "09:00:00"],
  ["number.w_level", "app_set_480", "90"],
  ["sensor.w_used", "app_twindos_1_used_last", "18"],
  ["switch.w_new", "app_set_9999", "on"],
  ["button.w_start", "start", "unknown"],
  ["button.w_stop", "stop", "unavailable"],
  ["binary_sensor.w_mobile_start", "mobile_start", "off"],
  ["sensor.w_messages", "app_notifications", "none"],
];
const hass = {
  entities: Object.fromEntries(rows.map(([id, tk]) => [id, { entity_id: id, device_id: "d", translation_key: tk }])),
  states: Object.fromEntries(rows.map(([id, , state]) => [id, { state, attributes: {} }])),
};
const roles = resolveEntities(hass, { device: "d" }, createAppliance("washer").entityFields);
assert.equal(roles.twindos_1_level, "number.w_level");
assert.equal(roles.messages, "sensor.w_messages");
assert.equal(roles.twindos_1_used, "sensor.w_used");

const map = deviceControls(hass, "d");
assert.ok(hasControls(map, []));
assert.ok(!hasControls(deviceControls(hass, "other"), []));

let view = buildView(hass, map, roles);
assert.equal(view.hint, null);
assert.deepEqual(view.extras.map(({ id }) => id), ["switch.w_short"]); // unavailable soak is hidden
assert.deepEqual(view.delay.map(({ id }) => id), ["select.w_delayed_start", "time.w_start_at"]);
assert.deepEqual(view.actions.map(({ role }) => role), ["start"]);
assert.deepEqual(view.settings.map((g) => [g.group, g.rows.length]), [["twindos", 1], ["other", 1]]);

hass.localize = (path) => (path.endsWith("switch.app_option_143_washer.name") ? "Short" : "");
assert.equal(buildView(hass, map, roles).extras[0].name, "Short");

hass.states["select.w_programme"] = { state: "unavailable", attributes: {} };
view = buildView(hass, map, roles);
assert.equal(view.hint, "remote_start");
console.log("ok controls");
