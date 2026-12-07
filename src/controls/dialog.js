// The control window: a "Program" tab and a "Settings" tab in a native <dialog>. It is rebuilt only
// when what it shows changes, so an open list is not closed by unrelated state updates.
import { buildView, HEATER_KEY } from "./model.js";

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children.filter(Boolean));
  return node;
}

export class ControlDialog {
  constructor(root) {
    this._dialog = el("dialog", { className: "ctl" });
    this._dialog.addEventListener("click", (ev) => {
      if (ev.target === this._dialog) this._dialog.close(); // a tap on the backdrop
    });
    root.appendChild(this._dialog);
    this._openTips = new Set();
    this._openGroups = new Set();
    this._tab = "program";
  }

  get open() {
    return this._dialog.open;
  }

  show(ctx) {
    this._signature = null;
    this.update(ctx);
    this._dialog.showModal();
  }

  // ctx: { hass, map, roles, t, title }
  update(ctx) {
    this._ctx = ctx;
    const view = buildView(ctx.hass, ctx.map, ctx.roles);
    const signature = JSON.stringify([view, ctx.title, this._tab]);
    if (signature === this._signature) return;
    this._signature = signature;
    this._render(view);
  }

  _redraw() {
    this._signature = null;
    this.update(this._ctx);
  }

  _render(view) {
    const { t, title } = this._ctx;
    const scroll = this._dialog.querySelector(".ctl-body")?.scrollTop || 0;
    const hasProgram =
      view.hint || view.program.length || view.twindos.length || view.extras.length || view.delay.length || view.actions.length;
    const tabs = [hasProgram && "program", view.settings.length && "settings"].filter(Boolean);
    const tab = tabs.includes(this._tab) ? this._tab : tabs[0];

    const close = el("button", { className: "ctl-close", type: "button", textContent: "✕", title: t("controls.close") });
    close.addEventListener("click", () => this._dialog.close());

    const tabBar =
      tabs.length > 1 &&
      el(
        "div",
        { className: "ctl-tabs" },
        ...tabs.map((name) => {
          const b = el("button", { type: "button", textContent: t(`controls.tab_${name}`), className: name === tab ? "on" : "" });
          b.addEventListener("click", () => {
            this._tab = name;
            this._redraw();
          });
          return b;
        })
      );

    const body = el("div", { className: "ctl-body" });
    if (view.messages.length) {
      body.append(el("ul", { className: "ctl-messages" }, ...view.messages.map((m) => el("li", { textContent: m }))));
    }
    if (tab === "program") this._renderProgram(body, view);
    else if (tab === "settings") this._renderSettings(body, view);
    else body.append(el("p", { className: "ctl-hint", textContent: t("controls.nothing") }));

    this._dialog.replaceChildren(
      el("div", { className: "ctl-head" }, el("h2", { textContent: title }), close),
      tabBar || el("div"),
      body,
      tab === "program" ? this._actions(view.actions) : el("div")
    );
    body.scrollTop = scroll;
  }

  _renderProgram(body, view) {
    const { t } = this._ctx;
    if (view.hint) body.append(el("p", { className: "ctl-hint", textContent: t(`controls.hint_${view.hint}`) }));
    body.append(...view.program.map((r) => this._row(r)));
    if (view.extras.length) body.append(...view.extras.map((r) => this._row(r)));
    if (view.twindos.length) {
      body.append(el("h3", { textContent: "TwinDos" }), ...view.twindos.map((r) => this._row(r)));
    }
    if (view.delay.length) body.append(el("hr"), ...view.delay.map((r) => this._row(r)));
  }

  _renderSettings(body, view) {
    const { t } = this._ctx;
    for (const { group, rows, info } of view.settings) {
      const box = el(
        "details",
        { open: this._openGroups.has(group) },
        el("summary", { textContent: t(`controls.group_${group}`) }),
        ...rows.map((r) => this._row(r)),
        ...info.map((r) =>
          el(
            "div",
            { className: "ctl-row" },
            el("span", { className: "ctl-label", textContent: r.name }),
            el("span", { textContent: `${r.value} ${r.unit}`.trim() })
          )
        )
      );
      box.addEventListener("toggle", () => this._openGroups[box.open ? "add" : "delete"](group));
      body.append(box);
    }
  }

  _actions(actions) {
    const { t, hass } = this._ctx;
    return el(
      "div",
      { className: "ctl-actions" },
      ...actions.map(({ role, id }) => {
        const b = el("button", { type: "button", textContent: t(`controls.${role}`), className: role });
        b.addEventListener("click", () => {
          if (role !== "pause" && !window.confirm(t(`controls.confirm_${role}`))) return;
          hass.callService("button", "press", { entity_id: id });
        });
        return b;
      })
    );
  }

  _text(path) {
    const text = this._ctx.t(path);
    return text === path ? null : text;
  }

  // A list value as Home Assistant words it (the delayed start modes are translated by the integration).
  _option(r, option) {
    const { hass } = this._ctx;
    return hass.formatEntityState?.(hass.states[r.id], option) || option;
  }

  _row(r) {
    const { t } = this._ctx;
    const label = el("span", { className: "ctl-label", textContent: r.name });
    const tip = this._text(`controls.tips.${r.key}`);
    const line = el("div", { className: "ctl-row" }, label);
    const wrap = el("div", {}, line);

    if (tip) {
      const text = el("p", { className: "ctl-tip", textContent: tip, hidden: !this._openTips.has(r.key) });
      const info = el("button", { type: "button", className: "ctl-info", textContent: "ⓘ", title: tip });
      info.addEventListener("click", () => {
        text.hidden = !text.hidden;
        this._openTips[text.hidden ? "delete" : "add"](r.key);
      });
      label.append(info);
      wrap.append(text);
    }
    if (r.key === HEATER_KEY) wrap.append(el("p", { className: "ctl-warning", textContent: t("controls.heater_warning") }));

    line.append(this._input(r));
    return wrap;
  }

  _input(r) {
    const { t } = this._ctx;
    const label = r.name;
    if (r.kind === "switch") {
      const box = el("input", { type: "checkbox", className: "ctl-switch", checked: r.value === "on" });
      box.setAttribute("aria-label", label);
      box.addEventListener("change", () => this._call("switch", box.checked ? "turn_on" : "turn_off", r, {}));
      return box;
    }
    if (r.kind === "select") {
      const select = el(
        "select",
        {},
        ...(r.options.includes(r.value) ? [] : [el("option", { value: "", textContent: "—", disabled: true })]),
        ...r.options.map((o) => el("option", { value: o, textContent: this._option(r, o) }))
      );
      select.value = r.options.includes(r.value) ? r.value : "";
      select.setAttribute("aria-label", label);
      select.addEventListener("change", () => {
        if (r.key === HEATER_KEY && !window.confirm(`${t("controls.heater_warning")}\n\n${label}: ${select.value}?`)) {
          this._redraw();
          return;
        }
        this._call("select", "select_option", r, { option: select.value });
      });
      return select;
    }
    const isTime = r.kind === "time";
    const input = el("input", { type: isTime ? "time" : "number" });
    if (!isTime) Object.assign(input, { min: r.min, max: r.max, step: r.step || 1 });
    input.value = isTime ? r.value.slice(0, 5) : r.value;
    input.setAttribute("aria-label", label);
    input.addEventListener("change", () => {
      if (!input.value || !input.checkValidity()) {
        this._redraw();
        return;
      }
      if (isTime) this._call("time", "set_value", r, { time: `${input.value}:00` });
      else this._call("number", "set_value", r, { value: Number(input.value) });
    });
    return r.unit && !isTime ? el("span", { className: "ctl-unit" }, input, el("span", { textContent: r.unit })) : input;
  }

  // Home Assistant shows the error itself; the window goes back to the real value.
  _call(domain, service, r, data) {
    Promise.resolve(this._ctx.hass.callService(domain, service, { entity_id: r.id, ...data })).catch(() => this._redraw());
  }
}
