import Phaser from 'phaser';

/**
 * Hardware-layout-agnostic input controller supporting WASD, Arrow Keys, and R instant restart.
 * Uses physical KeyboardEvent.code ('KeyW', 'KeyR', etc.) so controls work identically
 * across English, Russian, and Kazakh keyboard layouts.
 */
export class InputManager {
  private readonly pressedCodes = new Set<string>();
  private restartJustPressed = false;
  private actionJustPressed = false;
  private readonly moveVec = new Phaser.Math.Vector2(0, 0);

  private readonly onKeyDown: (e: KeyboardEvent) => void;
  private readonly onKeyUp: (e: KeyboardEvent) => void;
  private readonly onBlur: () => void;

  constructor() {
    this.onKeyDown = (e: KeyboardEvent): void => {
      if (
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
      }

      if (!e.repeat) {
        if (e.code === 'KeyR') {
          this.restartJustPressed = true;
        }
        if (e.code === 'Space') {
          this.actionJustPressed = true;
        }
      }

      this.pressedCodes.add(e.code);
    };

    this.onKeyUp = (e: KeyboardEvent): void => {
      this.pressedCodes.delete(e.code);
    };

    this.onBlur = (): void => {
      this.pressedCodes.clear();
    };

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  /** Normalized movement vector in [-1, 1] for WASD + Arrow keys */
  public getMovementVector(): Phaser.Math.Vector2 {
    let dx = 0;
    let dy = 0;

    if (this.pressedCodes.has('KeyA') || this.pressedCodes.has('ArrowLeft')) {
      dx -= 1;
    }
    if (this.pressedCodes.has('KeyD') || this.pressedCodes.has('ArrowRight')) {
      dx += 1;
    }
    if (this.pressedCodes.has('KeyW') || this.pressedCodes.has('ArrowUp')) {
      dy -= 1;
    }
    if (this.pressedCodes.has('KeyS') || this.pressedCodes.has('ArrowDown')) {
      dy += 1;
    }

    this.moveVec.set(dx, dy);
    if (this.moveVec.lengthSq() > 1) {
      this.moveVec.normalize();
    }
    return this.moveVec;
  }

  public consumeRestartPressed(): boolean {
    if (this.restartJustPressed) {
      this.restartJustPressed = false;
      return true;
    }
    return false;
  }

  public consumeActionPressed(): boolean {
    if (this.actionJustPressed) {
      this.actionJustPressed = false;
      return true;
    }
    return false;
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.pressedCodes.clear();
  }
}
