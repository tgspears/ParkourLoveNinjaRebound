import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Load all game assets here before any scene starts.
    // Example: this.load.image('player', 'assets/player.png');
    //          this.load.tilemapTiledJSON('level1', 'assets/levels/level1.json');
  }

  create() {
    this.scene.start('MenuScene');
  }
}
