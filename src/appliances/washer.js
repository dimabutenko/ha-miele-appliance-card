import { Appliance } from "./appliance.js";
import { WasherDisplay } from "../display/washer-display.js";

export class Washer extends Appliance {
  get extraEntities() {
    return [
      { name: "spin_speed", domain: "sensor", suffix: "spin_speed" },
      // TwinDos: two bottles, each with a fill level and the detergent the last wash used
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
      {
        name: "twindos_1_used",
        domain: "sensor",
        suffix: "twindos_1_used_by_last_wash",
        aliases: ["app_twindos_1_used_last"],
      },
      {
        name: "twindos_2_used",
        domain: "sensor",
        suffix: "twindos_2_used_by_last_wash",
        aliases: ["app_twindos_2_used_last"],
      },
      // The weighed load, and what the selected program takes at most
      { name: "load", domain: "sensor", suffix: "detected_load", aliases: ["app_load_detected"] },
      { name: "load_max", domain: "sensor", suffix: "maximum_load", aliases: ["app_load_max"] },
      // Tells when the appliance's own figures for the last cycle have arrived
      { name: "cycle", domain: "event", suffix: "cycle" },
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
      load: num("load"),
      loadMax: num("load_max"),
      twindos: [1, 2].map((i) => ({
        level: num(`twindos_${i}_level`),
        used: num(`twindos_${i}_used`),
      })),
    };
  }
}
