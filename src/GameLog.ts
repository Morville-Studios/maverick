/** Log severity threshold controlling which messages are emitted to the console. */
export enum GameLogLevels {
  warn,
  info,
  debug,
}

/** Per-game-instance console logger prefixed with the game ID. */
export class GameLog {
  /** Active minimum log level. */
  logLevel: GameLogLevels;
  /** Game instance identifier included in log prefixes. */
  gameId: string;

  /**
   * Creates a logger bound to a game instance ID.
   * @param gameId - Game instance identifier.
   * @param logLevel - Minimum severity level to emit.
   */
  constructor(gameId: string, logLevel: GameLogLevels) {
    this.logLevel = logLevel;
    this.gameId = gameId;
  }

  /**
   * Emits a debug message when `logLevel` is `GameLogLevels.debug`.
   * @param message - Message text to log.
   */
  debug(message: string) {
    if (this.logLevel == GameLogLevels.debug) {
      console.log(`[GID${this.gameId}][DEBUG] ${message}`);
    }
  }

  /**
   * Emits an info message when `logLevel` is `info` or `debug`.
   * @param message - Message text to log.
   */
  info(message: string) {
    if (this.logLevel >= GameLogLevels.info) {
      console.log(`[GID${this.gameId}][INFO] ${message}`);
    }
  }

  /**
   * Emits a warning message when `logLevel` is `warn` or higher.
   * @param message - Message text to log.
   */
  warn(message: string) {
    if (this.logLevel >= GameLogLevels.warn) {
      console.log(`[GID${this.gameId}][WARN] ${message}`);
    }
  }
}
