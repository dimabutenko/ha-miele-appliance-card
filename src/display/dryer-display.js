import { Display } from "./display.js";
import { phaseLabel } from "../i18n/index.js";

// The dryer's screen: the drying step (dryness level) and temperature. A dryer
// has no spin speed.
export class DryerDisplay extends Display {
  // The dryness reached so far stands next to the phase, while drying and after it.
  describe(s) {
    const d = super.describe(s);
    const drying = s.running || s.status === "pause" || s.status === "program_ended";
    if (!d.standby && !d.error && !s.debug && drying && s.dryness && !Number.isFinite(Number(s.dryness))) {
      d.phase = d.phase ? `${d.phase} · ${s.dryness}` : s.dryness;
    }
    return d;
  }

  params(s) {
    const t = this.t, out = [];
    const step = s.dryingStep && s.dryingStep !== "unknown" ? phaseLabel(s.dryingStep) : null;
    if (step) out.push({ kind: "tag", value: step, tip: t("tooltips.drying_step") });
    if (s.targetTemp != null) out.push({ kind: "temp", value: String(Math.round(s.targetTemp)), unit: s.tempUnit || "°C", tip: t("tooltips.temperature") });
    return out;
  }
}
