import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    // Placeholder — replace with level layout, player, physics, etc.
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, 'GameScene', {
        fontSize: '36px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 30, 'Press ESC to return to menu', {
        fontSize: '18px',
        color: '#888888',
      })
      .setOrigin(0.5);

    this.input.keyboard!.once('keydown-ESC', () => {
      this.scene.start('MenuScene');
    });
  }
}
