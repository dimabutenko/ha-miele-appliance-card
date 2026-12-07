import { Display } from "./display.js";

// The washer's screen: spin speed, temperature and the weighed load.
export class WasherDisplay extends Display {
  params(s) {
    const t = this.t, out = [];
    if (s.spinSpeed != null) out.push({ kind: "spin", value: String(Math.round(s.spinSpeed)), unit: s.spinUnit || "rpm", tip: t("tooltips.spin") });
    if (s.targetTemp != null) out.push({ kind: "temp", value: String(Math.round(s.targetTemp)), unit: s.tempUnit || "°C", tip: t("tooltips.temperature") });
    if (s.load > 0) {
      const kg = t("ui.kg");
      const of = s.loadMax > 0 ? ` / ${s.loadMax} ${kg}` : "";
      out.push({ kind: "tag", value: `${s.load.toFixed(1)} ${kg}`, tip: `${t("tooltips.load")}: ${s.load.toFixed(1)} ${kg}${of}` });
    }
    return out;
  }
}
