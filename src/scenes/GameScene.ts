import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { Player } from '../entities/Player';

const WORLD_WIDTH = 4000;
const SPAWN = { x: 100, y: 580 };
const DEATH_Y = GAME_HEIGHT + 100;
const GROUND_Y = GAME_HEIGHT - 64; // top of ground strip

// Level layout: [x, y, widthInPx] — x/y mark the top-left corner of the platform
const PLATFORM_LAYOUT: [number, number, number][] = [
  [200,  530, 192],
  [500,  440, 128],
  [760,  360, 160],
  [1060, 450, 128],
  [1300, 330, 192],
  [1610, 440, 128],
  [1860, 530, 160],
  [2110, 410, 192],
  [2420, 310, 128],
  [2710, 410, 160],
  [2960, 310, 192],
  [3260, 440, 128],
  [3510, 530, 160],
  [3760, 440, 160], // goal platform
];

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private goalZone!: Phaser.GameObjects.Zone;
  private levelComplete = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    this.levelComplete = false;

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);

    this.platforms = this.physics.add.staticGroup();
    this.buildLevel();

    this.player = new Player(this, SPAWN.x, SPAWN.y);
    this.physics.add.collider(this.player, this.platforms);

    this.placeGoal();
    this.physics.add.overlap(this.player, this.goalZone, this.onGoalReached, undefined, this);

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.05);

    // Dim control hint — fixed to camera
    this.add
      .text(GAME_WIDTH / 2, 20, 'Arrow keys to move  ·  Up to jump  ·  ESC for menu', {
        fontSize: '14px',
        color: '#555577',
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0);

    this.input.keyboard!.on('keydown-ESC', () => {
      this.scene.start('MenuScene');
    });
  }

  private buildLevel() {
    // Ground — two rows of tiles spanning the full world width
    for (let tx = 0; tx < WORLD_WIDTH; tx += 32) {
      this.platforms.create(tx + 16, GROUND_Y + 16, 'tiles', 0);
      this.platforms.create(tx + 16, GROUND_Y + 48, 'tiles', 0);
    }

    // Platforms
    PLATFORM_LAYOUT.forEach(([x, y, w]) => {
      for (let tx = 0; tx < w; tx += 32) {
        this.platforms.create(x + tx + 16, y + 16, 'tiles', 0);
      }
    });
  }

  private placeGoal() {
    const [gx, gy, gw] = PLATFORM_LAYOUT[PLATFORM_LAYOUT.length - 1];
    const cx = gx + gw / 2;

    this.add
      .triangle(cx, gy - 8, 0, 16, 8, 0, 16, 16, 0xffdd00)
      .setOrigin(0.5, 1);

    this.add
      .text(cx, gy - 30, 'GOAL', { fontSize: '12px', color: '#ffdd00' })
      .setOrigin(0.5, 1);

    this.goalZone = this.add.zone(cx, gy - 16, gw, 48);
    this.physics.world.enable(this.goalZone);
    (this.goalZone.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
  }

  private onGoalReached() {
    if (this.levelComplete) return;
    this.levelComplete = true;

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, 'Level Complete!', {
        fontSize: '42px',
        color: '#ffdd00',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setScrollFactor(0);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 32, 'Press SPACE to play again', {
        fontSize: '20px',
        color: '#aaaaaa',
      })
      .setOrigin(0.5)
      .setScrollFactor(0);

    this.input.keyboard!.once('keydown-SPACE', () => {
      this.scene.restart();
    });
  }

  update() {
    if (!this.levelComplete) {
      this.player.update();
    }

    // Death plane — respawn without restarting the scene
    if (this.player.y > DEATH_Y) {
      this.player.setPosition(SPAWN.x, SPAWN.y);
      (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    }
  }
}
