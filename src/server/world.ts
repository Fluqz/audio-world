import { PlayerState, WorldState, EntityState, InputMessage } from '../shared/network';
import { ECS } from '../ecs/ecs';
import { TransformationComponent } from '../ecs/components/transformation-component';
import { VelocityComponent } from '../ecs/components/velocity-component';
import { RigidbodyComponent } from '../ecs/components/rigidbody-component';
import { InputComponent } from '../ecs/components/input-component';
import { MovementComponent } from '../ecs/components/movement-component';
import { TagComponent } from '../ecs/components/tag-component';
import { Vector3, Quaternion } from 'three';
import { ServerMovementSystem } from './systems/server-movement-system';
import { ServerPhysicsSystem } from './systems/physics-system';

export interface ServerPlayer {
  id: string;
  entityId: number; // Link to ECS entity
}

export class World {
  private players = new Map<string, ServerPlayer>();
  private ecs: ECS;
  private tick = 0;
  private static readonly TICK_RATE = 60; // 60 ticks per second

  constructor() {
    this.ecs = new ECS();
    
    // Register server-side systems (order matters: movement -> physics)
    this.ecs.registerSystem(new ServerMovementSystem());
    this.ecs.registerSystem(new ServerPhysicsSystem());
  }

  createPlayer(playerId: string): ServerPlayer {
    // Create ECS entity with necessary components
    const entityId = this.ecs.createEntityWithComponents([
      new TransformationComponent(),
      new VelocityComponent(),
      new RigidbodyComponent(),
      new InputComponent(),
      new MovementComponent(),
      new TagComponent({ tagName: 'player'}),
    ]);

    // Set initial position
    const transform = this.ecs.getComponent(entityId, TransformationComponent);
    if (transform) {
      transform.position = new Vector3(0, 1, 0);
      transform.quaternion = new Quaternion();
    }

    const player: ServerPlayer = {
      id: playerId,
      entityId,
    };

    this.players.set(playerId, player);
    return player;
  }

  removePlayer(playerId: string): void {
    const player = this.players.get(playerId);
    if (player) {
      this.ecs.destroyEntity(player.entityId);
      this.players.delete(playerId);
    }
  }

  handleInput(playerId: string, input: InputMessage): void {
    const player = this.players.get(playerId);
    if (!player) return;

    const inputComponent = this.ecs.getComponent(player.entityId, InputComponent);
    if (inputComponent) {
      inputComponent.keys = input.input;
      
      // Update direction based on input keys
      inputComponent.direction.set(0, 0, 0);
      if (input.input.forward) inputComponent.direction.z -= 1;
      if (input.input.backward) inputComponent.direction.z += 1;
      if (input.input.left) inputComponent.direction.x -= 1;
      if (input.input.right) inputComponent.direction.x += 1;
      
      if (inputComponent.direction.lengthSq() > 0) {
        inputComponent.direction.normalize();
      }

      inputComponent.isRunning = input.input.forward && input.input.left;
    }
  }

  update(deltaTime: number): void {
    this.tick++;
    this.ecs.update(deltaTime);
  }

  getPlayers(): ServerPlayer[] {
    return Array.from(this.players.values());
  }

  getPlayer(playerId: string): ServerPlayer | undefined {
    return this.players.get(playerId);
  }

  getPlayerState(playerId: string): PlayerState | undefined {
    const player = this.players.get(playerId);
    if (!player) return undefined;

    const transform = this.ecs.getComponent(player.entityId, TransformationComponent);
    if (!transform) return undefined;

    return {
      id: player.id,
      position: {
        x: transform.position.x,
        y: transform.position.y,
        z: transform.position.z,
      },
      rotation: {
        x: transform.quaternion.x,
        y: transform.quaternion.y,
        z: transform.quaternion.z,
      },
    };
  }

  serializeState(): WorldState {
    const players = this.getPlayers()
      .map((p) => this.getPlayerState(p.id))
      .filter((p): p is PlayerState => p !== undefined);

    return {
      players,
      entities: [], // TODO: Add static entities
      tick: this.tick,
    };
  }
}
