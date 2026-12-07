import { Appliance } from "./appliance.js";
import { DryerDisplay } from "../display/dryer-display.js";

export class Dryer extends Appliance {
  get extraEntities() {
    return [
      { name: "drying_step", domain: "sensor", suffix: "drying_step", aliases: ["drying_level"] },
      // The level the laundry has reached so far
      { name: "dryness", domain: "sensor", suffix: "dryness_reached", aliases: ["app_dryness_reached"] },
    ];
  }

  createDisplay(t) {
    return new DryerDisplay(t);
  }

  // The same crosspiece drum as the washer, but dry: no water, and steam rises
  // out of the load while it dries.
  drumView({ running, doorOpen, phase, antiCrease }) {
    const turning = running && !doorOpen;
    // Steam rises only while it dries: not in the cooling phase and not in the crease guard,
    // which still turns the drum now and then.
    const cooling = /cool/.test((phase || "").toLowerCase());
    const gentle = antiCrease && !running && !doorOpen;
    return {
      water: false,
      steam: turning && !cooling,
      crosspiece: { spin: turning || gentle, fast: false },
    };
  }

  readState(num, str) {
    return { dryingStep: str("drying_step") };
  }
}
