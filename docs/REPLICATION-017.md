# Replicate a fixed-step game

Use `ReplicationServer` in one authority and `ReplicationClient` in each player process. Import both from `@morvillestudios/maverick`. Send plain JSON packets over your existing authenticated transport. The game supplies the simulation, permissions and event meanings. The host supplies identity, connection lifetime, rate and message size limits, sockets, lobbies and storage.

## Define deterministic movement

Share the same rules and fixed step with the authority and the players. Use finite JSON values in state and events. Keep inputs, initial conditions and any random seed reproducible. Keep `advance` free of external side effects because local prediction can call it repeatedly. Emit gameplay events only through the callback supplied during authoritative steps.

```ts
import {
  ReplicationClient, ReplicationServer, type ReplicationRules
} from '@morvillestudios/maverick'

type Player = {x: number}
type Action = {kind: 'jump', x: number}
const rules: ReplicationRules<Player, Action> = {
  advance(player, input, dt, emit) {
    player.x += (input.axes[0] ?? 0) * 6 * dt
    if (input.pressed.includes('jump')) emit?.({kind: 'jump', x: player.x})
  },
  interpolate(a, b, weight) {
    return {x: a.x + (b.x - a.x) * weight}
  }
}

const authority = new ReplicationServer('round-1', 1/60, rules)
const id = 'player-42'
authority.join(id)
authority.spawn(id, {x: 0})
const client = new ReplicationClient('round-1', id, rules)
client.receive(authority.packet(id, true))

client.input({axes: [1], held: [], pressed: ['jump'], released: [], touches: []})
const predicted = client.sample().get(id)
authority.receive(id, client.packet())
authority.step(states => {
  const player = states.get(id)
  if (player) player.x = Math.min(player.x, 0.08)
})
const reply = client.receive(authority.packet(id))
const corrected = client.sample().get(id)
authority.receive(id, client.packet())
```

This example exchanges objects directly for clarity. The player predicts 0.1 metres. The authority clamps the result to 0.08 metres. The next sample contains the correction and `reply.events` contains one jump. Use the optional world step for shared collisions and autonomous actors. Apply irreversible game effects outside the step after it succeeds.

## Connect over a transport

1. Generate a session ID per match. Authenticate each peer and assign a unique ID. Call `join` once and `spawn` its controlled entity with the same ID. Spawn NPCs independently. Send `authority.packet(id, true)` to initialize a new player. Wait for an applied state before recording input.
2. Capture one `captureInputFrame(input)` per fixed game update. Submit it through `client.input(frame)`. Send `client.packet()` regularly, including when idle. It acknowledges accepted state and resends pending inputs. Server-side, validate game actions and use `authority.receive(authenticatedId, packet)`. Compare the sender against the authenticated connection. A packet field cannot establish identity.
3. Run one `authority.step()` per fixed tick regardless of message arrival. The server consumes at most one consecutive command per peer in stable ID order. It skips player advancement when the next command is absent. Send each client its own `authority.packet(id)`. These updates use that peer's acknowledged baseline and identify the recipient. Never broadcast a delta intended for a different peer.
4. Pass incoming state to `client.receive`. Handle `applied` events once, ignore `stale`, and request a full packet on `resync`. Packets with invalid identity or session throw. Ignore rejected data and apply the host's connection policy. Use `client.sample(weight)` with a weight from zero to one for remote interpolation. Local prediction replays only unacknowledged inputs. Use `client.sample(1, false)` to inspect authoritative state.
5. Remove entities with `despawn`. For temporary disconnections retain the server peer and the same client, then request a full packet and resume input acknowledgements. The client retains pending inputs and its event cursor. A replacement process without this memory cannot guarantee event deduplication across the restart. Use durable application event IDs if that guarantee matters.

## Bound memory and recover

The input and snapshot windows hold 128 entries each. Stop generating additional commands when 128 remain pending and keep transmitting existing packets until the authority catches up. A missing retained delta base requires a full state. Late joiners receive the current world and events emitted since joining.

Monitor `authority.backlog(id)` and retire unresponsive peers before a tick would exceed the shared 4,096-event backlog. Reserve room for the maximum events one tick can generate. An overflow throws without committing the step. Remove the blocking peer and retry the tick. Retire connections with `authority.leave(id)`, and separately `despawn(id)` when appropriate. Never reuse a retired peer ID within that session. Delayed datagrams may still identify its former owner.

## Verify

Run `npm test`. The independent-worker test uses three isolated JavaScript heaps and serialized packets over MessageChannels. Its deterministic schedule introduces one to nine ticks of delay, duplication after twelve ticks, loss and reordering. The second client joins at time 30. The first disconnects from time 50 through 73 and reconnects with a full packet.

The fixture dropped 115 packets, duplicated 174 and observed 164 out-of-order state arrivals. Both players converged to the same authoritative tick 200, each with 90 commands consumed and no pending inputs. The two players received 180 and 159 unique gameplay events respectively. The late joiner's events matched the suffix after joining. The test also checks despawning, prediction and a server-only position correction. It exercises simulated network impairments. Deployment-specific network quality and service capacity need separate measurement.
