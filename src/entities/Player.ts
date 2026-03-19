import Phaser from 'phaser';

const SPEED = 220;
const JUMP_VELOCITY = -520;
const JUMP_CUT = 0.35; // fraction of upward velocity kept when jump key released early

export class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private jumping = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'ninja');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true);
    // Trim physics body to the visible character inside the 64x64 frame
    body.setSize(28, 52);
    body.setOffset(18, 10);

    this.cursors = scene.input.keyboard!.createCursorKeys();

    scene.anims.create({
      key: 'ninja-idle',
      frames: scene.anims.generateFrameNumbers('ninja', { frames: [0] }),
      frameRate: 1,
      repeat: -1,
    });

    scene.anims.create({
      key: 'ninja-run',
      frames: scene.anims.generateFrameNumbers('ninja', { start: 0, end: 6 }),
      frameRate: 12,
      repeat: -1,
    });

    // No dedicated jump/fall frames — borrow mid-cycle poses
    scene.anims.create({
      key: 'ninja-jump',
      frames: scene.anims.generateFrameNumbers('ninja', { frames: [2] }),
      frameRate: 1,
      repeat: 0,
    });

    scene.anims.create({
      key: 'ninja-fall',
      frames: scene.anims.generateFrameNumbers('ninja', { frames: [4] }),
      frameRate: 1,
      repeat: 0,
    });

    this.play('ninja-idle');
  }

  update() {
    const body = this.body as Phaser.Physics.Arcade.Body;
    const { left, right, up } = this.cursors;
    const onGround = body.blocked.down;

    // Horizontal movement
    if (left.isDown) {
      body.setVelocityX(-SPEED);
      this.setFlipX(true);
      if (onGround) this.play('ninja-run', true);
    } else if (right.isDown) {
      body.setVelocityX(SPEED);
      this.setFlipX(false);
      if (onGround) this.play('ninja-run', true);
    } else {
      body.setVelocityX(0);
      if (onGround) this.play('ninja-idle', true);
    }

    // Jump — only from ground
    if (Phaser.Input.Keyboard.JustDown(up) && onGround) {
      body.setVelocityY(JUMP_VELOCITY);
      this.jumping = true;
    }

    // Variable-height jump: cutting upward velocity early makes a shorter hop
    if (Phaser.Input.Keyboard.JustUp(up) && this.jumping && body.velocity.y < 0) {
      body.setVelocityY(body.velocity.y * JUMP_CUT);
      this.jumping = false;
    }

    if (onGround) this.jumping = false;

    // Air animations
    if (!onGround) {
      if (body.velocity.y < 0) this.play('ninja-jump', true);
      else this.play('ninja-fall', true);
    }
  }
}
