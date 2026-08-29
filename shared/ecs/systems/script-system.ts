import { ECS } from "../ecs";
import { Entity } from "../entity";
import { System } from "./system";
import { ScriptComponent } from "../components/script-component";
import { Component, ComponentClass } from "../components/component";

export class ScriptSystem extends System {

    private initialized: Set<Entity> = new Set()

    entities: Map<number, [ScriptComponent]> = new Map()

    components: ComponentClass<any>[] = [ScriptComponent]

    override init(ecs: ECS): void {
        super.init(ecs)
    }

    update(ecs: ECS, dt: number): void {

        for (const [entity, [scriptComp]] of this.entities) {

            if (!this.initialized.has(entity)) {

                for (const script of scriptComp.scripts) {

                    script.start?.(entity, ecs)
                }

                this.initialized.add(entity)
            }

            for (const script of scriptComp.scripts) {

                script.update?.(entity, ecs, dt)
            }
        }
    }
}
