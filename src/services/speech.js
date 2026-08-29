// Servicio de reconocimiento de voz Web Speech API para dictado de sueños
export class DreamSpeechRecognition {
  constructor(onResult, onStateChange) {
    this.recognition = null;
    this.isListening = false;
    this.onResult = onResult;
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
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (this.onResult) {
        this.onResult(finalTranscript, interimTranscript);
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
      console.warn('Reconocimiento ya activo o error:', err);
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
