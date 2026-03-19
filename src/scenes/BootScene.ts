import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    this.load.spritesheet('ninja', 'assets/sprites/parkourNinja64.png', {
      frameWidth: 64,
      frameHeight: 64,
    });

    this.load.spritesheet('tiles', 'assets/tiles/tiles.png', {
      frameWidth: 32,
      frameHeight: 32,
    });
  }

  create() {
    this.scene.start('MenuScene');
  }
}
