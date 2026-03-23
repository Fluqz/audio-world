import { Box3, Mesh, Vector3, Scene } from "three";
import { ComponentData } from "../../../ecs/components/component";
import { GLTF } from "three/examples/jsm/loaders/GLTFLoader";
import { Primitive, PrimitiveFactory, PrimitiveOptions } from "../../../ecs/primitive-factory";
import { MaterialFactory, Materials } from "../../../shared/data/material-factory";
import { MeshComponent } from "./mesh-component";


export class PrimitiveMeshComponent<TPrimitive extends Primitive, TOptions extends PrimitiveOptions> extends MeshComponent {

    primitive: TPrimitive

    object: Mesh

    options: TOptions

    materialTag: Materials

    gltf: GLTF
    private scene: Scene

    constructor(data: { primitive: TPrimitive, options: TOptions, materialTag: Materials, scene: Scene }) {
        super()

        this.primitive = data.primitive
        this.materialTag = data.materialTag
        this.options = data.options
        this.scene = data.scene

        this.object = this.loadPrimitive(this.primitive, this.options, this.materialTag)

        if(this.object) this.scene.add(this.object)
    }

    loadPrimitive(primitive: TPrimitive, options: TOptions, materialTag: Materials) {

        const mesh = PrimitiveFactory.create(primitive, options)

        console.log('materialtag', materialTag)
        mesh.material = MaterialFactory.create(materialTag)

        return mesh
    }

    serialize(): ComponentData {

        return {
            
            primitive: this.primitive,
            options: this.options,
            materialTag: this.materialTag,
        }
    }
}
