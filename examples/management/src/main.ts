import { MyGame } from './game/MyGame';

const root = document.getElementById('game-root');
if (root) new MyGame().mount(root, { shell: { title: 'Maverick Market', storageKey: 'management' } });
