export class KitchenSound {
  private audio?: AudioContext;
  on = false;

  async toggle() {
    if (!this.on) {
      this.audio ??= new AudioContext();
      await this.audio.resume();
    }
    this.on = !this.on;
    if (this.on) {
      this.play('bell');
      if ('speechSynthesis' in window) speechSynthesis.getVoices();
    } else this.hush();
  }

  private voice?: SpeechSynthesisUtterance;
  hush() {
    if (this.voice && 'speechSynthesis' in window) speechSynthesis.cancel();
    this.voice = undefined;
  }
  say(words: string) {
    if (!this.on || !('speechSynthesis' in window)) return;
    const voice = speechSynthesis.getVoices().find((v) => v.localService && /^en[-_]/i.test(v.lang));
    if (!voice) return;
    this.hush();
    const line = new SpeechSynthesisUtterance(words);
    line.voice = voice;
    line.pitch = 0.66;
    line.rate = 0.89;
    line.volume = 0.65;
    line.onend = () => {
      if (this.voice === line) this.voice = undefined;
    };
    this.voice = line;
    speechSynthesis.speak(line);
  }

  play(kind: 'bell' | 'sizzle' | 'chop' | 'drop' | 'raven' | 'knock') {
    const audio = this.audio;
    if (!this.on || !audio || audio.state !== 'running') return;
    const now = audio.currentTime;
    const gain = audio.createGain();
    let source: OscillatorNode | AudioBufferSourceNode;
    let filter: BiquadFilterNode | undefined;
    let length = 0.22;
    if (kind === 'sizzle' || kind === 'chop') {
      length = kind === 'chop' ? 0.085 : 0.47;
      const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      const noise = audio.createBufferSource();
      noise.buffer = buffer;
      source = noise;
      filter = audio.createBiquadFilter();
      filter.type = kind === 'sizzle' ? 'highpass' : 'lowpass';
      filter.frequency.value = kind === 'sizzle' ? 2600 : 850;
      source.connect(filter).connect(gain);
    } else {
      const tone = audio.createOscillator();
      source = tone;
      tone.type = kind === 'raven' ? 'sawtooth' : kind === 'knock' ? 'triangle' : 'sine';
      length = kind === 'bell' ? 0.58 : kind === 'knock' ? 0.85 : 0.22;
      tone.frequency.setValueAtTime(
        kind === 'bell' ? 698 : kind === 'raven' ? 390 : kind === 'knock' ? 135 : 230,
        now,
      );
      tone.frequency.exponentialRampToValueAtTime(
        kind === 'bell' ? 690 : kind === 'raven' ? 190 : kind === 'knock' ? 43 : 85,
        now + length,
      );
      tone.connect(gain);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + length);
    gain.connect(audio.destination);
    source.start(now);
    source.stop(now + length + 0.015);
    source.onended = () => {
      source.disconnect();
      filter?.disconnect();
      gain.disconnect();
    };
  }
}
