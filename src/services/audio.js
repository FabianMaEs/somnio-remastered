// Mezclador Multicanal Procedural con Web Audio API
class DreamMultiChannelAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.masterVolume = 1.0;
    this.channels = {
      binaural_theta: { isPlaying: false, volume: 0.5, gainNode: null, nodes: [] },
      rain: { isPlaying: false, volume: 0.5, gainNode: null, nodes: [] },
      pink_noise: { isPlaying: false, volume: 0.5, gainNode: null, nodes: [] },
      cosmic_drift: { isPlaying: false, volume: 0.5, gainNode: null, nodes: [] }
    };
    this.timerId = null;
    this.countdownIntervalId = null;
    this.remainingSeconds = 0;
    this.timerMinutes = 30;
    this.listeners = new Set();
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify() {
    const activeChannels = Object.entries(this.channels)
      .filter(([_, ch]) => ch.isPlaying)
      .map(([id, _]) => id);

    const channelStates = {};
    Object.entries(this.channels).forEach(([id, ch]) => {
      channelStates[id] = {
        isPlaying: ch.isPlaying,
        volume: ch.volume
      };
    });

    const state = {
      isPlaying: activeChannels.length > 0,
      activeChannels,
      channels: channelStates,
      masterVolume: this.masterVolume,
      remainingSeconds: this.remainingSeconds,
      timerMinutes: this.timerMinutes
    };

    this.listeners.forEach(cb => cb(state));
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMasterVolume(val) {
    this.masterVolume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
    }
    this.notify();
  }

  setChannelVolume(soundId, val) {
    const ch = this.channels[soundId];
    if (!ch) return;
    ch.volume = Math.max(0, Math.min(1, val));
    if (ch.gainNode && this.ctx) {
      ch.gainNode.gain.setValueAtTime(ch.volume, this.ctx.currentTime);
    }
    this.notify();
  }

  setTimer(durationMinutes) {
    this.timerMinutes = durationMinutes;
    if (this.timerId) clearTimeout(this.timerId);
    if (this.countdownIntervalId) clearInterval(this.countdownIntervalId);

    const hasActive = Object.values(this.channels).some(ch => ch.isPlaying);

    if (durationMinutes > 0 && hasActive) {
      this.remainingSeconds = durationMinutes * 60;
      this.countdownIntervalId = setInterval(() => {
        this.remainingSeconds--;
        if (this.remainingSeconds <= 0) {
          this.stopAll();
        } else {
          this.notify();
        }
      }, 1000);

      this.timerId = setTimeout(() => {
        this.stopAll();
      }, durationMinutes * 60 * 1000);
    } else {
      this.remainingSeconds = 0;
    }
    this.notify();
  }

  toggleChannel(soundId) {
    const ch = this.channels[soundId];
    if (!ch) return;
    if (ch.isPlaying) {
      this.stopChannel(soundId);
    } else {
      this.playChannel(soundId);
    }
  }

  playChannel(soundId) {
    this.initContext();
    const ch = this.channels[soundId];
    if (!ch || ch.isPlaying) return;

    // Crear GainNode dedicado para este canal
    const chGain = this.ctx.createGain();
    chGain.gain.setValueAtTime(ch.volume, this.ctx.currentTime);
    chGain.connect(this.masterGain);
    ch.gainNode = chGain;

    switch (soundId) {
      case 'binaural_theta':
        ch.nodes = this.createBinauralNodes(chGain);
        break;
      case 'rain':
        ch.nodes = this.createRainNodes(chGain);
        break;
      case 'pink_noise':
        ch.nodes = this.createPinkNoiseNodes(chGain);
        break;
      case 'cosmic_drift':
        ch.nodes = this.createCosmicDroneNodes(chGain);
        break;
      default:
        ch.nodes = [];
    }

    ch.isPlaying = true;

    // Si hay temporizador configurado y es el primer canal que se enciende
    const activeCount = Object.values(this.channels).filter(c => c.isPlaying).length;
    if (activeCount === 1 && this.timerMinutes > 0 && !this.countdownIntervalId) {
      this.setTimer(this.timerMinutes);
    } else {
      this.notify();
    }
  }

  stopChannel(soundId) {
    const ch = this.channels[soundId];
    if (!ch || !ch.isPlaying) return;

    (ch.nodes || []).forEach(node => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (e) {}
    });

    if (ch.gainNode) {
      try { ch.gainNode.disconnect(); } catch (e) {}
      ch.gainNode = null;
    }

    ch.nodes = [];
    ch.isPlaying = false;

    // Si ya no queda ningún canal sonando, pausar temporizador
    const hasActive = Object.values(this.channels).some(c => c.isPlaying);
    if (!hasActive) {
      if (this.timerId) clearTimeout(this.timerId);
      if (this.countdownIntervalId) clearInterval(this.countdownIntervalId);
      this.remainingSeconds = 0;
    }

    this.notify();
  }

  stopAll() {
    Object.keys(this.channels).forEach(soundId => {
      this.stopChannel(soundId);
    });
    if (this.timerId) clearTimeout(this.timerId);
    if (this.countdownIntervalId) clearInterval(this.countdownIntervalId);
    this.remainingSeconds = 0;
    this.notify();
  }

  // Generadores modulares de nodos conectados al gainNode del canal
  createBinauralNodes(destinationGain) {
    const merger = this.ctx.createChannelMerger(2);

    const oscL = this.ctx.createOscillator();
    oscL.type = 'sine';
    oscL.frequency.setValueAtTime(216, this.ctx.currentTime);
    oscL.connect(merger, 0, 0);

    const oscR = this.ctx.createOscillator();
    oscR.type = 'sine';
    oscR.frequency.setValueAtTime(222, this.ctx.currentTime); // 6Hz beat
    oscR.connect(merger, 0, 1);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, this.ctx.currentTime);

    merger.connect(filter);
    filter.connect(destinationGain);

    oscL.start();
    oscR.start();

    return [oscL, oscR, filter, merger];
  }

  createPinkNoiseNodes(destinationGain) {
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
    filter.connect(destinationGain);
    whiteNoise.start();

    return [whiteNoise, filter];
  }

  createRainNodes(destinationGain) {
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
    lowpass.connect(destinationGain);
    noise.start();

    return [noise, bandpass, lowpass];
  }

  createCosmicDroneNodes(destinationGain) {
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

    filter.connect(destinationGain);

    osc1.start();
    osc2.start();
    osc3.start();

    return [osc1, osc2, osc3, filter];
  }
}

export const dreamAudio = new DreamMultiChannelAudio();
