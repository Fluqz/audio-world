import { Vector3 } from 'three';
import { Component } from './component';
import { ECS } from '../ecs';
// ActionMap is in input-system which is client-only

export class InputComponent implements Component {
    __componentBrand: true; // Marker field - Typescritp structural overlap compromise

  direction = new Vector3()

  isRunning: boolean = false

  // actions: ActionMap = {} 

  keys: Record<string, boolean> = {}
}
