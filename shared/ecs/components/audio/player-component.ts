import * as Tone from 'tone'

import { ECS } from '../../ecs';
import { AudioSourceComponent } from './audio-source-component';

export class PlayerComponent extends AudioSourceComponent {

    player: Tone.Player

    path:string
    loop:boolean

    volume: Tone.Unit.Decibels

    constructor(data: {path: string, loop: boolean}) {
        super()

        this.path = data.path
        this.loop = data.loop
    }

    serialize() {
        return {
            path: this.path,
            loop: this.loop,
        };
    }

    resolveReferences(ecs: ECS) {

        this.player = new Tone.Player(this.path)
        this.player.loop = this.loop
        this.player.autostart = true

        // Create a 3D panner
        this.panner = new Tone.Panner3D({
            panningModel: "HRTF",   // more realistic
            distanceModel: 'linear',
            refDistance: 1, // full volume within 1 world unit
            maxDistance: 50, // silent at 20 units
            rolloffFactor: 1, //.8,
        })

        this.player.connect(this.panner)
        // this.panner.connect(this.volumeNode)

        this.outputNode = this.panner
    }

    dispose() {
        this.player?.stop();
        this.player?.dispose();

        this.volumeNode?.dispose()
    }
}
