<p align="center">
  <img src="https://raw.githubusercontent.com/dimabutenko/ha-miele-appliance-card/master/images/icon.png" width="128" alt="Appliance Card icon">
</p>

<h1 align="center">Appliance Card</h1>

<p align="center">
  A Lovelace card for a <b>washer</b> or <b>tumble dryer</b>, drawn like a real front panel:
  animated drum, an opening door and a colour LCD with the program, time, spin speed and temperature.
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/dimabutenko/ha-miele-appliance-card/master/images/hero.png" alt="Washer running, washer finished with the door open, dryer drying">
</p>

The card works with the [ha-miele-cloud](https://github.com/dimabutenko/ha-miele-cloud) integration (0.7 or newer):
pick a **device** and it finds the entities by role, or set each entity yourself. There is no title and no visible
container: the appliance itself is the card. No brand marks, shapes only.

## Features

- **Washer and dryer** from the same card (`appliance: washer | dryer`), each with its own drum behaviour and its own LCD.
- **Animated drum.** The same three-armed crosspiece in both appliances. The washer turns it slowly under a
  settling, splashing water pool, then fast and bare during spin. The dryer turns it dry, with steam rising
  from the load. There is no vent grille: the front is cut short, the drum sits high.
- **One device is enough.** A device picker (or a prefix, or entity by entity) wires the roles.
- **Real program flow.** Water, steam, rotation speed, the colour of the progress arc and the LCD all follow the
  appliance's phase, and everything stops as soon as the door opens.
- **A door that really opens.** When the door sensor reports open, the door swings out (hinge left or right) with
  its deep glass bowl, and you look into the drum. Nothing turns while it is open.
- **Progress arc** around the door, coloured per program phase, keeping a coloured history of each phase.
- **Colour LCD** with the program (with a thumbnail) and its current phase, a big time, elapsed and finish time, spin
  speed, temperature and a row of status tiles that only shows what is lit. Hover any icon for a tooltip.
- **Program thumbnails.** About 70 programs of the washer and the dryer, drawn as small vector tiles
  (cottons, delicates, woollens, quick, eco, sportswear, duvets, ...).
- **TwinDos** (washers that have it): how much the wash that just ended took from each bottle, and a tile that lights up when a bottle is low or empty.
- **Control window.** Tap the screen to choose the program and its options and to change the appliance's settings.
- **Translations** of the card's own texts (English by default, Russian included); program, phase and setting names
  come from the integration.

## Animations

These are recordings of the real card running a whole program on a fake clock (10 simulated minutes per second),
so the countdown moves. This is what you will see on your dashboard.

| Washer: door open → close → wash → rinse → spin → finished → door open | Dryer: door open → close → drying with steam → finished → door open |
|:---:|:---:|
| <img src="https://raw.githubusercontent.com/dimabutenko/ha-miele-appliance-card/master/images/animations/washer-cycle.webp" width="300" alt="Washer cycle animation"> | <img src="https://raw.githubusercontent.com/dimabutenko/ha-miele-appliance-card/master/images/animations/dryer-cycle.webp" width="300" alt="Dryer cycle animation"> |

What moves, and when:

| Animation | When |
|---|---|
| Crosspiece turns slowly, water slops and splashes | Washer, any phase except spin and drain |
| Crosspiece spins fast, no water | Washer, spin and drain |
| Crosspiece turns, steam rises and fades | Dryer, while running |
| Progress arc fills, each phase in its own colour | Whenever a program has progress |
| Door swings open or closed, drum area switches to the inside of the drum | The door sensor changes |
| Colon in the time blinks, the time counts down on its own | While running, driven by `finish_time` |
| Everything in the drum stops | Door open, or the machine is not running |

## Screenshots

| Washing | Delayed start | Finished, door open |
|:---:|:---:|:---:|
| <img src="https://raw.githubusercontent.com/dimabutenko/ha-miele-appliance-card/master/images/screenshots/washer-running.png" width="220"> | <img src="https://raw.githubusercontent.com/dimabutenko/ha-miele-appliance-card/master/images/screenshots/washer-delayed-start.png" width="220"> | <img src="https://raw.githubusercontent.com/dimabutenko/ha-miele-appliance-card/master/images/screenshots/washer-finished-door-open.png" width="220"> |

| Dryer | Error | Door hinge on the right |
|:---:|:---:|:---:|
| <img src="https://raw.githubusercontent.com/dimabutenko/ha-miele-appliance-card/master/images/screenshots/dryer-drying.png" width="220"> | <img src="https://raw.githubusercontent.com/dimabutenko/ha-miele-appliance-card/master/images/screenshots/washer-error.png" width="220"> | <img src="https://raw.githubusercontent.com/dimabutenko/ha-miele-appliance-card/master/images/screenshots/door-open-right-hinge.png" width="220"> |

## Installation

### HACS

HACS → ⋮ → *Custom repositories* → add `https://github.com/dimabutenko/ha-miele-appliance-card` with type
*Dashboard* (Lovelace), then download **Appliance Card**. The repository and the file keep their old name
(`miele-appliance-card.js`), so existing dashboard resources keep working.

### Manual

1. Download `miele-appliance-card.js` from the latest [release](https://github.com/dimabutenko/ha-miele-appliance-card/releases/latest)
   and copy it to `/config/www/community/miele-appliance-card/`.
2. Add it as a dashboard resource (Settings → Dashboards → ⋮ → Resources → Add resource):
   `/local/community/miele-appliance-card/miele-appliance-card.js`, type *JavaScript Module*.

## Configuration

The card has a visual editor. The card type is `custom:home-appliance-card` (the old `custom:miele-appliance-card`
still works).

There are three ways to tell the card where its entities are, and they can be combined (the most specific wins):

1. **`device`**: the id of a device. Every entity of the device is looked at and matched to a role by its
   translation key or by the tail of its entity id (`..._remaining_time`, `..._end_time`, ...). In the editor this is
   a normal device picker.
2. **`prefix`**: the entity ids share a prefix: `sensor.<prefix>_status`, `binary_sensor.<prefix>_door`, ...
3. **`entities`**: one entity per role. Wins over both of the above, so it can fix a single role or build the whole
   card by hand.

```yaml
type: custom:home-appliance-card
appliance: washer # or dryer
device: 0123456789abcdef0123456789abcdef # the easiest: all entities of the device
door_hinge: left # optional: left | right
language: en # optional: en | ru. Default: the Home Assistant language, falls back to en
```

```yaml
# or, entity by entity (every role is optional; what is missing is simply not shown)
type: custom:home-appliance-card
appliance: dryer
entities:
  status: sensor.dryer_status
  phase: sensor.dryer_phase
  remaining: sensor.dryer_remaining
  door: binary_sensor.dryer_door
```

| Option | Default | Meaning |
|---|---|---|
| `appliance` | `washer` | `washer` or `dryer`: picks the silhouette, the drum and the LCD |
| `device` | – | Device id; its entities are picked up by role |
| `prefix` | – | Shared prefix of the entity ids |
| `entities` | – | Per-role entities (see below) |
| `door_hinge` | `left` | Which side the door is hinged on, when it is shown open |
| `language` | auto | `en` or `ru` |
| `debug` | `false` | Line 2 of the LCD shows the raw program value |
| `controls` | `true` | `false` turns the control window off (e.g. for a wall tablet) |
| `program_names` | – | Override program texts, e.g. `gentle_smoothing: Bed linen` |

### Roles

Every role is optional: anything missing is simply not shown. With `device`, a role is also found under the
alternative names listed.

| Role | Entity (with `prefix`) | Other names | Used for |
|---|---|---|---|
| `running` | `binary_sensor.<prefix>_running` | | drum animation, ring, power button |
| `finished` | `binary_sensor.<prefix>_finished` | `program_finished` | the program is over though the appliance still says "in use" (a dryer's crease guard): shows "Finished" |
| `anti_crease` | `binary_sensor.<prefix>_anti_crease` | `crease_guard` | the crease guard after the program: the drum turns slowly (no steam), the LCD shows the guard; without this role the phase name is used |
| `failure` | `binary_sensor.<prefix>_failure` | | error on the LCD |
| `door` | `binary_sensor.<prefix>_door` | | opens the door |
| `status` | `sensor.<prefix>_status` | | status tile and line (paused, finished, start in ...), screen off when the machine is off |
| `phase` | `sensor.<prefix>_program_phase` | `phase` | current phase line and ring colour |
| `program_id` | `sensor.<prefix>_program_id` | `program` | program name and thumbnail |
| `progress` | `sensor.<prefix>_progress` | | progress ring |
| `remaining` | `sensor.<prefix>_remaining` | `remaining_time` | big time |
| `elapsed` | `sensor.<prefix>_elapsed` | `elapsed_time` | elapsed time |
| `start_time` | `sensor.<prefix>_start_time` | `delayed_start` | the same as a timestamp |
| `finish_time` | `sensor.<prefix>_finish_time` | `end_time` | finish time, live countdown |
| `target_temperature` | `sensor.<prefix>_target_temperature` | | temperature |
| `notification` | `binary_sensor.<prefix>_notification` | | bell tile |
| `messages` | `sensor.<prefix>_appliance_messages` | `app_notifications` | texts in the attribute `messages`: bell tile and the control window |
| `start`, `pause`, `stop` | `button.<prefix>_start` / `_pause` / `_stop` | | buttons of the control window |
| `mobile_start` | `binary_sensor.<prefix>_mobile_start` | | phone tile |
| `spin_speed` | `sensor.<prefix>_spin_speed` | | spin speed (**washer only**) |
| `twindos_1_level`, `twindos_2_level` | `sensor.<prefix>_twindos_N_level` | `number` with translation key `app_set_480` / `_481` | fill level of a TwinDos bottle (**washer only**) |
| `twindos_1_used`, `twindos_2_used` | `sensor.<prefix>_twindos_N_used_by_last_wash` | `app_twindos_N_used_last` | millilitres the wash took from a bottle, shown once it ended (**washer only**) |
| `cycle` | `event.<prefix>_cycle` | | `cycle_data_ready` says that the figures of the ended cycle have arrived (**washer only**) |
| `load`, `load_max` | `sensor.<prefix>_detected_load` / `_maximum_load` | `app_load_detected`, `app_load_max` | weighed load on the LCD (**washer only**; the dryer reports none) |
| `dryness` | `sensor.<prefix>_dryness_reached` | `app_dryness_reached` | dryness reached so far, next to the phase (**dryer only**) |
| `drying_step` | `sensor.<prefix>_drying_step` | `drying_level` | drying step (**dryer only**) |
| `power_on`, `power_off` | `button.<prefix>_power_on` / `_power_off` | | the power button of the card: **tap** it to turn the appliance off (or on when it is off), after a confirmation |

### What the sensors may contain

What the card reads from the status, program and phase sensors:

- **status**: `in_use`, `pause`, `waiting_to_start`, `program_ended` (also `end_of_cycle`), `off`, ...
- **program** and **phase**: either a snake_case key (`cottons`, `main_wash`) or human text. With text, an attribute
  `program_key` / `phase_key` on the entity carries the key (the card uses it for the thumbnail and the colour).

Names of programs and phases are **not translated by the card**: it shows the integration's text, or the key made
readable (`main_wash` → "Main wash").

## Reading the LCD

| Where | What |
|---|---|
| Top left | The program: a thumbnail, its name and, under it, the current phase (the phase pulses while the program runs) |
| Row of tiles, top right | Only what is lit, packed to the right. See below |
| Right, big | Time left, or the time until a delayed start |
| Bottom row | Groups separated by thin bars: spin speed, temperature, weighed load, TwinDos use of the ended wash (a drop with the bottle number), elapsed time (stopwatch), expected finish (flag) |
| Red `Error` | The appliance reports a failure |

Tiles, left to right (a tile appears only when it has something to say):

| Tile | Meaning |
|---|---|
| ▶ ⏸ clock ✓ | Status: running, paused, waiting for a delayed start, finished |
| Drop with 1 or 2 | TwinDos bottle 1 / 2: empty (red), or possibly empty or at 20 % or less (amber), from the appliance's messages and the fill level |
| Bell | A notification or an appliance message is pending (hover to read the messages) |
| Phone | Mobile start is enabled: the appliance can be started from the Miele app |

Spin speed and temperature are coloured by their value (cold blue to hot red, slow blue to fast pink).

The LCD is dark while the machine is switched off. The power button on the left is green while the
machine is on (idle, running, paused, finished ...) and red while it is off.

On the card itself there is the power button on the left (tap, confirm), when the `power_on` / `power_off` buttons exist. During the crease guard the drum turns slowly and the LCD says so; steam rises only while it dries (not while it cools).

## Control window

**Tap the screen** of the appliance to open it. It appears when the device has something to change, and shows only
what that appliance has. Controls are found on the device by translation key (as registered by
[ha-miele-cloud](https://github.com/dimabutenko/ha-miele-cloud) 0.7), so entity ids and languages do not matter.

- **Program**: appliance messages, program, its options, TwinDos (including white / coloured), delayed start, and
  Start / Pause / Stop. Start and Stop ask for confirmation.
- **Settings**: collapsed groups (laundry care, TwinDos, sounds, display, other). Changing the heater rating shows a
  warning first: it must match the electrical wiring.

A program can be chosen only while remote start (MobileStart) is enabled on the appliance; the window says so
otherwise. Whatever is unavailable is hidden. The `ⓘ` next to a name explains it.

Names of the controls follow the language of the Home Assistant interface; values in the lists are shown as the
integration gives them, so their language is the integration's setting.

### Translations

The card's own texts (status words, tooltips, the control window, the editor) live in `src/i18n/` (`en.js` is the
default, `ru.js` is Russian). To add a language, copy `en.js` to e.g.
`de.js`, translate the values and register it in `src/i18n/index.js`.

## Development

The source is split into modules under `src/`: entity resolution (`entities.js`), the normalisation of status, program
and phase (`vocabulary.js`), an abstract `Appliance` with `Washer` and `Dryer`, an abstract `Display` with a washer
and a dryer LCD, the SVG template, geometry and the translations. To add a kind of appliance, subclass `Appliance`
and register it in `src/appliances/index.js`. It is bundled into the single
file `miele-appliance-card.js` (not committed). To build locally:

```
npm install   # once
npm run build
```

### Releasing

Push a version tag; the GitHub Action builds the bundle and attaches it to a new release, which is what HACS installs:

```
git tag v0.6.0
git push origin v0.6.0
```

Repository images live in `images/`: `icon.svg` / `icon.png`, `social-preview.png` (upload it under *Settings → General →
Social preview*), `hero.png` and the screenshots. The screenshots are rendered from the real card.
