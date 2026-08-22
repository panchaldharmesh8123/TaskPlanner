// High-quality Web Audio API Sound & Buzzer Generator (No external audio file dependencies)

class SoundService {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Play a pleasant bell / chime
   */
  public playChime() {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);

      gain.gain.setValueAtTime(0, now + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.3, now + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 1.3);
    });
  }

  /**
   * Play an urgent buzzer / digital alarm beep
   */
  public playAlarmBuzz() {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    for (let beep = 0; beep < 3; beep++) {
      const start = now + beep * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, start); // A5 beep
      osc.frequency.setValueAtTime(987.77, start + 0.08); // B5

      gain.gain.setValueAtTime(0.35, start);
      gain.gain.setValueAtTime(0.35, start + 0.14);
      gain.gain.linearRampToValueAtTime(0.01, start + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.19);
    }
  }

  /**
   * Play a soothing marimba tone
   */
  public playMarimba() {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    const chords = [440, 554.37, 659.25, 880];
    chords.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);

      gain.gain.setValueAtTime(0.4, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.7);
    });
  }

  /**
   * Play the selected tone
   */
  public playTone(tone: string = 'chime') {
    try {
      if (tone === 'alarm' || tone === 'buzz') {
        this.playAlarmBuzz();
      } else if (tone === 'marimba') {
        this.playMarimba();
      } else {
        this.playChime();
      }
    } catch (e) {
      console.warn('Audio playback error (requires user interaction first):', e);
    }
  }
}

export const soundService = new SoundService();
