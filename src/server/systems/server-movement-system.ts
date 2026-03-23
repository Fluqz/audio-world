import { System } from "../../ecs/systems/system";
import { ECS } from "../../ecs/ecs";
import { InputComponent } from "../../ecs/components/input-component";
import { VelocityComponent } from "../../ecs/components/velocity-component";
import { MovementComponent } from "../../ecs/components/movement-component";
import { TransformationComponent } from "../../ecs/components/transformation-component";
import { Component, ComponentClass } from "../../ecs/components/component";

/**
 * Server-side movement system - applies input to velocity
 * (Unlike client's ThirdPersonMovementSystem, this doesn't handle camera-relative movement)
 */
export class ServerMovementSystem extends System {
  entities: Map<
    number,
    [InputComponent, VelocityComponent, MovementComponent, TransformationComponent]
  > = new Map();

  components: ComponentClass<any>[] = [
    InputComponent,
    VelocityComponent,
    MovementComponent,
    TransformationComponent,
  ];

  init(ecs: ECS): void {
    const queried = ecs.queryEntities(
      InputComponent,
      VelocityComponent,
      MovementComponent,
      TransformationComponent
    );

    for (const [entity] of queried) {
      this.tryTrackEntity(ecs, entity);
    }
  }

  update(ecs: ECS, dt: number): void {
    for (const [entity, [input, velocity, movement]] of this.entities.entries()) {
      // Reset horizontal velocity each frame
      velocity.velocity.x = 0;
      velocity.velocity.z = 0;

      // Apply input to velocity (no camera-relative, just world space)
      if (input.direction.z !== 0 || input.direction.x !== 0) {
        const speed = input.isRunning ? movement.runSpeed : movement.speed;
        velocity.velocity.x = input.direction.x * speed;
        velocity.velocity.z = input.direction.z * speed;
      }

      // Apply gravity
      velocity.velocity.y -= 9.81 * dt;
    }
  }
}
