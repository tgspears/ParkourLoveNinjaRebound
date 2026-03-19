import Phaser from 'phaser';

const GROUND_SPEED = 220;
const AIR_MAX_SPEED = 340;
const AIR_ACCEL = 700;          // px/s²

const MIN_JUMP_VEL = -200;
const MAX_JUMP_VEL = -580;
const MAX_CHARGE_MS = 400;

const MOMENTUM_PRESERVE_MS = 100;
const MOMENTUM_BLEED_MS = 250;

export class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private facingRight = true;

  // -1 = not charging; >= 0 = timestamp when key was pressed
  // Charge is only valid while the key is held — releasing in the air cancels it
  private jumpChargeStart = -1;

  // Landing momentum
  private wasOnGround = true;
  private landTime = -9999;
  private momentumBonus = 0;
  private landDirection = 1;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'ninja');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true);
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
      key: 'ninja-run-right',
      frames: scene.anims.generateFrameNumbers('ninja', { start: 1, end: 3 }),
      frameRate: 12,
      repeat: -1,
    });

    scene.anims.create({
      key: 'ninja-run-left',
      frames: scene.anims.generateFrameNumbers('ninja', { start: 4, end: 6 }),
      frameRate: 12,
      repeat: -1,
    });

    scene.anims.create({
      key: 'ninja-air-right',
      frames: scene.anims.generateFrameNumbers('ninja', { frames: [3] }),
      frameRate: 1,
      repeat: 0,
    });

    scene.anims.create({
      key: 'ninja-air-left',
      frames: scene.anims.generateFrameNumbers('ninja', { frames: [6] }),
      frameRate: 1,
      repeat: 0,
    });

    this.play('ninja-idle');
  }

  update(time: number, delta: number) {
    const body = this.body as Phaser.Physics.Arcade.Body;
    const { left, right, up } = this.cursors;
    const onGround = body.blocked.down;
    const dt = delta / 1000;

    // ── Landing detection ─────────────────────────────────────────────────────
    const justLanded = onGround && !this.wasOnGround;
    if (justLanded) {
      this.landTime = time;
      this.landDirection = body.velocity.x >= 0 ? 1 : -1;
      this.momentumBonus = Math.max(0, Math.abs(body.velocity.x) - GROUND_SPEED);
    }
    this.wasOnGround = onGround;

    // Momentum bonus: fully kept for MOMENTUM_PRESERVE_MS, then bleeds to zero
    let currentBonus = 0;
    if (this.momentumBonus > 0) {
      const elapsed = time - this.landTime;
      if (elapsed < MOMENTUM_PRESERVE_MS) {
        currentBonus = this.momentumBonus;
      } else {
        const bleedFraction = Math.max(0, 1 - (elapsed - MOMENTUM_PRESERVE_MS) / MOMENTUM_BLEED_MS);
        currentBonus = this.momentumBonus * bleedFraction;
      }
    }

    // ── Horizontal movement ───────────────────────────────────────────────────
    if (onGround) {
      if (left.isDown) {
        const speed = this.landDirection === -1 ? GROUND_SPEED + currentBonus : GROUND_SPEED;
        body.setVelocityX(-speed);
        this.facingRight = false;
        this.play('ninja-run-left', true);
      } else if (right.isDown) {
        const speed = this.landDirection === 1 ? GROUND_SPEED + currentBonus : GROUND_SPEED;
        body.setVelocityX(speed);
        this.facingRight = true;
        this.play('ninja-run-right', true);
      } else {
        body.setVelocityX(0);
        this.play('ninja-idle', true);
      }
    } else {
      if (left.isDown) {
        this.facingRight = false;
        body.setVelocityX(Math.max(body.velocity.x - AIR_ACCEL * dt, -AIR_MAX_SPEED));
      } else if (right.isDown) {
        this.facingRight = true;
        body.setVelocityX(Math.min(body.velocity.x + AIR_ACCEL * dt, AIR_MAX_SPEED));
      }
    }

    // ── Wall detection ────────────────────────────────────────────────────────
    // Valid wall contact: airborne, touching a side, pressing toward it
    const onLeftWall  = !onGround && body.blocked.left  && left.isDown;
    const onRightWall = !onGround && body.blocked.right && right.isDown;
    const onWall = onLeftWall || onRightWall;

    // ── Charge jump ───────────────────────────────────────────────────────────
    // Key pressed anywhere → start charge
    if (up.isDown && this.jumpChargeStart < 0) {
      this.jumpChargeStart = time;
    }

    // Key released → resolve based on current state
    if (!up.isDown && this.jumpChargeStart >= 0) {
      const holdMs = Math.min(time - this.jumpChargeStart, MAX_CHARGE_MS);
      const ratio = holdMs / MAX_CHARGE_MS;
      const velY = MIN_JUMP_VEL + (MAX_JUMP_VEL - MIN_JUMP_VEL) * ratio;

      if (onGround) {
        // Normal jump
        body.setVelocityY(velY);
      } else if (onWall) {
        // Wall jump: 80% vertical of normal jump, 1/4 of that horizontal (into the wall)
        const wallVelY = velY * 0.8;
        const wallVelX = Math.abs(wallVelY) * 0.8;
        body.setVelocityY(wallVelY);
        body.setVelocityX(onRightWall ? wallVelX : -wallVelX);
      }
      // Open air release → cancelled, no jump

      this.jumpChargeStart = -1;
    }

    // ── Air animation ─────────────────────────────────────────────────────────
    if (!onGround) {
      this.play(this.facingRight ? 'ninja-air-right' : 'ninja-air-left', true);
    }
  }
}
