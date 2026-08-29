import * as THREE from 'three'
import { Globals } from '../../../globals'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export class RenderManager {

    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    editorCamera: THREE.OrthographicCamera
    renderer: THREE.WebGLRenderer
    orbit: OrbitControls
    editorOrbit: OrbitControls

    private activeCamera: THREE.Camera

    private backgroundColor = 0xffe800 // ffe5b9 0xf4eedb 0xffe800

    constructor() {
        
        this.scene = new THREE.Scene()

        this.renderer = new THREE.WebGLRenderer({ antialias: true })
        this.renderer.setSize(Globals.w, Globals.h)
        this.renderer.setClearColor(this.backgroundColor)
        this.renderer.shadowMap.enabled = true
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap

        this.camera = new THREE.PerspectiveCamera(45, Globals.w / Globals.h, .1, 1000)
        this.camera.position.set(0, 0, -15)
        this.camera.lookAt(0, 0, 0)

        this.editorCamera = this.createEditorCamera()
        this.activeCamera = this.camera

        this.orbit = new OrbitControls(this.camera, Globals.dom)
        this.orbit.enablePan = false
        this.orbit.screenSpacePanning = false
        this.orbit.target.set(0, 0, 0)
        this.orbit.update()
        this.orbit.saveState()

        this.editorOrbit = new OrbitControls(this.editorCamera, Globals.dom)
        this.editorOrbit.enableRotate = false
        this.editorOrbit.enableDamping = true
        this.editorOrbit.dampingFactor = .12
        this.editorOrbit.screenSpacePanning = true
        this.editorOrbit.enabled = false
        this.editorOrbit.target.set(0, 0, 0)
        this.editorOrbit.update()
    }

    render() {
        this.renderer.render(this.scene, this.activeCamera)
    }

    setCameraMode(mode: 'game' | 'editor-top-down'): void {
        const isEditor = mode === 'editor-top-down'
        this.activeCamera = isEditor ? this.editorCamera : this.camera
        this.orbit.enabled = !isEditor
        this.editorOrbit.enabled = isEditor
        this.editorOrbit.update()
    }

    getActiveCamera(): THREE.Camera {
        return this.activeCamera
    }

    resize(width: number, height: number, ratio: number) {

        this.camera.aspect = width / height
        this.camera.updateProjectionMatrix()

        const halfHeight = 25
        const halfWidth = halfHeight * (width / height)
        this.editorCamera.left = -halfWidth
        this.editorCamera.right = halfWidth
        this.editorCamera.top = halfHeight
        this.editorCamera.bottom = -halfHeight
        this.editorCamera.updateProjectionMatrix()
        
        this.renderer.setSize(width, height)
        this.renderer.setPixelRatio(ratio)
    }

    dispose(): void {
        this.orbit.dispose()
        this.editorOrbit.dispose()
        this.renderer.dispose()
    }

    private createEditorCamera(): THREE.OrthographicCamera {
        const halfHeight = 25
        const halfWidth = halfHeight * (Globals.w / Globals.h)
        const camera = new THREE.OrthographicCamera(-halfWidth, halfWidth, halfHeight, -halfHeight, .1, 2000)
        // A camera looking straight down cannot use world-up (parallel to its
        // viewing direction). This defines a stable north direction in edit mode.
        camera.up.set(0, 0, -1)
        camera.position.set(0, 100, 0)
        camera.lookAt(0, 0, 0)
        return camera
    }
}
