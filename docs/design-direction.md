# Real Sticky Note: design direction

This is the source of truth for how Real Sticky Note looks, moves and sounds. Read it before changing anything
visual. If a change needs to break a rule here, change this file in the same commit and say why.

## The idea

Real sticky notes work because you write one thing, or a few, stick it where you will see it, and your eye keeps
catching it until it is done. The app should feel like that: **a playful pastel notepad**, not a Windows utility.

Three words: **paper, playful, fluid.**

- **Paper**: pastel sheets, handwriting, tape. Every note is an object you could pick up.
- **Playful**: soft round shapes, a little bounce, nothing stiff or corporate.
- **Fluid**: Material 3 Expressive motion with iOS-style spatial continuity. Things grow out of where they came
  from and go back the same way.

The app must stay light. Nothing animates while idle, effects run once and stop, and every motion respects
reduced motion.

## Logo

The mark is the cards themselves: **three squircle notes in a casual stack with a hand-drawn check on the front
card**. There is no tile behind it and no letterform.

| Variant | Use | File |
|---|---|---|
| Pastel (main) | App icon, installer, tray, header, empty board, splash | `assets/icon.svg`, `icon.png`, `icon.ico` |
| Glass | Dark or photographic backgrounds, marketing | `assets/logo-glass.svg` |
| Graphite | One-colour and monochrome contexts. The back cards are darkest so the glass rim still reads on the front. | `assets/logo-graphite.svg` |

- **Geometry**, on a 256 grid: back card (146,112) 132px rotated 14°, middle card (134,122) 136px rotated 4°, front
  card (120,134) 140px rotated −7°. The squircle is a superellipse with n = 5. The check is
  `M-38 4 C-30 8 -20 18 -11 30 C2 4 18 -18 42 -34` at stroke 17 with round caps, in ink (white on graphite).
- **Colours**: front `#fbe593 → #f3cd52`, middle `#f9c9d4 → #f1a9ba`, back `#bfe8c6 → #99d6a6`, check `#26281F`.
- **Never** put the mark on a tile, add text inside it, recolour individual cards outside the three variants,
  rotate the whole stack, or add more cards.
- **It is built from code.** Edit `scripts/make-logo.cjs`, then run `npm run logo`. That regenerates the SVGs,
  `icon.png`, `icon.ico` and `src/renderer/logo.js`. Never hand-edit the outputs.
- **Motion**: the mark is meant to move. On a cold start the three cards fly in from different sides on the bouncy
  spring (staggered 0 / 110 / 220 ms). The check draws itself in at 700 ms, the front card nudges, and the
  wordmark rises. The whole sequence takes 1.5 s, never blocks input, and is skipped with reduced motion. Reuse the
  same parts for any future logo motion (fan out, peel off, shuffle) rather than inventing new shapes.

## Colour

| Token | Value | Use |
|---|---|---|
| `--bg` | `#f6f3ec` | Window surface (warm paper white) |
| `--surface` | `#ffffff` | Sheets, settings groups, search |
| `--surface-tonal` / `-2` | `#eeeae0` / `#e6e1d4` | Tonal buttons, fields, segmented track |
| `--ink` | `#26281f` | Text, primary buttons, selected chips |
| `--ink-2` / `--muted` | `#4f5348` / `#5c6055` | Secondary text; both pass 4.5:1 on `--bg` |
| `--accent` | `#e0a21a` | The heading full stop and the Ashes dot only |
| Paper | yellow `#fbe593`, rose `#f9cfd8`, orange `#fcd6b0`, mint `#cbeccd`, blue `#c9e1f7`, lavender `#ddd4fb` | Notes, Wrap fields, stat tiles |
| `--paper-ink` | ink at 74% | Text on paper (labels, meta) |

- Paper colours belong to content. Chrome stays neutral.
- No new hues. A new state uses ink, tonal surfaces or an existing paper colour.
- Small text must pass 4.5:1. Don't use `opacity` to dim text on paper; use `--paper-ink`.

## Type

- **UI**: Segoe UI Variable Text for body and controls; Segoe UI Variable Display for headlines.
- **Paper**: Segoe Print, only for what the user writes (note text, journal, win, tomorrow).
- **Scale**: page headline 30/700 at −0.02em; section titles 15–18/700; body 13–13.5; labels 11–12.5/600–700.
  Use sentence case and no ALL-CAPS labels.

## Shape

- **Squircles everywhere.** Every rounded box uses `corner-shape: var(--squircle)` (superellipse 1.6, about iOS's
  60% corner smoothing). Circles and pills stay true circles and pills.
- **One radius scale**: `--r-xs 10`, `--r-sm 14`, `--r-md 20`, `--r-lg 26`, `--r-xl 34`, `--r-full`.
  - Board window and composer: xl.
  - Cards, floating notes and paper: lg.
  - Groups, list rows, tiles and fields: md or sm.
  - Buttons and chips: full.
- **The window is round.** The board window is transparent, and its sheet has xl squircle corners and a soft shadow.
  Floating notes do the same with lg corners.
- **Shape morphs carry state** (M3 Expressive):
  - Chips are pills that become squircle boxes when selected.
  - Buttons squish into a squircle and scale to 0.94 when pressed.
  - Colour dots become rounded squares when chosen.
  - Pressed icon toggles get a tonal squircle.
- **Tape**: every note (board card or floating) carries one translucent white strip of tape at the top, slightly
  rotated. Don't put tape on anything that isn't a note.
- **Count badge**: the M3 "cookie" (9-lobe) shape. It spins once when the count changes.

## Components

- **Buttons**: one family only.
  - `primary`: ink fill, white text.
  - `tonal`: tonal or paper fill.
  - `text`.
  - `icon-button`: a 34px circle.
  - The **Stick FAB**: yellow, 52px, radius 20, docked at the right of the bottom bar. Nothing floats over content.
- **Segmented tabs**: a tonal track with a white squircle indicator that slides between tabs.
- **Filter chips**: outlined pills. When selected, an ink squircle indicator slides to the chip.
- **How the indicator slides** (tabs, filter chips, mood and card-size chips): one `.seg-ind` per row, on top of the row,
  carrying an inert copy of the row's labels in the selected colours (`placeSegments` in `app.js`). Labels stay readable
  inside and outside it at every frame. Don't move it with a view transition: that painted over labels and left ghost text.
- **Fields**: filled tonal squircles with a small label on top; a 2px ink ring on focus. Wrap fields are paper.
- **Checkbox**: a 20px squircle. When checked it fills with ink and the check pops in on the bouncy spring.
- **Switch**: the M3 switch. The thumb grows from 16 to 24 when on.
- **Slider**: the M3 Expressive slider, with a 16px track and a bar handle with a gap.
- **Settings**: grouped inset lists, as on iOS, with section labels outside the groups.
- **Icons**: Material Symbols Rounded only (via Iconify). Don't mix icon sets.
- **No native controls.** No `<select>`, no native date or time pickers, no OS popups: they render as flat Windows boxes
  and can open behind always-on-top notes. Use `picker()` / `datePicker()` in `app.js` (a field-styled button that
  opens a rounded paper sheet or calendar), or a chip sheet like the note's Focus and Snooze menus.
- **The board moves itself.** Holding its top bar or heading moves the window from JavaScript (`dragWindow` in the main
  process follows the real cursor). Windows' own title-bar drag (`-webkit-app-region: drag`) didn't move the board
  reliably, so it is kept only on floating notes. `npm run test:drag` covers it.
- **Pin to app works two ways.**
  - On a floating note, the pin button pins to the app you were just in (the one behind the note), in one click.
    Its tooltip names that app as you point at it.
  - On the board (each card's pin button, and "Pin to app" in the note sheet), you choose from every installed app:
    the Start menu's All apps list, with each app's own icon and a search box. Never offer only the apps that
    happen to be open.
  - An app is matched by its exe name, or by package family for Store apps (WhatsApp, Claude, Settings), so both kinds
    work. `observer.exe` reports both for the app in front, and lists the installed apps (`BuildLibrary`; icons come
    from the shell, because Electron's `getFileIcon` returns a generic icon for many apps). The list is saved as
    `app-library.json` beside the notes and refreshed in the background. `npm run test:pin` covers all of it.
- **Asking for support stays quiet.** The coffee link sits in the board's foot line and in Settings, and the tray has
  one item. The board shows one coffee note, once, after seven days and five crushed notes; either answer hides it for
  good. Never on a floating note, never a modal, never a badge. `npm run test:support` covers it.
- **Dev runs have their own taskbar ID** (`com.realstickynote.desktop.dev`). Sharing the installed app's ID grouped
  `npm run demo` with the installed app under one taskbar button showing electron.exe's logo. A stray Start menu
  shortcut carrying the app's ID (`Electron.lnk`) did the same: Windows takes the taskbar icon from it.
- **Pressed shapes stay round**: pressed buttons squish to about 40% of their height in radius, never a hard box.

## Motion

Choose the spring for the job:

| Token | Spring | Use |
|---|---|---|
| `--spring-bouncy` | ζ 0.6, about 350 ms | Objects that move or appear: indicators, checkboxes, FAB press, toast, pops |
| `--spring-expressive` | ζ 0.75, about 380 ms | Shared-element morphs: cards reflowing, composer growing |
| `--spring-smooth` | ζ 1 (no bounce), about 440 ms | Pages and big surfaces: push and pop, window-sized moves |
| `--ease-out` / `--ease-in` | M3 emphasised | Fades, colour, exits |

The springs are `linear()` curves generated from damped-spring maths; regenerate them rather than hand-tuning.

- **Spatial continuity**: everything opens from where it came from, using the View Transitions API through
  `transition()`.
  - The composer grows out of the Stick button (container transform) and shrinks back into it.
  - Editing grows the card into the composer, and saving shrinks it back into that card, or into the new card.
  - Pages push in from the right over a parallaxing, dimmed board, and pop back the same way, keeping the board's
    scroll position and search text.
  - The window pops in on show (native fade, plus content scaling up from 0.94 on the bouncy spring) and fades out
    on hide.
- **Rules**:
  - Animate only transform, opacity and clip-path.
  - Hover effects only under `(hover: hover) and (pointer: fine)`.
  - Exits are faster than entrances.
  - Nothing loops or animates while idle.
  - Typing and search never trigger transitions.
  - Reduced motion skips every transition and keeps the state change.
- **Crush** (`src/renderer/crumple.js`): real paper crumples into straight ridges that meet at sharp points, with flat
  facets between them that each catch the light differently. So the note is snapshotted (without its buttons), cut
  into an irregular triangle mesh and squeezed into a lumpy ball. The edges fold in first while the middle holds,
  ridges pop in and out of the plane, every facet is lit on its own, and the ball tumbles slightly, drops and fades.
  It takes 900 ms and runs the same way for floating notes and board cards. Canvas 2D only, one canvas, removed
  when done. Never go back to clipping the outline: that reads as a swipe, not a squeeze.
  - The sound is synthesised to match: a run of band-passed crackles timed to the squeeze beats.
  - No audio files are used, and the AudioContext closes as soon as the sound ends.
- **Snooze**: the note dozes off (sinks, shrinks, fades) and its window closes. It waits on the board and comes back
  on top when the time is up. A note dated for a later day (including Daily Wrap's "Schedule it") is snoozed until
  that day starts, so it never sits on screen early.

## Daily Wrap share card

The card is a celebration and an invitation, made to stop a scroll: a warm sunburst, confetti kept off the words,
a "Mission complete!" stamp, the day's number huge with a pile of crumpled notes beside it, chips for focus minutes,
mood and streak, the crushed list on a taped sheet (it always keeps at least three rows), the win of the day on a
mint note, and "My productive day. What's yours?" at the foot. Post (1080 × 1350), Story (1080 × 1920) and Wide
(1200 × 630). The Wrap page shows a live preview; **Copy image** puts it on the clipboard for pasting into a post.

## Ashes and Daily Burn

- **Ashes** holds notes you set aside: notes you binned, and unfinished notes Daily Burn cleared. Nothing in Ashes is
  deleted, and every note can be revived.
- **Daily Burn** is opt-in. At midnight it moves unfinished plain notes from earlier days to Ashes. Checklists, dated
  notes and repeating notes never burn. Each burned note is tagged `burnedBy: 'daily'`.
- **You see it burn.** The next time the board opens, notes that burned overnight are still on Today with a "Burned
  overnight" tag. They then burn from the bottom up: a glowing ember edge rises, the paper chars and is masked away,
  with a soft crackle. Burning takes 1.8 s, and notes are staggered by 140 ms. A toast then says how many burned and
  that they can be revived from Ashes, with an **Open Ashes** button. On a cold start the order is always: splash finishes, then the board
  fades in, then the burn plays. Nothing overlaps.
- **Motion exception:** the burn animates a mask and gradient through the registered `--burn` property. This is the
  only non-compositor animation in the app. It is allowed because it runs once, at most a few cards, for 1.8 s.
  - Each burn plays once per note: seen ids are kept in this viewer's local storage.
  - Reduced motion skips the animation but keeps the toast.

## Copy

The voice is warm, plain and short, like a friend's handwriting on a sticky note. The copy follows UX-writing practice
(purposeful, concise, conversational, clear) and avoids generated-sounding patterns: no staged "not X, Y" reveals, no
lists of what the app doesn't do, no slogan stacks.

- **Titles** orient you, in sentence case: "New note", "Edit note", "Daily Wrap". Page headlines can be warm ("Look what
  you did.", "Make yourself at home."). The board headline is **"Your day, on sticky notes."**
- **Buttons** are a verb plus an object: "Stick note", "Save changes", "Save link", "Save as image", "Turn off ghost
  mode". Never "OK" or "Submit".
- **Errors** say what failed, then what to do. Example: "Can't save that link. Paste a public web address (https://…)
  with no password or key in it." Never blame, never a dead end.
- **Empty states** explain why it's empty and point to the next step. Example: "Nothing on the board yet. Press Stick
  and write down one thing you want to get done today."
- **Success toasts** are short, past tense and specific: "Note stuck.", "Changes saved.", "Hidden from screen
  capture." Never just "Updated."
- **Desktop verbs**: press, click, point at. Never "tap".
- Use correct plurals, curly apostrophes and the ellipsis character (…).

**Glossary** (use exactly these words):

| Term | Means |
|---|---|
| Stick | Create a note ("Stick note", the Stick button) |
| Crush / Crushed | Finish a note; the done tab |
| Ashes / Move to Ashes / Revive | Set a note aside; bring it back. Nothing is deleted. |
| Daily Burn / burned overnight | Midnight clear-out of unfinished plain notes into Ashes |
| Float on desktop / floating note | A note in its own always-on-top window |
| Ghost mode | Clicks pass through the note; hold Alt to use it |
| Pin to (app) / app-pinned | A note that shows only with that app |
| Snooze, Focus | Push a note behind other windows; timed focus on a note |
| Daily Wrap | The end-of-day journal page |
| Saved links / Links | The reading shelf (Links in the bottom bar) |
| Catch copied links | Setting that turns copied web links into notes |

## Checklist before shipping a visual change

1. All tokens come from `:root`; there are no stray hex values, radii or durations.
2. The squircle is on every new rounded box, and pills stay pills.
3. Motion uses the right spring, comes from its origin, has nothing running while idle, and handles reduced motion.
4. Text contrast is at least 4.5:1 and focus rings are visible.
5. The change works at the minimum window width (414px).
6. Run `npm test`, `npm run test:desktop`, `npm run test:edges`, `npm run test:windows`, `npm run test:snooze`, `npm run test:drag`, `npm run test:segments`, `npm run test:pin` and `npm run test:support`.
