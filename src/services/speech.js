// Servicio de reconocimiento de voz Web Speech API sin duplicaciones
export class DreamSpeechRecognition {
  constructor(onTranscriptUpdate, onStateChange) {
    this.recognition = null;
    this.isListening = false;
    this.onTranscriptUpdate = onTranscriptUpdate;
    this.onStateChange = onStateChange;
    this.init();
  }

  init() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      this.isSupported = false;
      return;
    }
    this.isSupported = true;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'es-ES';

    this.recognition.onstart = () => {
      this.isListening = true;
      if (this.onStateChange) this.onStateChange(true);
    };

    this.recognition.onresult = (event) => {
      let accumulatedFinal = '';
      let currentInterim = '';

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          accumulatedFinal += result[0].transcript + ' ';
        } else {
          currentInterim += result[0].transcript;
        }
      }

      if (this.onTranscriptUpdate) {
        this.onTranscriptUpdate(accumulatedFinal.trim(), currentInterim.trim());
      }
    };

    this.recognition.onerror = (event) => {
      console.warn('Error en reconocimiento de voz:', event.error);
      this.isListening = false;
      if (this.onStateChange) this.onStateChange(false, event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      if (this.onStateChange) this.onStateChange(false);
    };
  }

  start() {
    if (!this.recognition) return;
    try {
      this.recognition.start();
    } catch (err) {
      console.warn('Reconocimiento ya activo:', err);
    }
  }

  stop() {
    if (!this.recognition) return;
    try {
      this.recognition.stop();
    } catch (err) {
      console.warn('Error al detener reconocimiento:', err);
    }
  }

  toggle() {
    if (this.isListening) {
      this.stop();
    } else {
      this.start();
    }
  }
}
