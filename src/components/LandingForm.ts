/**
 * LandingForm
 * -----------
 * A tiny DOM overlay used only on the landing screen so players can type a
 * name with a native (mobile-friendly) text field. The rest of the game is
 * pure canvas; this component simply reports the entered name via onPlay.
 */
export class LandingForm {
  private root: HTMLDivElement;
  private input: HTMLInputElement;
  private button: HTMLButtonElement;
  private onPlay?: (name: string) => void;

  constructor(parent: HTMLElement, initialName = '') {
    this.root = document.createElement('div');
    this.root.className = 'landing-form hidden';

    this.input = document.createElement('input');
    this.input.type = 'text';
    this.input.id = 'player-name';
    this.input.name = 'playerName';
    this.input.placeholder = 'Enter your name';
    this.input.maxLength = 16;
    this.input.value = initialName;
    this.input.setAttribute('aria-label', 'Enter your name');
    this.input.autocomplete = 'off';

    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.textContent = 'Play';

    this.root.append(this.input, this.button);
    parent.appendChild(this.root);

    this.button.addEventListener('click', () => this.submit());
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.submit();
    });
  }

  private submit(): void {
    const name = this.input.value.trim() || 'Player';
    this.onPlay?.(name);
  }

  setOnPlay(cb: (name: string) => void): void {
    this.onPlay = cb;
  }

  show(): void {
    this.root.classList.remove('hidden');
    // Defer focus so the fade-in doesn't get interrupted on some browsers.
    setTimeout(() => this.input.focus({ preventScroll: true }), 60);
  }

  hide(): void {
    this.root.classList.add('hidden');
    this.input.blur();
  }

  get value(): string {
    return this.input.value.trim();
  }
}
