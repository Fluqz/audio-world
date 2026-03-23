import { Vector3, Camera, MathUtils } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { TransformationComponent } from "../../ecs/components/transformation-component";
import { ECS } from "../../ecs/ecs";
import { System } from "../../ecs/systems/system";
import { VelocityComponent } from "../../ecs/components/velocity-component";
import { InputComponent } from "../../ecs/components/input-component";
import { MovementComponent } from "../../ecs/components/movement-component";
import { ComponentClass } from "../../ecs/components/component";
import { Entity } from "../../ecs/entity";

export class CameraFollowSystem extends System {
  
  private player: Entity

  entities: Map<Entity, [TransformationComponent, VelocityComponent, InputComponent, MovementComponent]> = new Map()
  components: ComponentClass<any>[] = [TransformationComponent, VelocityComponent, InputComponent, MovementComponent]
  
  private maxDistance = 6
  private minDistance = 3

  private oldPosition = new Vector3()

  constructor(private controls: OrbitControls, private lerpSpeed = 0.1) {
    super()

    controls.enableDamping = true
    controls.dampingFactor = 0.1

    controls.maxZoom = 10
    controls.minZoom = .2
  }

  init(ecs: ECS): void {
    
    const result = ecs.getTaggedEntity("player", TransformationComponent, VelocityComponent, InputComponent, MovementComponent)

    if (!result) return

    const [entity, components] = result

    this.player = entity

    this.tryTrackEntity(ecs, entity)
  }

  update(ecs: ECS, dt: number): void {

    const result = this.entities.get(this.player)

    const transform = result[0]

    const offset = new Vector3().copy(this.controls.object.position).sub(transform.position)
    const moveOffset = new Vector3().copy(transform.position).sub(this.oldPosition)
    offset.add(moveOffset)

    const camDir = new Vector3()
    this.controls.object.getWorldDirection(camDir)

    // Smoothly follow player
    this.controls.target.lerp(transform.position, this.lerpSpeed)

    // Clamp camera distance
    const camPos = this.controls.object.position
    const target = transform.position

    this.controls.object.position.copy(transform.position).add(offset)

    this.controls.update()

    this.oldPosition.copy(transform.position)
  }
}
