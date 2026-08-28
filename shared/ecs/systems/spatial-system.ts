import { ComponentClass } from "../components/component";
import { TransformationComponent } from "../components/transformation-component";
import { ECS } from "../ecs";
import { Entity } from "../entity";
import { Octree } from "../octree";
import { System } from "./system";

export class SpatialSystem extends System {
    private octree: Octree;
    private processedPositionVersions = new Map<Entity, number>();

    entities: Map<number, [TransformationComponent]> = new Map()

    components: ComponentClass<any>[] = [TransformationComponent]

    override onEntityRemoved = (entity: Entity): void => {
        this.octree.remove(entity)
        this.processedPositionVersions.delete(entity)
    }

    override init(ecs: ECS): void {
        super.init(ecs)
    }

    constructor(octree: Octree) {
        super();
        this.octree = octree;
    }

    update(ecs: ECS, dt: number): void {

        for (const [entity, [transform]] of this.entities.entries()) {

            if (this.processedPositionVersions.get(entity) === transform.positionVersion) continue

            this.octree.insert(entity, transform.position) // internally handles updates
            this.processedPositionVersions.set(entity, transform.positionVersion)
        }

    }
}
