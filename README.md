# RAAH · Delhi Grand Tour

[Play the game](https://raah-delhi-grand-tour.prem-pandit-7550.chatgpt.site/) · [Android APK](https://raah-delhi-grand-tour.prem-pandit-7550.chatgpt.site/RAAH-Android.apk) · [हिंदी में गाइड](docs/PLAY-HINDI.txt) · [Contribute](CONTRIBUTING.md)

RAAH is a Three.js motorcycle touring game with 56 bikes, 12 destinations, solo GPS rides and classic multiplayer rooms for up to four riders. Version 1.5 includes the Delhi–Leh roadbook with nine map close-ups. Choose **GPS rides → 04 · Delhi → Leh** to start at Inner Circle and ride via Manali and the Atal Tunnel to Old Fort Road.

![RAAH garage with the Leh route selected](docs/garage.jpg)

## Run a local game

Use Node.js 22.13 or later, npm and a WebGL 2 browser. The repository includes the bike component models, textures and route pack.

```sh
git clone https://github.com/lavkumar31-cpu/raah-delhi-grand-tour.git
cd raah-delhi-grand-tour
npm ci
npm start
```

Open [127.0.0.1:8833](http://127.0.0.1:8833/). The server also accepts players on your local network. Set `RAAH_PORT` to use a different port. Press Ctrl+C to stop, then restart after edits.

For solo play without a server, run `npm run build` and open `outputs/RideIndia/Ride-India.html`. The GPS dataset is bundled. Python and Valhalla are only needed to regenerate road data.

## Where to edit

| Feature | Files |
| --- | --- |
| Controls, camera, simulation and HUD | [work/roam](work/roam) · engine.js, play.js, cockpit.js and ui.js |
| Bikes, body panels and component library | [fleet](work/roam/tour/fleet) and [moto](work/roam/tour/moto) |
| Career, missions and road events | [adventure](work/roam/tour/adventure) |
| Fuel, stops, traffic and upgrades | [journey](work/roam/tour/journey) |
| GPS geometry, markers and map | [geo](work/roam/tour/geo) · path.js, surface.js, display.js and atlas.js |
| Delhi–Leh import and waypoints | [leh04.py](work/roam/tour/geo/leh04.py) and [route build notes](work/roam/tour/geo/README.md) |
| Weather, snow and frame pacing | [real](work/roam/tour/real), [winter](work/roam/tour/winter), [speed](work/roam/tour/speed) |
| Online room API and database | [worker.mjs](work/raah-online/worker.mjs) and [schema](work/raah-online/drizzle/0000_rides.sql) |
| Android and iPhone shells | [work/raah-app](work/raah-app) |

[make.cjs](work/roam/tour/make.cjs) assembles the original modules and the extensions under `tour/`. Several integrations use exact string replacements. If the build reports an unmatched fragment, update its corresponding integration alongside the original code. Edit the modules and rerun the build. Generated files are ignored by Git.

![Gata Loops in the game's roadbook](docs/gata-loops.jpg)

## Build and test

| Command | Result |
| --- | --- |
| `npm test` | Builds the game, checks route coordinates and turn direction, exercises room logic in memory, and verifies the web assets |
| `npm run test:ride` | Checks the Leh roadbook, fuel lookup, ride state and save compatibility in Chrome |
| `npm run test:crew` | Runs the multiplayer browser test against a local room database |
| `npm run test:roads` | Tests streamed road geometry and tyre contact along the full Leh route |
| `npm run build:web` | Builds the browser app and online worker into `work/raah-online/dist/` |
| `npm run build:mobile` | Assembles the game assets used by both mobile shells |
| `npm run build:android` | Builds a locally signed development APK on Windows with the Android toolchain |

Browser tests use installed Chrome. Set `CHROME_PATH` to a different Chromium executable if needed. The Node tests use the built-in SQLite module.

For Android, set `ANDROID_HOME` and `JAVA_HOME`. See [build-android.cjs](work/raah-app/build-android.cjs) for the SDK paths and build-tools versions. The first build creates your own local signing key under `.private/`. Use a separate test device or application ID for development builds so you can keep your installed release. For iPhone, run `npm run build:mobile`, then follow [the Xcode instructions](work/raah-app/ios/README.txt).

## Send a change

Fork the project, commit your changes on a branch and submit a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md). The live game is deployed separately. This repository excludes hosting credentials, signing keys, live room data and release binaries.

## Credits

See [third-party notices](THIRD_PARTY_NOTICES.txt) and the [route data notice](work/roam/tour/geo/NOTICE.txt). Road data © OpenStreetMap contributors, ODbL 1.0. Elevation is derived from Copernicus DEM. Routes and scenery are simulations for gameplay. Do not use the game for real-world navigation.
