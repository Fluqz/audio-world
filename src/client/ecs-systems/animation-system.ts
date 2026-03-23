import { TransformationComponent } from "../../ecs/components/transformation-component"
import { AnimationComponent } from "../../ecs/components/animation-component"
import { System } from "../../ecs/systems/system";
import { ECS } from "../../ecs/ecs";
import { Component, ComponentClass } from "../../ecs/components/component";

export class AnimationSystem extends System {

    entities: Map<number, Component[]> = new Map()
    components: ComponentClass<any>[] = [AnimationComponent, TransformationComponent]

    init(ecs: ECS): void {


    }

    update(ecs: ECS, delta: number): void {

        for(const [e, [a, transform]] of ecs.queryEntities(AnimationComponent, TransformationComponent)) {

            if(a && a.animation) a.animation(e, transform)
        }
    }
}
