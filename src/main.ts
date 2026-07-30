import './styles.css';
import { Game } from './game/Game.ts';

/**
 * Entry point. Grabs the canvas + app root, boots the Game, and starts the
 * loop. All further behaviour is scene-driven from here.
 */
const canvas = document.getElementById('game') as HTMLCanvasElement | null;
const app = document.getElementById('app') as HTMLElement | null;

if (!canvas || !app) {
  throw new Error('Missing #game canvas or #app root in index.html');
}

const game = new Game(canvas, app);
game.start();
