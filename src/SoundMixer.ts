import { GameLog } from './GameLog';
import { SoundChannel } from './SoundChannel';

/** Manages registered audio source URIs and a fixed pool of `SoundChannel` instances. */
export class SoundMixer {
  private logger: GameLog;
  private sources: { [key: string]: string };
  private channels: SoundChannel[];

  /**
   * Creates a new `SoundMixer` with a reserved pool of muted channels.
   * @param logger - Game logger instance.
   * @param channelCount - Number of concurrent `SoundChannel` slots to reserve (default `10`).
   */
  constructor(logger: GameLog, channelCount = 10) {
    this.logger = logger;
    this.sources = {};
    this.channels = [];
    this.logger.info(`Initiating ${channelCount} Audio Channels...`);
    for (let i = 0; i < channelCount; i += 1) {
      this.channels[i] = new SoundChannel();
      this.channels[i].mute();
    }
  }

  private getNextAvailableChannel() {
    const index = this.channels.findIndex((c) => c.Status === 'ready');
    if (index < 0) throw new Error('Too much audio playing at once');
    return index;
  }

  /**
   * Registers an audio source URI under a unique identifier.
   * @param id - Unique sound identifier.
   * @param path - Audio file URL or relative path.
   * @throws Error if `id` is already registered.
   */
  addSource(id: string, path: string) {
    if (this.sources[id]) {
      throw new Error(`Sound source '${id}' already exists`);
    }
    this.sources[id] = path;
    this.logger.debug(`Added sound '${id}' with source '${path}'`);
  }

  /**
   * Plays a registered sound on the next available `'ready'` channel.
   * @param id - Registered sound identifier.
   * @returns `true` if playback started, `false` if blocked or in a non-DOM environment.
   * @throws Error if `id` does not exist or all channels are busy.
   */
  async play(id: string): Promise<boolean> {
    if (!this.sources[id]) {
      throw new Error(`Sound source '${id}' does not exist`);
    }
    if (typeof window === 'undefined') {
      return false;
    }
    const sourceIndex = this.getNextAvailableChannel();
    this.logger.debug(`Playing ${id} on channel#${sourceIndex}`);
    this.channels[sourceIndex].Source = this.sources[id];
    this.channels[sourceIndex].unmute();
    const started = await this.channels[sourceIndex].play();
    if (!started) {
      this.channels[sourceIndex].mute();
      this.logger.warn(`Failed to play sound '${id}' on channel#${sourceIndex}`);
    }
    return started;
  }

  /** Stops all channels, mutes them, and returns every channel to `'ready'`. */
  stopAll() {
    this.logger.info('Stopping audio channels');
    for (const c of this.channels) {
      c.stop();
      c.mute();
    }
  }
}
