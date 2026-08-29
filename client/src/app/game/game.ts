import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild
} from '@angular/core';
import { EditorEntityData, Game } from './core/game';
import { RuntimeMode } from './core/runtime-mode';


@Component({
  selector: 'app-game',
  standalone: true,
  templateUrl: './game.html',
  styleUrl: './game.scss'
})
export class GameComponent implements AfterViewInit, OnDestroy {

  @ViewChild('canvasContainer', { static: true })
  private canvasContainer!: ElementRef<HTMLElement>;

  private game?: Game;
  private readonly zone: NgZone;
  protected mode: RuntimeMode = 'edit';
  protected selectedPrefabPath?: string;
  protected selectedEntity?: EditorEntityData;
  protected readonly prefabs = [
    { name: 'Stone', path: '/prefabs/stone.json' },
    { name: 'Tree', path: '/prefabs/tree.json' },
    { name: 'Dead tree', path: '/prefabs/dead-tree.json' },
    { name: 'Crystal', path: '/prefabs/crystal.json' },
  ];

  constructor(zone: NgZone) {
    this.zone = zone;
  }

  ngAfterViewInit(): void {

    console.log('STARTING GAME', this.canvasContainer)
    this.game = new Game(this.canvasContainer.nativeElement);
    this.game.onRuntimeModeChanged = (mode) => this.zone.run(() => {
      this.mode = mode;
    });
    this.game.editor.onPlacementModeChanged = (path) => this.zone.run(() => {
      this.selectedPrefabPath = path;
    });
    this.game.editor.onSelectionChanged = (entity) => this.zone.run(() => {
      this.selectedEntity = this.game?.getEditorEntity(entity);
    });
    this.game.init()
  }

  protected setMode(mode: RuntimeMode): void {
    this.game?.setRuntimeMode(mode);
  }

  protected selectPrefab(path: string): void {
    this.game?.setPrefabToPlace(path);
  }

  protected updateName(name: string): void {
    if (!this.game || !this.selectedEntity) return;
    this.game.updateEditorName(this.selectedEntity.entity, name);
    this.refreshSelectedEntity();
  }

  protected updateTransform(field: 'position' | 'rotation' | 'scale', axis: 0 | 1 | 2, value: string): void {
    if (!this.game || !this.selectedEntity) return;
    this.game.updateEditorTransform(this.selectedEntity.entity, field, axis, Number(value));
    this.refreshSelectedEntity();
  }

  private refreshSelectedEntity(): void {
    this.selectedEntity = this.game?.getEditorEntity(this.selectedEntity?.entity);
  }

  ngOnDestroy(): void {
    this.game?.dispose();
  }
}
