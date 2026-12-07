// What can be changed on the appliance. Controls are found on the device by translation key, so the
// language and the entity ids do not matter. Pure functions over `hass`: no DOM here.

export const PROGRAM_KEY = "app_program_select";
export const HEATER_KEY = "app_set_460";
const START_MODE_KEY = "app_start_mode";
const START_TIMES = { start_at: "app_start_at", finish_at: "app_finish_at" };

// Options of the selected program, in the order they are shown.
const OPTION_ORDER = [323, 294, 118, 292].map((n) => `app_option_${n}`);
const TWINDOS_ORDER = [668, 341, 669, 670].map((n) => `app_option_${n}`);
const EXTRA_ORDER = [46, 47, 143, 146, 147, 152, 153, 154, 155, 156, 362, 364, 365, 496, 497, 499].map(
  (n) => `app_option_${n}`
);

// Setting groups. A setting not listed here ends up in `other`.
const GROUPS = {
  laundry: [447, 446, 461, 466, 674, 708, 564, 730, 731, 622, 566, 350, 458, 544, 545, 546, 452, 460],
  twindos: [454, 456, 480, 481],
  sound: [1050, 187, 188, 289, 618, 619],
  display: [99, 191, 324, 16, 315, 316],
  other: [520, 548, 550, 682, 698],
};
const TWINDOS_INFO = [1, 2].flatMap((n) => ["detergent", "used_last", "used_total"].map((k) => `app_twindos_${n}_${k}`));

// { translation_key: { id, washer } } for the entities of a device.
export function deviceControls(hass, deviceId) {
  const out = {};
  for (const e of Object.values(hass?.entities || {})) {
    if (e.device_id !== deviceId || !e.translation_key || e.hidden) continue;
    // Some options are worded differently on washers: `app_option_143_washer`.
    const m = /^(app_option_\d+)_washer$/.exec(e.translation_key);
    out[m ? m[1] : e.translation_key] = { id: e.entity_id, platform: e.platform, tk: e.translation_key, custom: e.name };
  }
  return out;
}

export function hasControls(map, actions) {
  return Object.keys(map).some((k) => k === PROGRAM_KEY || /^app_(set|option)_\d+$/.test(k)) || actions.length > 0;
}

// The user's own name of the entity, else the integration's translation in the language of the
// interface, else the friendly name without the device name.
function nameOf(hass, entry, kind, attributes) {
  const translated =
    entry.custom || hass.localize?.(`component.${entry.platform}.entity.${kind}.${entry.tk}.name`);
  if (translated) return translated;
  const device = hass.devices?.[hass.entities[entry.id]?.device_id];
  const prefix = `${device?.name_by_user || device?.name} `;
  const full = attributes.friendly_name || entry.id;
  return full.startsWith(prefix) ? full.slice(prefix.length) : full;
}

function row(hass, map, key) {
  const entry = map[key];
  const state = entry && hass.states[entry.id];
  if (!state || state.state === "unavailable") return null; // unavailable is normal: just not shown
  const a = state.attributes || {};
  const kind = entry.id.split(".")[0];
  return {
    key,
    id: entry.id,
    kind,
    value: state.state === "unknown" ? "" : state.state,
    name: nameOf(hass, entry, kind, a),
    options: a.options || [],
    min: a.min,
    max: a.max,
    step: a.step,
    unit: a.unit_of_measurement || "",
  };
}

// `roles` are the card's resolved entities (`start`, `stop`, `pause`, `mobile_start`, `messages`).
export function buildView(hass, map, roles) {
  const rows = (keys) => keys.map((k) => row(hass, map, k)).filter(Boolean);
  const usable = (role) => {
    const s = hass.states[roles[role]];
    return s && s.state !== "unavailable" ? roles[role] : null;
  };

  const program = row(hass, map, PROGRAM_KEY);
  let hint = null;
  if (map[PROGRAM_KEY] && !program) {
    hint = hass.states[roles.mobile_start]?.state === "on" ? "not_now" : "remote_start";
  }

  const mode = row(hass, map, START_MODE_KEY);
  const delay = mode ? [mode, ...rows(START_TIMES[mode.value] ? [START_TIMES[mode.value]] : [])] : [];

  const listed = new Set(Object.values(GROUPS).flat().map((n) => `app_set_${n}`));
  const rest = Object.keys(map).filter((k) => /^app_set_\d+$/.test(k) && !listed.has(k));
  const settings = Object.entries(GROUPS)
    .map(([group, ids]) => ({
      group,
      rows: rows([...ids.map((n) => `app_set_${n}`), ...(group === "other" ? rest : [])]),
      info: group === "twindos" ? rows(TWINDOS_INFO).filter((r) => r.value !== "") : [],
    }))
    .filter((g) => g.rows.length || g.info.length);

  return {
    messages: messagesOf(hass.states[roles.messages]),
    hint,
    program: program ? [program, ...rows(OPTION_ORDER)] : rows(OPTION_ORDER),
    twindos: rows(TWINDOS_ORDER),
    extras: rows(EXTRA_ORDER),
    delay,
    actions: ["start", "pause", "stop"].map((role) => ({ role, id: usable(role) })).filter((a) => a.id),
    settings,
  };
}

export function messagesOf(state) {
  const list = state?.attributes?.messages;
  return Array.isArray(list) ? list.map(String) : [];
}
