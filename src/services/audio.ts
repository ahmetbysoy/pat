/**
 * Audio Synthesis Service
 * Generates real-time sounds for trading events using Web Audio API.
 * No external files needed. Pure synthesis.
 */

export class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  constructor() {
    // Initialize on first user interaction usually, but we'll try to init here
    // Browsers might block until interaction.
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3; // Volume
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn('AudioContext not supported');
    }
  }

  private ensureContext() {
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  /**
   * Plays a "Success" sound (Major chord arpeggio)
   * Used for Long Signals or TP hits
   */
  public playSuccess() {
    if (!this.ensureContext()) return;
    const now = this.ctx!.currentTime;
    
    // C Major Arpeggio (C5, E5, G5, C6)
    this.playTone(523.25, now, 0.1, 'triangle');
    this.playTone(659.25, now + 0.1, 0.1, 'triangle');
    this.playTone(783.99, now + 0.2, 0.1, 'triangle');
    this.playTone(1046.50, now + 0.3, 0.4, 'sine');
  }

  /**
   * Plays a "Warning" sound (Minor/Diminished interval)
   * Used for Short Signals or SL hits
   */
  public playWarning() {
    if (!this.ensureContext()) return;
    const now = this.ctx!.currentTime;

    // Discordant tritone / minor feel
    this.playTone(440.00, now, 0.1, 'sawtooth'); // A4
    this.playTone(311.13, now + 0.1, 0.4, 'sawtooth'); // Eb4
  }

  /**
   * Plays a "Ping" sound
   * Used for new trade/scalp update
   */
  public playPing() {
    if (!this.ensureContext()) return;
    const now = this.ctx!.currentTime;
    this.playTone(880, now, 0.05, 'sine');
  }

  private playTone(freq: number, time: number, duration: number, type: OscillatorType) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + duration);
  }
}

export const audioService = new AudioService();
