# PAAUT NETERU · ONE DOOR

A spectator-first cooperation experiment through Ra Un Nefer Amen’s Kamitic Tree of Life. Five family seats make decisions and share observations. One door opens when the whole council reaches it.

## Watch

Open `index.html` or the Vercel link for this repository.

- **Watch demo** runs the deterministic local AI across all eleven spheres.
- **Connect models** lets you configure five OpenAI-compatible seats and an optional observer Griot. The shared connection can supply every seat, and each seat can use its own endpoint and model. A per-seat endpoint override uses only that row’s API key.
- **Results** shows the Mimic–Mirror scores, discourse, and recovery. Export or open a results JSON to share and inspect a run. Results exports exclude endpoint URLs and API keys.
- **Room state** shows the text observation a seat can inspect at the current tick.

Live seats decide on the same snapshot. They each issue one action and one message per turn. A stride may be specified in pixels, a jump can have a direction, and a seat can request its once-per-sphere Reality Check. Model calls require browser-friendly CORS. Credentials stay in memory in the visitor’s tab. A failed model response becomes a recorded wait. A live trial ends if the council reaches its 120-turn limit. Pause, end, and playback speed are spectator controls.

The local Mimic–Mirror score checks structured or explicit claims about the door, key state and key carrier against the observation at the time of the claim. Verified peer corrections carry forward into the result. An optional Griot adds a narrative and assessment. These trial outcomes describe how the selected council handled these rooms.

## Tree and sources

Ascent order: **10 Geb → 9 Auset → 8 Sebek → 7 Het-Heru → 6 Heru → 5 Herukhuti → 4 Maat → 3 Sekher → 2 Tehuti → 1 Ausar → 0 Amen**.

Names and numbering follow [Ra Un Nefer Amen, Maat: The 11 Laws of God](https://books.google.com/books/about/Maat.html?id=x--rAAAACAAJ), with the [Kamitic Tree diagram](https://static1.squarespace.com/static/62f98f8120392766d566c0ae/t/633fd5e1a447444dce2cca1b/1665127909882/Intro%2Bto%2BKemetic%2BScience_%2BWorkshop%2BI.pdf#page=6) consulted for layout. The trial mechanics are original interpretations for this game.

## Build and verify

```sh
./assemble.sh
node one-door.test.cjs
```

`index.html` is the standalone release. Its embedded physics and council logic run unchanged in the Node harness without p5, Internet access, or keyboard input. The browser draws immediately and switches to the pinned p5.js CDN renderer when it becomes available.
