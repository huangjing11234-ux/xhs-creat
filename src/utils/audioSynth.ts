/**
 * Web Audio API Synth for procedurally generating relaxing mindfulness soundscapes
 */

export class MindfulnessAudioSynth {
  private audioCtx: AudioContext | null = null;
  private primaryGain: GainNode | null = null;
  private activeSources: any[] = [];
  private lfoOscillators: any[] = [];
  private isSynthesizing = false;
  private soundType: 'bowl' | 'wind' | 'ocean' | 'drone' | 'none' = 'none';
  private masterVolume = 0.5;

  constructor() {
    // Audio Context is initialized on first user interaction
  }

  public getAudioContext(): AudioContext | null {
    this.initContext();
    return this.audioCtx;
  }

  public getPrimaryGain(): GainNode | null {
    this.initContext();
    return this.primaryGain;
  }

  private initContext() {
    if (!this.audioCtx) {
      // Handle browser prefixes
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();
      this.primaryGain = this.audioCtx.createGain();
      this.primaryGain.gain.setValueAtTime(this.masterVolume, this.audioCtx.currentTime);
      this.primaryGain.connect(this.audioCtx.destination);
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public setVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.primaryGain && this.audioCtx) {
      this.primaryGain.gain.linearRampToValueAtTime(
        this.masterVolume,
        this.audioCtx.currentTime + 0.1
      );
    }
  }

  public play(type: 'bowl' | 'wind' | 'ocean' | 'drone') {
    this.initContext();
    this.stop(); // Stop any active sound first

    if (!this.audioCtx || !this.primaryGain) return;

    this.isSynthesizing = true;
    this.soundType = type;

    try {
      if (type === 'bowl') {
        this.startSingingBowl();
      } else if (type === 'wind') {
        this.startGentleWind();
      } else if (type === 'ocean') {
        this.startOceanWaves();
      } else if (type === 'drone') {
        this.startCosmicDrone();
      }
    } catch (err) {
      console.error("Failed to start synthesizer sound source:", err);
    }
  }

  public stop() {
    this.isSynthesizing = false;
    this.soundType = 'none';

    // Stop and disconnect all active audio source nodes
    this.activeSources.forEach(source => {
      try {
        source.stop();
      } catch (e) {}
      try {
        source.disconnect();
      } catch (e) {}
    });
    this.activeSources = [];

    // Stop LFO structures
    this.lfoOscillators.forEach(lfo => {
      try {
        lfo.stop();
      } catch (e) {}
      try {
        lfo.disconnect();
      } catch (e) {}
    });
    this.lfoOscillators = [];
  }

  // 1. TIBETAN SINGING BOWL SYNTH
  private startSingingBowl() {
    const ctx = this.audioCtx!;
    const dest = this.primaryGain!;

    const freqs = [150, 150.8, 301.2, 452, 604]; // Base pitch at 150Hz with binaural beats and harmonics
    const gains = [0.4, 0.3, 0.2, 0.1, 0.05];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      // Create an amplitude modulator LFO to mimic bowl rotation
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.15 + (idx * 0.05); // low frequency wave
      lfoGain.gain.value = 0.15; // modulate depth

      lfo.connect(lfoGain);
      lfoGain.connect(gainNode.gain);

      // Base amplification & overall smoothing envelope
      gainNode.gain.setValueAtTime(gains[idx] * 0.6, ctx.currentTime);

      osc.connect(gainNode);
      gainNode.connect(dest);

      osc.start();
      lfo.start();

      this.activeSources.push(osc);
      this.activeSources.push(gainNode);
      this.lfoOscillators.push(lfo);
      this.lfoOscillators.push(lfoGain);
    });
  }

  // Helper to generate a procedural noise buffer
  private generateNoiseBuffer() {
    const ctx = this.audioCtx!;
    const bufferSize = ctx.sampleRate * 2; // 2 seconds of noise
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  // 2. GENTLE SUMMER WIND SYNTH (White noise filtered via moving LFO)
  private startGentleWind() {
    const ctx = this.audioCtx!;
    const dest = this.primaryGain!;

    const noise = ctx.createBufferSource();
    noise.buffer = this.generateNoiseBuffer();
    noise.loop = true;

    // Filter sweeps recreate wind whistling
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(3.0, ctx.currentTime); // resonant bandpass for whispering wind

    // LFO to sweep cutoff frequency
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.08, ctx.currentTime); // 12 second sweeping cycle
    lfoGain.gain.setValueAtTime(300, ctx.currentTime); // sweep magnitude (Hz)

    // Set center frequency to 600Hz
    filter.frequency.setValueAtTime(600, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.18, ctx.currentTime);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(dest);

    noise.start();
    lfo.start();

    this.activeSources.push(noise, filter, gainNode);
    this.lfoOscillators.push(lfo, lfoGain);
  }

  // 3. DEEP OCEAN WAVES (Lowpassed Pink-alike noise with amplitude breathing)
  private startOceanWaves() {
    const ctx = this.audioCtx!;
    const dest = this.primaryGain!;

    const noise = ctx.createBufferSource();
    noise.buffer = this.generateNoiseBuffer();
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(250, ctx.currentTime); // warm muffled beach rumbling

    const lfoVolume = ctx.createOscillator();
    const lfoVolumeGain = ctx.createGain();
    lfoVolume.frequency.setValueAtTime(0.1, ctx.currentTime); // 10s wave interval cycle (breathe match)
    lfoVolumeGain.gain.setValueAtTime(120, ctx.currentTime); // modulate filter as well

    const filterLfo = ctx.createOscillator();
    const filterLfoGain = ctx.createGain();
    filterLfo.frequency.setValueAtTime(0.1, ctx.currentTime);
    filterLfoGain.gain.setValueAtTime(150, ctx.currentTime);

    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(filter.frequency);

    // Main swell volume oscillator
    const breathingGain = ctx.createGain();
    breathingGain.gain.setValueAtTime(0.12, ctx.currentTime);

    // Hook Volume LFO to modulate our final wave gain to mimic tides crashing
    const rateLfo = ctx.createOscillator();
    const rateLfoGain = ctx.createGain();
    rateLfo.frequency.setValueAtTime(0.1, ctx.currentTime);
    rateLfoGain.gain.setValueAtTime(0.1, ctx.currentTime); // Volume swings 0.02 - 0.22

    rateLfo.connect(rateLfoGain);
    rateLfoGain.connect(breathingGain.gain);

    // Deep sub hum addition for fullness
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.frequency.setValueAtTime(55, ctx.currentTime); // A1 note sub hum
    subOsc.type = 'sine';
    subGain.gain.setValueAtTime(0.04, ctx.currentTime);
    
    // Connect noise path
    noise.connect(filter);
    filter.connect(breathingGain);
    breathingGain.connect(dest);

    // Connect sub path
    subOsc.connect(subGain);
    subGain.connect(dest);

    noise.start();
    rateLfo.start();
    lfoVolume.start();
    filterLfo.start();
    subOsc.start();

    this.activeSources.push(noise, filter, breathingGain, subOsc, subGain);
    this.lfoOscillators.push(rateLfo, rateLfoGain, lfoVolume, lfoVolumeGain, filterLfo, filterLfoGain);
  }

  // 4. COSMIC AMBIENT DRONE (Warm pad harmonic chord sequence modulated smoothly)
  private startCosmicDrone() {
    const ctx = this.audioCtx!;
    const dest = this.primaryGain!;

    // Major Triad / Suspended chord: C3 (130.8Hz), G3 (196.0Hz), C4 (261.6Hz), D4 (293.7Hz)
    const pitches = [130.81, 195.99, 261.63, 293.66];
    const waves: ('sine' | 'triangle')[] = ['triangle', 'sine', 'triangle', 'sine'];

    pitches.forEach((pitch, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = waves[idx];
      osc.frequency.setValueAtTime(pitch, ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, ctx.currentTime);

      // Slow sweeping LFO on filters to create shimmering harmonic clouds
      const filterLfo = ctx.createOscillator();
      const filterLfoGain = ctx.createGain();
      filterLfo.frequency.value = 0.05 + (idx * 0.02);
      filterLfoGain.gain.value = 150;
      filterLfo.connect(filterLfoGain);
      filterLfoGain.connect(filter.frequency);

      // Slow amplitude drone shifting
      const ampLfo = ctx.createOscillator();
      const ampLfoGain = ctx.createGain();
      ampLfo.frequency.value = 0.04 + (idx * 0.01);
      ampLfoGain.gain.value = 0.04;
      ampLfo.connect(ampLfoGain);
      ampLfoGain.connect(gainNode.gain);

      gainNode.gain.setValueAtTime(0.06, ctx.currentTime); // Base chord volume

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(dest);

      osc.start();
      filterLfo.start();
      ampLfo.start();

      this.activeSources.push(osc, filter, gainNode);
      this.lfoOscillators.push(filterLfo, filterLfoGain, ampLfo, ampLfoGain);
    });
  }

  public getSoundType() {
    return this.soundType;
  }

  public isPlaying() {
    return this.isSynthesizing;
  }
}
