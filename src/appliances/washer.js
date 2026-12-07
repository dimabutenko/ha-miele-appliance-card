import { Appliance } from "./appliance.js";
import { WasherDisplay } from "../display/washer-display.js";

export class Washer extends Appliance {
  get extraEntities() {
    return [
      { name: "spin_speed", domain: "sensor", suffix: "spin_speed" },
      // TwinDos: the fill level of the two bottles
      {
        name: "twindos_1_level",
        domain: "sensor",
        suffix: "twindos_1_level",
        also: [{ domain: "number", translationKey: "app_set_480" }],
      },
      {
        name: "twindos_2_level",
        domain: "sensor",
        suffix: "twindos_2_level",
        also: [{ domain: "number", translationKey: "app_set_481" }],
      },
    ];
  }

  createDisplay(t) {
    return new WasherDisplay(t);
  }

  // The crosspiece turns slowly under the water while washing, then fast and
  // bare once spin kicks the water out.
  drumView({ running, doorOpen, phase, antiCrease }) {
    const working = running && !doorOpen; // an open door means nothing turns
    const spinPhase = /spin|drain/.test((phase || "").toLowerCase());
    // The crease guard turns the drum slowly, with no water.
    const gentle = antiCrease && !running && !doorOpen;
    return {
      water: working && !spinPhase,
      steam: false,
      crosspiece: { spin: working || gentle, fast: working && spinPhase },
    };
  }

  readState(num, str) {
    return {
      spinSpeed: num("spin_speed"),
      twindos: [1, 2].map((i) => ({
        level: num(`twindos_${i}_level`),
      })),
    };
  }
}
