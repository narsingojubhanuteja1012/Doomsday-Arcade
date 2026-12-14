# Doomsday Arcade

**Four retro challenges. One castle to conquer.**

An unofficial *Avengers: Doomsday* fan arcade with four original pixel-art games. Blast Doom’s forces as Cyclops, hunt heroes in the prison maze as Doom, break them out as Thor, and race Spider-Man across the rooftops to an extraction portal.

![Doomsday Arcade homepage with Castle Doom artwork and four game cabinets](docs/screenshots/arcade.jpg)

[Games and screenshots](#games-and-screenshots) · [Controls](#controls) · [Run locally](#run-locally) · [Deploy](#deploy) · [Credits](#credits)

## Games and screenshots

| Cyclops: Optic Assault | Doom’s Capture Maze |
| --- | --- |
| ![Cyclops facing an incoming Doctor Doom dot in the space arena](docs/screenshots/optic-assault.jpg) | ![Doctor Doom, heroes, and power cores in the castle-prison maze](docs/screenshots/capture-maze.jpg) |
| **Endless dot fighter.** Dodge and blast Doctor Doom dots. You have three lives, and the swarm gets faster as you survive. | **Maze chase.** Capture Captain America, Wolverine, and Human Torch while evading security drones. Green brackets show when a target is in range. |

| Thor: Doom’s Dungeons | Spider-Man: Escape from Doom |
| --- | --- |
| ![Thor in a cutaway dungeon with staircases, caged heroes, and locked doors](docs/screenshots/castle-infiltration.jpg) | ![Spider-Man and Doctor Doom on a rooftop with a web anchor over the first gap](docs/screenshots/spider-man-escape.jpg) |
| **Dungeon rescue.** Explore 12 rooms across two floors, collect keys and power cores, and free four captives. Time your moves past wards, laser gates, and patrol drones before Doom reaches the vault. | **Rooftop runner.** Jump crates, duck signs, and swing over gaps. Storm Bridge has a safer lower route and a faster upper route. Reach the portal before the Doom meter fills. |

Choose **Read the Story** on the homepage to follow the arcade’s fan-fiction storyline about incursions and Doom’s plan for Battleworld. Each game’s **Story & fan theory** panel credits the published fan discussion or breakdown that inspired the mission.

## Controls

| Game | Direct route | Keyboard | Touch |
| --- | --- | --- | --- |
| Cyclops: Optic Assault | `/games/optic-assault` | WASD or arrows to move. Hold **Space** to fire. | D-pad and **Fire**. |
| Doom’s Capture Maze | `/games/capture-maze` | WASD or arrows to steer. **Space** to capture. | D-pad and **Capture**. Moving over a power core restores a charge, and each core recharges after three seconds. |
| Thor: Doom’s Dungeons | `/games/castle-infiltration` | **A/D** or **←/→** to walk, **E** to interact, **↑/↓** at stairs, and **M** for the map. | D-pad, **Interact**, and **Map**. |
| Spider-Man: Escape from Doom | `/games/spider-man-escape` | Tap **Space** to jump. Press again and hold in midair to web-swing, then release. Hold **↓** or **S** to duck. | **Jump / Web** on the right and **Duck** on the left. |

Press **Esc** or use the on-screen **Pause** button. On a phone, you can slide your thumb between arrows and press an action with your other thumb. Landscape mode puts the controls beside the playfield. Each game has an in-game **How to play** guide.

Cyclops saves a high score. The other games save their fastest successful run. Records and the mute preference stay in the current browser’s local storage.

## Run locally

**Requirements:** Node.js 20.19+ or 22.12+ and npm.

From the project folder:

```sh
npm ci
npm run dev
```

Open the **Local** URL printed by Vite. To try the production build locally, run:

```sh
npm run build
npm run preview
```

## Deploy

The arcade uses **Vite, TypeScript, HTML Canvas, and Web Audio**. It runs entirely in the browser and requires no database, backend, accounts, or API keys.

1. Run `npm run build` to generate `dist/` with the homepage, game pages, and assets.
2. Upload the **dist** folder to [Netlify Drop](https://app.netlify.com/drop), or serve it at the root of another static host.
3. Open the public URL and try a game’s direct route to check that the host serves each directory’s `index.html`.

Standard GitHub Pages project sites use a `/repository-name/` prefix. For that setup, configure Vite’s base path and update the app’s root-relative game links and logo references before publishing.

## Credits

Developed by **Narsingoju Bhanu Teja** · [LinkedIn](https://www.linkedin.com/in/narsingoju-bhanu-teja-0571a6453/) · [GitHub](https://github.com/narsingojubhanuteja1012)

The supplied character sheet inspired the pixel proportions, outlines, and palette. The sprites, environments, and retro sound effects were made for the arcade. This is an unofficial fan project inspired by *Avengers: Doomsday*.
