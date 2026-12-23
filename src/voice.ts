import lines from './lines.json';
type Done = () => void;
export interface Voice {
  speak(index: number, repeats?: number, done?: Done): void;
  stop(): void;
}
const browser: Voice = {
  stop() {
    window.speechSynthesis?.cancel();
  },
  speak(index, count = 1, done) {
    if (!window.speechSynthesis) {
      done?.();
      return;
    }
    for (let i = 0; i < count; i++) {
      const phrase = new SpeechSynthesisUtterance(lines[index]);
      phrase.lang = 'pt-BR';

      if (i === count - 1 && done) phrase.onend = phrase.onerror = done;
      speechSynthesis.speak(phrase);
    }
  },
};
let audio: HTMLAudioElement | undefined;
function start(name: string) {
  voice.stop();
  audio = new Audio(import.meta.env.BASE_URL + 'audio/' + name + '.mp3');
  return audio;
}
export function effect(name: 'spin' | 'clock' | 'applause') {
  const clip = start(name);
  clip.loop = name === 'clock';
  clip.volume = clip.loop ? 0.28 : 0.45;
  void clip.play().catch(() => {});
}
export const voice: Voice = {
  stop() {
    audio?.pause();
    audio = undefined;
    browser.stop();
  },
  speak(index, count = 1, done) {
    const clip = start(String(index));
    const finish = () => {
      if (audio === clip) {
        audio = undefined;
        done?.();
      }
    };
    const play = () =>
      clip.play().catch(() => {
        if (audio === clip) browser.speak(index, count, finish);
      });
    clip.onended = () => {
      if (audio === clip) {
        if (--count > 0) play();
        else finish();
      }
    };
    void play();
  },
};
