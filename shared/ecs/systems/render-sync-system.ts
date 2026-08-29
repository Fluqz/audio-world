import { Component, ComponentClass } from "../../ecs/components/component";
import { TransformationComponent } from "../components/transformation-component";
import { ECS } from "../../ecs/ecs";
import { System } from "../../ecs/systems/system";
import { MeshComponent } from "../components/mesh-component";
import { AssetMeshComponent } from "../components/asset-mesh-component";
import { PrimitiveMeshComponent } from "../components/primitive-mesh-component";
import { Scene } from "three";

export class RenderSyncSystem extends System {

    entities: Map<number, [TransformationComponent, MeshComponent]> = new Map()

    components: ComponentClass<any>[] = [TransformationComponent]


    constructor(private readonly scene: Scene) {
        super()
    }

    override init(ecs: ECS): void {
        const updateEntity = (entity: number) => this.updateTrackedEntity(ecs, entity)

        ecs.events.on('component-added', ({ entity }) => updateEntity(entity))
        ecs.events.on('component-removed', ({ entity }) => updateEntity(entity))
        ecs.events.on('entity-removed', ({ entity }) => this.entities.delete(entity))

        for (const entity of ecs.getAllEntities()) updateEntity(entity)
    }

    update(ecs: ECS, dt:number): void {
        for (const [, [transform, mesh]] of this.entities) {
            this.setTransform(mesh, transform)
        }
    }

    /**
     * Renderables are a union of two component classes, which the base System
     * matcher cannot express. Maintain the same event-driven cache here.
     */
    private updateTrackedEntity(ecs: ECS, entity: number): void {
        const transform = ecs.getComponent(entity, TransformationComponent)
        const mesh = ecs.getComponent(entity, AssetMeshComponent)
            ?? ecs.getComponent(entity, PrimitiveMeshComponent)

        if (transform && mesh) {
            // Editor selection resolves a raycast hit back to its ECS entity.
            mesh.object.userData['entityId'] = entity
            this.entities.set(entity, [transform, mesh])
        }
        else this.entities.delete(entity)
    }

    setTransform(mesh: MeshComponent, transform: TransformationComponent) {

        // Components loaded from JSON do not receive a Three scene in their
        // constructor. Make render synchronization responsible for attaching
        // them, including meshes added after the initial scene load.
        if (mesh.object.parent !== this.scene) this.scene.add(mesh.object)

        mesh.object.position.copy(transform.position)
        mesh.object.scale.copy(transform.scale)

        // How to update either euler or quaternion?
        if(!transform.useQuaternion) mesh.object.rotation.copy(transform.rotation)
        else mesh.object.quaternion.copy(transform.quaternion)

        mesh.object.updateMatrix()
    }
}
