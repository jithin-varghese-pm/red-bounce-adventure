/**
 * Input
 * -----
 * Unifies keyboard, on-screen touch buttons and pointer taps into three
 * simple intents the game reads each frame: moveLeft, moveRight, jump.
 * The class owns no rendering; on-screen controls are drawn by the HUD and
 * report hit-tests back here via setTouch* methods.
 */
export class Input {
  left = false;
  right = false;
  private jumpQueued = false;
  private jumpHeld = false;

  // Discrete UI actions (pause / mute toggles) consumed once per press.
  private pausePressed = false;

  private readonly keyLeft = new Set(['ArrowLeft', 'KeyA']);
  private readonly keyRight = new Set(['ArrowRight', 'KeyD']);
  private readonly keyJump = new Set(['ArrowUp', 'KeyW', 'Space']);

  attach(target: Window = window): void {
    target.addEventListener('keydown', this.onKeyDown);
    target.addEventListener('keyup', this.onKeyUp);
    // Release everything if the tab loses focus so the ball doesn't run off.
    target.addEventListener('blur', this.releaseAll);
  }

  detach(target: Window = window): void {
    target.removeEventListener('keydown', this.onKeyDown);
    target.removeEventListener('keyup', this.onKeyUp);
    target.removeEventListener('blur', this.releaseAll);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.keyLeft.has(e.code)) this.left = true;
    else if (this.keyRight.has(e.code)) this.right = true;
    else if (this.keyJump.has(e.code)) {
      if (!this.jumpHeld) this.jumpQueued = true;
      this.jumpHeld = true;
      e.preventDefault();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      this.pausePressed = true;
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    if (this.keyLeft.has(e.code)) this.left = false;
    else if (this.keyRight.has(e.code)) this.right = false;
    else if (this.keyJump.has(e.code)) this.jumpHeld = false;
  };

  private releaseAll = (): void => {
    this.left = false;
    this.right = false;
    this.jumpHeld = false;
  };

  // --- Touch / pointer bridge (called by the HUD hit-tests) ---------------
  setTouchLeft(active: boolean): void {
    this.left = active;
  }

  setTouchRight(active: boolean): void {
    this.right = active;
  }

  pressTouchJump(): void {
    this.jumpQueued = true;
  }

  pressPause(): void {
    this.pausePressed = true;
  }

  /** Returns true once per jump press, then clears the queued flag. */
  consumeJump(): boolean {
    if (this.jumpQueued) {
      this.jumpQueued = false;
      return true;
    }
    return false;
  }

  consumePause(): boolean {
    if (this.pausePressed) {
      this.pausePressed = false;
      return true;
    }
    return false;
  }
}
