# Slotpocalypse

A dependency-free browser game foundation: a three-reel survival slot machine with local persistence and a plugin API for future rules, telemetry, identity, and backend services.

## Run

```bash
npm test
npm start
```

Open `http://localhost:3000`. Use `PORT=3100 npm start` when another local service owns port 3000.

## Plugin contract

Browser plugins can subscribe to game events:

```js
const unregister = window.Slotpocalypse.register({
	spin(event) {
		console.log(event.result, event.payout, event.credits);
	},
	reset(state) {
		console.log('reset', state);
	},
});
```

The browser also emits `slotpocalypse:spin` and `slotpocalypse:reset` `CustomEvent`s. The game state is intentionally local-first; a future adapter can mirror events to an API without changing the game loop.

## Status

- Playable browser baseline: complete
- Static server: complete
- Local persistence: complete
- Plugin hooks: complete
- Backend, accounts, payments, and production security: intentionally not connected
