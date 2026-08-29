import { TransformationComponent } from "../components/transformation-component"
import { AnimationComponent } from "../components/animation-component"
import { System } from "../../ecs/systems/system";
import { ECS } from "../../ecs/ecs";
import { Component, ComponentClass } from "../../ecs/components/component";

export class AnimationSystem extends System {

    entities: Map<number, [AnimationComponent, TransformationComponent]> = new Map()
    components: ComponentClass<any>[] = [AnimationComponent, TransformationComponent]

    override init(ecs: ECS): void {
        super.init(ecs)
    }

    update(ecs: ECS, delta: number): void {

        for (const [entity, [animation, transform]] of this.entities) {
            if (animation.animation) animation.animation(entity, transform)
        }
    }
}
