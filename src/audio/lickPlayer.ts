import { ensureAudioUnlocked } from './audioContext';
import { guitarSynth, type PlayableFretNote } from './guitarSynth';
import { getTuningById } from '../theory';
import type { GuitarTechnique, StyleLick } from '../data/styleLicks';

class StyleLickPlayer {
  private timers: number[] = [];
  private playing = false;

  public isPlaying(): boolean {
    return this.playing;
  }

  public stop() {
    this.playing = false;
    for (const id of this.timers) window.clearTimeout(id);
    this.timers = [];
    guitarSynth.stopAll();
  }

  private mapTechniqueToPlayOpts(
    technique: GuitarTechnique | undefined,
    durationSec: number,
    when: number,
  ) {
    return {
      velocity: technique === 'palm-mute' ? 0.78 : 0.85,
      durationSec: Math.max(0.22, durationSec * 1.15),
      when,
      bendSemitones:
        technique === 'bend-full' ? 2 : technique === 'bend-half' ? 1 : 0,
      slideFromSemitones: technique === 'slide' ? -2 : 0,
      palmMute: technique === 'palm-mute',
      legato: technique === 'hammer-on' || technique === 'pull-off',
    };
  }

  public async play(
    lick: StyleLick,
    speedMultiplier = 1.0,
    loop = false,
    onEventActive?: (eventIndex: number, activeNote: PlayableFretNote | null) => void,
    onComplete?: () => void,
  ): Promise<void> {
    this.stop();
    const ctx = await ensureAudioUnlocked();
    if (!ctx || lick.events.length === 0) {
      onComplete?.();
      return;
    }

    this.playing = true;
    const tuning = getTuningById(lick.tuningId);
    const effectiveBpm = Math.max(40, Math.min(240, lick.bpm * speedMultiplier));
    const secPerBeat = 60 / effectiveBpm;

    const schedulePass = () => {
      if (!this.playing) return;
      const startTime = ctx.currentTime + 0.05;
      let maxEndBeat = 0;

      lick.events.forEach((ev, evIdx) => {
        const eventStartSec = ev.beatOffset * secPerBeat;
        const durSec = Math.max(0.18, ev.durationBeats * secPerBeat);
        maxEndBeat = Math.max(maxEndBeat, ev.beatOffset + ev.durationBeats);

        const when = startTime + eventStartSec;
        ev.notes.forEach((n, nIdx) => {
          const midi = tuning.openStringMidi[n.stringIndex] + n.fret;
          const opts = this.mapTechniqueToPlayOpts(n.technique, durSec, when + nIdx * 0.008);
          void guitarSynth.playNote(midi, opts);
        });

        const uiDelayMs = Math.max(0, Math.round((when - ctx.currentTime) * 1000));
        const primary = ev.notes[0];
        const playable: PlayableFretNote | null = primary
          ? {
              midi: tuning.openStringMidi[primary.stringIndex] + primary.fret,
              stringIndex: primary.stringIndex,
              fret: primary.fret,
            }
          : null;

        const tid = window.setTimeout(() => {
          if (this.playing) onEventActive?.(evIdx, playable);
        }, uiDelayMs);
        this.timers.push(tid);
      });

      const passEndMs = Math.round(maxEndBeat * secPerBeat * 1000) + 120;
      const endTid = window.setTimeout(() => {
        if (!this.playing) return;
        if (loop) {
          schedulePass();
        } else {
          this.playing = false;
          onEventActive?.(-1, null);
          onComplete?.();
        }
      }, passEndMs);
      this.timers.push(endTid);
    };

    schedulePass();
  }
}

export const lickPlayer = new StyleLickPlayer();
