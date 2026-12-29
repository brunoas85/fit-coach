import { Platform, Vibration } from 'react-native';

let audio: AudioContext | null = null;

/** El navegador solo deja sonar si el audio se habilitó con un toque: llamarla al empezar. */
export function enableBeep(): void {
  if (Platform.OS !== 'web' || typeof AudioContext === 'undefined') return;
  audio ??= new AudioContext();
  audio.resume().catch(() => {});
}

/** Aviso de cambio de paso: vibra y, en la web, también suena (iPhone no vibra desde el navegador). */
export function signalStepChange(): void {
  Vibration.vibrate([0, 300, 150, 300]);
  if (!audio) return;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  volume.gain.value = 0.2;
  oscillator.frequency.value = 880;
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + 0.4);
}
