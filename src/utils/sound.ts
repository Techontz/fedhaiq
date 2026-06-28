/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Synthesized premium sound effect generator for TradeX using Web Audio API.
 * This file handles audio feedback with a toggle state saved in localStorage.
 */

class SoundManager {
  private muted: boolean = false;
  private audioCtx: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const storedMute = localStorage.getItem('tradex_sound_muted');
      this.muted = storedMute === 'true';
    }
  }

  private initAudio() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (typeof window !== 'undefined') {
      localStorage.setItem('tradex_sound_muted', muted ? 'true' : 'false');
    }
  }

  private playTone(
    freqs: number[],
    durations: number[],
    type: OscillatorType = 'sine',
    volume: number = 0.1,
    slide: boolean = false
  ) {
    if (this.muted) return;
    try {
      const ctx = this.initAudio();
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      let time = ctx.currentTime;
      
      // Initial volume
      gainNode.gain.setValueAtTime(0, time);
      gainNode.gain.linearRampToValueAtTime(volume, time + 0.01);

      // Play tones sequence
      if (freqs.length > 0) {
        osc.frequency.setValueAtTime(freqs[0], time);
        let currTime = time;

        for (let i = 0; i < freqs.length; i++) {
          const f = freqs[i];
          const d = durations[i];
          if (slide && i > 0) {
            osc.frequency.exponentialRampToValueAtTime(f, currTime + d);
          } else {
            osc.frequency.setValueAtTime(f, currTime);
          }
          currTime += d;
        }

        // Decay envelope
        gainNode.gain.setValueAtTime(volume, currTime - 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, currTime);

        osc.start(time);
        osc.stop(currTime);
      }
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  public playClick() {
    // High-tech clean click
    this.playTone([800, 1200], [0.02, 0.02], 'sine', 0.05);
  }

  public playTradeOpen() {
    // Elegant upward sweep
    this.playTone([350, 520, 780], [0.08, 0.08, 0.12], 'triangle', 0.08, true);
  }

  public playTradeClose() {
    // Clean binary bip-bop
    this.playTone([520, 390], [0.06, 0.1], 'sine', 0.07);
  }

  public playProfit() {
    // Uplifting success arpeggio
    this.playTone([440, 554, 659, 880], [0.08, 0.08, 0.08, 0.2], 'sine', 0.08);
  }

  public playLoss() {
    // Sad downward buzzer
    this.playTone([220, 180, 150], [0.1, 0.1, 0.25], 'sawtooth', 0.05, true);
  }

  public playDepositSuccess() {
    // Premium coins jingle
    const ctx = this.initAudio();
    const playCoin = (delay: number, pitch: number) => {
      setTimeout(() => {
        this.playTone([pitch, pitch * 1.5], [0.05, 0.15], 'sine', 0.06);
      }, delay);
    };
    playCoin(0, 987.77);     // B5
    playCoin(120, 1174.66);  // D6
    playCoin(240, 1318.51);  // E6
    playCoin(360, 1567.98);  // G6
  }
}

export const sound = new SoundManager();
