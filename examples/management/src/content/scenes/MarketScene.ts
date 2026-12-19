import type { GameLog } from 'maverick';
import { StarterScene } from './StarterScene';

export class MarketScene extends StarterScene {
  constructor(logger: GameLog) { super(logger, 'market'); }
}
