import * as THREE from 'three'
import { Entity } from '@shared/ecs/entity'
import { SceneManager } from './scene-manager'
import { RenderManager } from './render-manager'
import { RuntimeMode } from './runtime-mode'
import { TransformationComponent } from '@shared/ecs/components/transformation-component'

/**
 * Editor-only viewport interaction. It deliberately owns no authored data:
 * changes are applied to ECS components through the callbacks supplied by Game.
 */
export class EditorController {

    selectedEntity?: Entity
    selectedPrefabPath?: string

    onSelectionChanged?: (entity?: Entity) => void
    onPlacementModeChanged?: (prefabPath?: string) => void

    private readonly raycaster = new THREE.Raycaster()
    private readonly pointer = new THREE.Vector2()
    private readonly ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    private readonly grid = new THREE.GridHelper(100, 100, 0x715e31, 0x9f8244)
    private selectionHelper?: THREE.BoxHelper
    private mode: RuntimeMode = 'edit'

    constructor(
        private readonly renderManager: RenderManager,
        private readonly sceneManager: SceneManager,
    ) {
        this.grid.name = 'editor-grid'
        this.grid.position.y = .01
        this.renderManager.scene.add(this.grid)
        this.renderManager.renderer.domElement.addEventListener('pointerdown', this.onPointerDown)
    }

    setMode(mode: RuntimeMode): void {
        this.mode = mode
        this.grid.visible = mode === 'edit'
        if (mode === 'play') this.cancelPlacement()
    }

    setPrefabToPlace(path: string): void {
        this.selectedPrefabPath = this.selectedPrefabPath === path ? undefined : path
        this.onPlacementModeChanged?.(this.selectedPrefabPath)
    }

    cancelPlacement(): void {
        if (!this.selectedPrefabPath) return
        this.selectedPrefabPath = undefined
        this.onPlacementModeChanged?.()
    }

    update(): void {
        this.selectionHelper?.update()
    }

    dispose(): void {
        this.renderManager.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown)
        this.grid.removeFromParent()
        this.selectionHelper?.removeFromParent()
    }

    private onPointerDown = (event: PointerEvent): void => {
        if (this.mode !== 'edit' || event.button !== 0) return

        this.updatePointer(event)
        if (this.selectedPrefabPath) {
            void this.placePrefabAtPointer()
            return
        }

        this.selectEntityAtPointer()
    }

    private updatePointer(event: PointerEvent): void {
        const bounds = this.renderManager.renderer.domElement.getBoundingClientRect()
        this.pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
        this.pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1
        this.raycaster.setFromCamera(this.pointer, this.renderManager.getActiveCamera())
    }

    private selectEntityAtPointer(): void {
        const intersections = this.raycaster.intersectObjects(this.renderManager.scene.children, true)
        const object = intersections
            .map(hit => this.getEntityObject(hit.object))
            .find((candidate): candidate is THREE.Object3D => candidate !== undefined)

        this.setSelectedEntity(object?.userData['entityId'], object)
    }

    private async placePrefabAtPointer(): Promise<void> {
        const position = new THREE.Vector3()
        if (!this.raycaster.ray.intersectPlane(this.ground, position)) return

        const path = this.selectedPrefabPath
        if (!path) return

        const entity = await this.sceneManager.loadPrefabFromFile(path)
        const transform = this.sceneManager.scene.ecs.getComponent(entity, TransformationComponent)
        if (transform) {
            transform.position.copy(position)
            transform.markPositionChanged()
        }

        this.sceneManager.scene.resolveAllReferences()
        this.cancelPlacement()
        this.setSelectedEntity(entity, this.findEntityObject(entity))
    }

    private setSelectedEntity(entity?: Entity, object?: THREE.Object3D): void {
        this.selectedEntity = entity
        this.selectionHelper?.removeFromParent()
        this.selectionHelper = undefined

        if (object) {
            this.selectionHelper = new THREE.BoxHelper(object, 0xd9f65c)
            this.selectionHelper.name = 'editor-selection'
            this.renderManager.scene.add(this.selectionHelper)
        }

        this.onSelectionChanged?.(entity)
    }

    private getEntityObject(object: THREE.Object3D): THREE.Object3D | undefined {
        let current: THREE.Object3D | null = object
        while (current) {
            if (current.userData['entityId'] !== undefined) return current
            current = current.parent
        }
        return undefined
    }

    private findEntityObject(entity: Entity): THREE.Object3D | undefined {
        let result: THREE.Object3D | undefined
        this.renderManager.scene.traverse((object) => {
            if (object.userData['entityId'] === entity) result = object
        })
        return result
    }
}
