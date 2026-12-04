import Phaser from 'phaser';

/**
 * Hardware-layout-agnostic input controller supporting WASD, Arrow Keys, Space, R,
 * 1/2/3 upgrade selection, M mute toggle, Enter/Space start confirm,
 * and mobile Virtual Thumbstick + Action button inputs.
 */
export class InputManager {
  private readonly pressedCodes = new Set<string>();
  private restartJustPressed = false;
  private actionJustPressed = false;
  private confirmJustPressed = false;
  private muteJustPressed = false;
  private numberChoice: 1 | 2 | 3 | null = null;
  private virtualMoveX = 0;
  private virtualMoveY = 0;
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
          this.confirmJustPressed = true;
        }
        if (e.code === 'Enter') {
          this.confirmJustPressed = true;
        }
        if (e.code === 'KeyM') {
          this.muteJustPressed = true;
        }
        if (e.code === 'Digit1' || e.code === 'Numpad1') {
          this.numberChoice = 1;
        } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
          this.numberChoice = 2;
        } else if (e.code === 'Digit3' || e.code === 'Numpad3') {
          this.numberChoice = 3;
        }
      }

      this.pressedCodes.add(e.code);
    };

    this.onKeyUp = (e: KeyboardEvent): void => {
      this.pressedCodes.delete(e.code);
    };

    this.onBlur = (): void => {
      this.pressedCodes.clear();
      this.virtualMoveX = 0;
      this.virtualMoveY = 0;
    };

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  public setVirtualMove(dx: number, dy: number): void {
    this.virtualMoveX = dx;
    this.virtualMoveY = dy;
  }

  public triggerVirtualAction(): void {
    this.actionJustPressed = true;
  }

  /** Normalized movement vector in [-1, 1] combining keyboard & virtual thumbstick */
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

    if (Math.hypot(this.virtualMoveX, this.virtualMoveY) > 0.05) {
      dx += this.virtualMoveX;
      dy += this.virtualMoveY;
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

  public consumeConfirmPressed(): boolean {
    if (this.confirmJustPressed) {
      this.confirmJustPressed = false;
      return true;
    }
    return false;
  }

  public consumeMutePressed(): boolean {
    if (this.muteJustPressed) {
      this.muteJustPressed = false;
      return true;
    }
    return false;
  }

  public consumeNumberChoice(): 1 | 2 | 3 | null {
    const val = this.numberChoice;
    this.numberChoice = null;
    return val;
  }

  public clearTransientTriggers(): void {
    this.actionJustPressed = false;
    this.confirmJustPressed = false;
    this.numberChoice = null;
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.pressedCodes.clear();
  }
}
