import { System } from "../../ecs/systems/system";
import { ECS } from "../../ecs/ecs";
import { VelocityComponent } from "../../ecs/components/velocity-component";
import { TransformationComponent } from "../../ecs/components/transformation-component";
import { RigidbodyComponent } from "../../ecs/components/rigidbody-component";
import { Component, ComponentClass } from "../../ecs/components/component";

/**
 * Server-side physics system - applies velocity to position
 * Mirrors the client PhysicsSystem
 */
export class ServerPhysicsSystem extends System {
  entities: Map<
    number,
    [TransformationComponent, VelocityComponent, RigidbodyComponent]
  > = new Map();

  components: ComponentClass<any>[] = [
    TransformationComponent,
    VelocityComponent,
    RigidbodyComponent,
  ];

  init(ecs: ECS): void {
    const queried = ecs.queryEntities(
      TransformationComponent,
      VelocityComponent,
      RigidbodyComponent
    );

    for (const [entity] of queried) {
      this.tryTrackEntity(ecs, entity);
    }
  }

  update(ecs: ECS, dt: number): void {
    for (const [entity, [transform, vel, rigid]] of this.entities.entries()) {
      if (rigid.isKinematic) continue;

      // Move position by velocity * dt
      transform.position.addScaledVector(vel.velocity, dt);

      // Keep player above ground (simple ground collision)
      if (transform.position.y < 0) {
        transform.position.y = 0;
        vel.velocity.y = 0;
      }
    }
  }
}
