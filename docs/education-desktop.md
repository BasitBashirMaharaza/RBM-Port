# Education computer

## Opening and physical monitor

The existing Three.js computer assembles, powers on, boots and settles into a
front-facing view in approximately eight seconds. The scene waits for the global
welcome screen to close and for Education to be properly framed. The original
monitor casing, keyboard and mouse remain visible after the opening. The live
HTML desktop is positioned from the projected screen corners; it shares a
transform plane with the computer so both stay aligned during reading zoom.
The renderer stops requesting frames at rest. Re-entry, Skip and Replay work;
reduced motion uses the static final pose. While the visible opening plays, native
page scrolling, wheel/touch scrolling and scroll keys are held. Completion, Skip,
Escape, load failure and disposal restore scrolling; reduced motion never locks it.

## Files and reading mode

Three documents and four capability folders use the existing education records
and skill groups. A single click or tap opens only the selected item. The view
zooms toward the monitor for reading; other desktop icons and the all-files
sidebar are hidden. Closing or minimizing returns to the full keyboard/mouse
view. Degree content, all capability notes and certificate images are retained.
The four capability folders initially show only their heading. Native details
controls reveal the note titles, and each title expands a short explanation.
GCET retains its document layout, with expandable descriptions on its five
academic foundations. Applied ML and Digital Marketing keep their certificate layouts.
When a file opens, the desktop menu, file title bar and taskbar become
slimmer; the duplicate breadcrumb/Quick Look row is removed, and the selected window uses nearly the full screen width.
In-monitor controls include minimize/restore, enlarge, close and bounded window
dragging. The file names describe an in-page UI, not access to visitor files.

The file title bar’s square opens the selected file in a native modal at 80vw by
80dvh, with safe phone margins. The surrounding portfolio is blurred and inert.
Pointer opening and return use transforms from/to the actual file rectangle;
closing or clicking outside returns to that file inside the computer. The source
file remains mounted and painted throughout; closing crossfades into it in 300ms,
without replaying the boot or file entrance. The enlarged view uses a restrained
full-workspace document layout with record metadata, responsive topic grids and
a larger certificate presentation. Document ink and surfaces follow the current
light/dark theme, without a nested white paper card. Escape and
reduced motion skip the spatial transition. Certificate originals are displayed
within that modal; the original certificate viewers remain available in the
in-monitor previews. Focus and scrolling are restored on close.

The taskbar has independent Wi-Fi and Bluetooth toggles with state feedback.
These are interactions within the simulated desktop, not device network controls.
The former taskbar focus button is removed.

## Wallpaper, LED and screensaver

The monitor uses Basit’s supplied `wall.jpg` photograph of a green hillside and
blue sky in both themes, retaining the subtle drifting mist and illumination.
Only three decorative layers animate via transform/opacity; the WebGL renderer
does not run continuously for the wallpaper. Its boot texture uses the same artwork. Motion pauses offscreen, during boot, file reading, overhead keyboard and screensaver modes, and under
reduced motion. The projected power control matches the physical monitor button.
Both the model LED material and its aligned light are green for active content
and red for standby/screensaver mode. The bouncing screensaver reads exactly BB,
without a dot or subtitle.

## Overhead physical keyboard

Clicking an actual 3D key moves the existing camera above that same keyboard in
720ms. The original CRT housing, keycaps, legends, mouse and wire remain in the
scene. There is no duplicate HTML keyboard, preview panel, modal or scroll lock.
The HTML desktop hides during the overhead view because its flat projection is
only valid for the front camera. Back to computer reverses the same path and
restores the live screen at its original projection; Escape returns immediately.
Keyboard input and reduced motion use an immediate camera pose. The camera path
can reverse from its current position. Only the transition and key presses request
animation frames; the renderer rests after settling. Resize refits the overhead
view to the current aspect ratio. Leaving Education disposes and resets the scene.

The same 62 physical QWERTY keys remain raycast-clickable and respond to typing.
Their top-only legends use one texture atlas and one instanced draw call, with
aspect-correct lettering. The physical keyboard has a beveled graphite/sage
frame, ivory caps, sage modifiers and a warm escape key. The mouse has two shallow, shell-matched physical buttons, divided by a visible center seam.
Each paddle has its own raycast target, press movement and mouse-click recording.
Both left-clicking and tapping either paddle activate the button under the pointer. No global typing handler is
installed; keyboard input applies only while the canvas is focused.

## User-provided sound assets

| Controls | Public asset | Original supplied file |
| --- | --- | --- |
| Letters, numbers and printable symbols | `/audio/keyboard-key.mp3` | `ncprime-keyboard-typing-one-short-1-292590.mp3` |
| All other keys, including Caps Lock, Tab, Backspace and modifiers | `/audio/keyboard-wide-key.mp3` | `lightningbulb-spacebar-click-keyboard-199448.mp3` |
| Both mouse buttons | `/audio/mouse-click.mp3` | `virtual_vibes-single-mouse-click-sound-hd-379373.mp3` |

The copied assets are byte-for-byte identical to the supplied recordings.
Playback trims silent padding, preserves pitch, caches decoding and limits
simultaneous voices with short fades. The global sound preference is honored;
only user input starts playback. Generic UI click sounds are disabled on the
physical canvas and playground keys so they do not layer over the recordings.

## Validation

The physical overhead camera passed at 1440 light, 390 dark and 320 light widths
in Chrome emulation. Checks covered a single persistent WebGL scene, no duplicate
keyboard interface, normal and wide-key recordings, and Back/Escape return.
A normal-motion pointer check verified camera travel, physical Q key selection,
both physical mouse buttons and the hidden HTML screen until the return settles.
The file expansion, certificates and selected-only content also passed at desktop
and phone widths. These checks are distinct from physical-device testing.
The production build passes with its existing bundle-size advisory.

Observers, event listeners, timers, Web Audio sources, GPU resources and
animations are released on disposal. No additional dependencies were installed.
