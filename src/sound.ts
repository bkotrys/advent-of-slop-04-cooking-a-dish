export class KitchenSound {
  private audio?: AudioContext;
  on = false;

  async toggle() {
    if (!this.on) {
      this.audio ??= new AudioContext();
      await this.audio.resume();
    }
    this.on = !this.on;
    if (this.on) this.play('bell');
  }

  play(kind: 'bell' | 'sizzle' | 'chop' | 'drop') {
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
      tone.type = 'sine';
      length = kind === 'bell' ? 0.58 : 0.22;
      tone.frequency.setValueAtTime(kind === 'bell' ? 698 : 230, now);
      tone.frequency.exponentialRampToValueAtTime(kind === 'bell' ? 690 : 85, now + length);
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
