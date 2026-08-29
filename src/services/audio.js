// Generador procedural de audio con Web Audio API (100% nativo, sin dependencias)
class DreamAudioService {
  constructor() {
    this.ctx = null;
    this.currentTrack = null;
    this.gainNode = null;
    this.nodes = [];
    this.timerId = null;
    this.countdownIntervalId = null;
    this.isPlaying = false;
    this.volume = 0.5;
    this.remainingSeconds = 0;
    this.listeners = new Set();
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify() {
    const state = {
      isPlaying: this.isPlaying,
      currentTrack: this.currentTrack,
      remainingSeconds: this.remainingSeconds,
      volume: this.volume
    };
    this.listeners.forEach(cb => cb(state));
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    this.notify();
  }

  stop() {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.countdownIntervalId) {
      clearInterval(this.countdownIntervalId);
      this.countdownIntervalId = null;
    }
    this.remainingSeconds = 0;
    this.nodes.forEach(node => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (e) {
        // Ignorar errores al desconectar
      }
    });
    this.nodes = [];
    this.isPlaying = false;
    this.currentTrack = null;
    this.notify();
  }

  play(soundType, durationMinutes = 0) {
    this.initContext();
    this.stop();

    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    this.gainNode.connect(this.ctx.destination);

    switch (soundType) {
      case 'binaural_theta':
        this.createBinauralBeats(216, 6); // 216Hz y 222Hz = 6Hz Theta
        break;
      case 'rain':
        this.createRainSound();
        break;
      case 'pink_noise':
        this.createPinkNoise();
        break;
      case 'cosmic_drift':
        this.createCosmicDrone();
        break;
      default:
        this.createPinkNoise();
    }

    this.isPlaying = true;
    this.currentTrack = soundType;

    if (durationMinutes > 0) {
      this.remainingSeconds = durationMinutes * 60;
      this.countdownIntervalId = setInterval(() => {
        this.remainingSeconds--;
        if (this.remainingSeconds <= 0) {
          this.stop();
        } else {
          this.notify();
        }
      }, 1000);

      this.timerId = setTimeout(() => {
        this.stop();
      }, durationMinutes * 60 * 1000);
    } else {
      this.remainingSeconds = 0;
    }

    this.notify();
  }

  createBinauralBeats(baseFreq, beatFreq) {
    const merger = this.ctx.createChannelMerger(2);

    const oscL = this.ctx.createOscillator();
    oscL.type = 'sine';
    oscL.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);
    oscL.connect(merger, 0, 0);

    const oscR = this.ctx.createOscillator();
    oscR.type = 'sine';
    oscR.frequency.setValueAtTime(baseFreq + beatFreq, this.ctx.currentTime);
    oscR.connect(merger, 0, 1);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, this.ctx.currentTime);

    merger.connect(filter);
    filter.connect(this.gainNode);

    oscL.start();
    oscR.start();

    this.nodes.push(oscL, oscR, filter, merger);
  }

  createPinkNoise() {
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(this.gainNode);
    whiteNoise.start();

    this.nodes.push(whiteNoise, filter);
  }

  createRainSound() {
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const out = noiseBuffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        out[i] = (Math.random() * 2 - 1) * 0.2;
      }
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1000, this.ctx.currentTime);
    bandpass.Q.setValueAtTime(0.5, this.ctx.currentTime);

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(2500, this.ctx.currentTime);

    noise.connect(bandpass);
    bandpass.connect(lowpass);
    lowpass.connect(this.gainNode);
    noise.start();

    this.nodes.push(noise, bandpass, lowpass);
  }

  createCosmicDrone() {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(108, this.ctx.currentTime);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(162, this.ctx.currentTime);
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(216, this.ctx.currentTime);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, this.ctx.currentTime);

    osc1.connect(filter);
    osc2.connect(filter);
    osc3.connect(filter);

    filter.connect(this.gainNode);

    osc1.start();
    osc2.start();
    osc3.start();

    this.nodes.push(osc1, osc2, osc3, filter);
  }
}

export const dreamAudio = new DreamAudioService();
