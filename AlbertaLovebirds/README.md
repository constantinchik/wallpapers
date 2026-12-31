# Alberta Lovebirds

An animated parallax wallpaper in 18 moods, made from a combination of photos we took in Alberta. It is drawn in code, in nine layers (`wallpaper/landscape.js`).

| ![Space](docs/previews/space.gif) | ![Aurora](docs/previews/aurora.gif) | ![Magenta Flow](docs/previews/magenta-flow.gif) |
|---|---|---|

## Show it on Windows

1. Install [Lively Wallpaper](https://github.com/rocksdanister/lively), installer version: `winget install rocksdanister.LivelyWallpaper`. Start it.
2. Run `install-wallpaper.ps1`. It shows the wallpaper on every monitor.

The mood comes from outside. Set it in Lively ("Customize", "palette") or from a program with `Lively.exe setprop`. The value is a mood's `colors` from `wallpaper/palettes.json`, then ` / ` and its `sky`, then ` / scene:` and its `scene`, where it has them.

## Show it on a Mac

As a screen saver. Needs Xcode or its command line tools.

1. `macos/install.sh` builds and installs it for the current user. Run it again after changing the page.
2. Choose "Alberta Lovebirds" in System Settings, under the screen saver settings.

It shows the mood named in `~/Library/Application Support/AlbertaLovebirds/mood`, and follows changes while it runs. Without that file it shows Aurora. A program that keeps the file in step with Home Assistant, and also shows this wallpaper on the desktop, is in my `mood-sync` repo.

## Gallery

[Each mood with a description](docs/previews/README.md)

The links open a still picture, 2560x1440 or 1440x2560, to use as an ordinary wallpaper. The moods with colors only run about 8 times faster here than on the desktop, Space 5 times, Aurora 1.6 times. Space shows the sky of one night, 30 December 2026.

| | | |
|---|---|---|
| ![Space](docs/previews/space.gif)<br>**Space**: [wide](docs/previews/space-wide.jpg), [tall](docs/previews/space-tall.jpg) | ![Meteor](docs/previews/meteor.gif)<br>**Meteor**: [wide](docs/previews/meteor-wide.jpg), [tall](docs/previews/meteor-tall.jpg) | ![Aurora](docs/previews/aurora.gif)<br>**Aurora**: [wide](docs/previews/aurora-wide.jpg), [tall](docs/previews/aurora-tall.jpg) |
| ![Magenta Flow](docs/previews/magenta-flow.gif)<br>**Magenta Flow**: [wide](docs/previews/magenta-flow-wide.jpg), [tall](docs/previews/magenta-flow-tall.jpg) | ![Pacifica](docs/previews/pacifica.gif)<br>**Pacifica**: [wide](docs/previews/pacifica-wide.jpg), [tall](docs/previews/pacifica-tall.jpg) | ![Fire](docs/previews/fire.gif)<br>**Fire**: [wide](docs/previews/fire-wide.jpg), [tall](docs/previews/fire-tall.jpg) |
| ![Forest](docs/previews/forest.gif)<br>**Forest**: [wide](docs/previews/forest-wide.jpg), [tall](docs/previews/forest-tall.jpg) | ![Focus](docs/previews/focus.gif)<br>**Focus**: [wide](docs/previews/focus-wide.jpg), [tall](docs/previews/focus-tall.jpg) | ![Breath](docs/previews/breath.gif)<br>**Breath**: [wide](docs/previews/breath-wide.jpg), [tall](docs/previews/breath-tall.jpg) |
| ![Bounce](docs/previews/bounce.gif)<br>**Bounce**: [wide](docs/previews/bounce-wide.jpg), [tall](docs/previews/bounce-tall.jpg) | ![Android](docs/previews/android.gif)<br>**Android**: [wide](docs/previews/android-wide.jpg), [tall](docs/previews/android-tall.jpg) | ![Music](docs/previews/music.gif)<br>**Music**: [wide](docs/previews/music-wide.jpg), [tall](docs/previews/music-tall.jpg) |
| ![Ukrainian Flag](docs/previews/ukrainian-flag.gif)<br>**Ukrainian Flag**: [wide](docs/previews/ukrainian-flag-wide.jpg), [tall](docs/previews/ukrainian-flag-tall.jpg) | ![Fireworks](docs/previews/fireworks.gif)<br>**Fireworks**: [wide](docs/previews/fireworks-wide.jpg), [tall](docs/previews/fireworks-tall.jpg) | ![Christmas](docs/previews/christmas.gif)<br>**Christmas**: [wide](docs/previews/christmas-wide.jpg), [tall](docs/previews/christmas-tall.jpg) |
| ![Halloween](docs/previews/halloween.gif)<br>**Halloween**: [wide](docs/previews/halloween-wide.jpg), [tall](docs/previews/halloween-tall.jpg) | ![Colorloop](docs/previews/colorloop.gif)<br>**Colorloop**: [wide](docs/previews/colorloop-wide.jpg), [tall](docs/previews/colorloop-tall.jpg) | ![Party](docs/previews/party.gif)<br>**Party**: [wide](docs/previews/party-wide.jpg), [tall](docs/previews/party-tall.jpg) |

`make-previews.ps1 Space` draws these files again after a change; without a name it draws all of them.

## The real night sky

In the **Space** mood the wallpaper is a window to the actual sky: what is above Peyto Lake, the place in the picture, at this minute.

- **The Milky Way**, from NASA's map of the whole sky, made from Gaia's measurements.
- **9,000 real stars** from the Yale Bright Star Catalogue, each with its own brightness and color. That is about every star a person can see without a telescope, so the constellations are all there to find. They twinkle.
- **Five planets**, Mercury to Saturn, calculated for the current date.
- **It moves like the sky does.** Stars rise and set during the night and change with the seasons. The view turns slowly to keep the best part of the Milky Way in the picture. By day you see the stars behind the daylight.
- **The lake mirrors it**, softened by the ripples.

It costs about 26 W on an RTX 3060 Ti with two monitors, no more than the other scenes, and works offline.

**To see the sky of another place,** enter its latitude and longitude in Lively ("Customize", for each monitor).

Not real: the view faces where the Milky Way stands best, not where the lake lies, the Moon is not drawn, the satellite that passes every 40 seconds is made up, and the Milky Way is much brighter than the eye sees it.

`build-sky.ps1` makes the data, `wallpaper/sky.js`. Credits: NASA/Goddard Space Flight Center Scientific Visualization Studio, Gaia DR2: ESA/Gaia/DPAC; Bright Star Catalogue, 5th edition (Hoffleit and Warren).

## How it is made

- **Colors:** six per mood, dark to light, and the accent color, in `wallpaper/palettes.json`. A seventh number turns the colors slowly around the color wheel, once in that many seconds; a negative one only swings them to both sides (Party). An optional `sky` gives the sky six colors of its own (Ukrainian Flag). The accent is for programs that color Windows along with the wallpaper.
- **Scenes:** `scene` in the same file changes what moves, over the same landscape: `aurora`, `meteor` and `space` replace the sunset with a night sky, `christmas` is a green night with snow, a decorated tree whose red and white lights blink, Santa flying past the moon, and Santa hats for the couple, `halloween` has a blood moon, a haunted mansion on the shore, bats that hunt and now and then swarm out of it, fog, glowing pumpkins and eyes in the forest, and lightning every 5 to 50 seconds, usually about 17, that shows who stands behind the two tombstones (the only scene without the couple), `meteor` is a shower with a meteor about every 2 seconds and a fireball every 24 that breaks up, lights the hills and leaves smoke, all mirrored in the lake, `fireworks` are five kinds of shells made of thousands of sparks, one about every 2 seconds and a finale every 48, that light the hills and are mirrored in the lake, `confetti` falls in front (Party), `colorloop` moves a rainbow across everything every 30 seconds. Each is compiled separately, so a mood only costs what it shows. They are drawn in `wallpaper/index.html`.
- **Space** shows the real sky, see [The real night sky](#the-real-night-sky).
- **GPU:** measured on the RTX 3060 Ti with both monitors at 30 fps: 25 to 30 W depending on the scene, up to 5 W more than paused. Fireworks is mostly at 27 W but jumps to about 43 W for a few seconds at a time, about a tenth of the show, when the card leaves its low-power state. From about 40 fps on one monitor the card leaves its low-power state and uses about 18 W more, so 30 is the default. Lively pauses it on a monitor that is covered.
- **Memory:** Lively and its two web views use about 800 MB.
- Speed and frame rate are settings of the wallpaper in Lively ("Customize"), per monitor.
- `wallpaper/landscape-preview.html` is a workbench for the landscape: open it in a browser to see both screens, any mood's colors and single layers. `landscape(...,'one')` draws one person instead of two.
- Lively keeps its own copy of `wallpaper/`. After changing the page, run `install-wallpaper.ps1` again.

## Files

| File | Purpose |
|---|---|
| `wallpaper/` | The page Lively shows, the landscape, the sky data and `palettes.json`, the colors of each mood |
| `install-wallpaper.ps1` | Shows it in Lively |
| `macos/` | The Mac screen saver and its installer |
| `make-previews.ps1` | Draws the still pictures and GIFs in `docs/previews/` (needs Edge and ffmpeg) |
| `build-sky.ps1` | Rebuilds the star data for Space (needs ffmpeg) |
| `docs/previews/` | The pictures, and a page that describes each mood |
| `docs/wallpaper-todo.md` | What is still open |

## License

Art: [CC BY-NC-SA 4.0](../LICENSE.md): use, share and change it with credit, not commercially, and under the same license. Scripts: MIT. The sky data is by NASA, ESA/Gaia/DPAC and the Bright Star Catalogue.
