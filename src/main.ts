import './styles.css';
import { Game } from './game/Game.ts';

/**
 * Entry point. Grabs the canvas + app root, boots the Game, and starts the
 * loop. All further behaviour is scene-driven from here.
 */
const canvas = document.getElementById('game') as HTMLCanvasElement | null;

if (!canvas) {
  throw new Error('Missing #game canvas in index.html');
}

const game = new Game(canvas);
game.start();
