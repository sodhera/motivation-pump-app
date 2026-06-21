import type { AudioSource } from 'expo-audio';
import type { Profile } from './storage';

// A single beat of the monologue: a line of text held on screen for `hold` ms.
export type Line = { text: string; hold: number };

export type Clip = {
  id: string;
  title: string;
  // Optional pre-recorded audio. Drop an mp3 in assets/audio and wire the
  // require() here. When absent, the timed read-along carries the ritual.
  audio?: AudioSource;
  lines: Line[];
};

// Placeholders, resolved per-user at runtime:
//   {name}    -> profile.name
//   {goal}    -> a rotating goal from profile.goals
//   {mission} -> profile.mission
const RAW_CLIPS: Clip[] = [
  {
    id: 'war',
    title: 'Before The Whistle',
    // audio: require('../assets/audio/war.mp3'),
    lines: [
      { text: 'Phone down.', hold: 2200 },
      { text: 'Eyes up, {name}.', hold: 2600 },
      { text: 'The world is still asleep.', hold: 2800 },
      { text: 'But not you. Not today.', hold: 3000 },
      { text: 'You know why you set that alarm.', hold: 3000 },
      { text: '{goal}', hold: 3600 },
      { text: 'That does not happen by accident.', hold: 3000 },
      { text: 'It happens because YOU decide it does.', hold: 3400 },
      { text: 'Today there is one battle.', hold: 2800 },
      { text: '{mission}', hold: 4000 },
      { text: 'Nobody is coming to do it for you.', hold: 3000 },
      { text: 'And nobody could do it like you.', hold: 3200 },
      { text: 'So get up.', hold: 2000 },
      { text: 'Move with intent.', hold: 2400 },
      { text: 'Make today afraid of you.', hold: 3200 },
      { text: 'Now GO.', hold: 2600 },
    ],
  },
  {
    id: 'comeback',
    title: 'The Comeback',
    // audio: require('../assets/audio/comeback.mp3'),
    lines: [
      { text: 'Breathe, {name}.', hold: 2600 },
      { text: 'Yesterday is gone.', hold: 2600 },
      { text: 'Whatever it cost you — it is paid.', hold: 3200 },
      { text: 'This morning is brand new.', hold: 2800 },
      { text: 'And you are still here.', hold: 2800 },
      { text: 'Still standing. Still fighting.', hold: 3000 },
      { text: 'Remember what you are chasing.', hold: 3000 },
      { text: '{goal}', hold: 3600 },
      { text: 'It is closer than you think.', hold: 3000 },
      { text: 'One honest day at a time.', hold: 3000 },
      { text: 'And it starts with this:', hold: 2600 },
      { text: '{mission}', hold: 4000 },
      { text: 'Small. Sharp. Done.', hold: 2800 },
      { text: 'You do not need to feel ready.', hold: 3000 },
      { text: 'You just need to begin.', hold: 3000 },
      { text: 'Begin now.', hold: 2600 },
    ],
  },
  {
    id: 'grind',
    title: 'Quiet Work',
    // audio: require('../assets/audio/grind.mp3'),
    lines: [
      { text: 'No noise this morning, {name}.', hold: 3000 },
      { text: 'Just you and the work.', hold: 2800 },
      { text: 'The kind nobody claps for.', hold: 3000 },
      { text: 'The reps that build the empire.', hold: 3200 },
      { text: 'You said you wanted this:', hold: 2800 },
      { text: '{goal}', hold: 3600 },
      { text: 'Wanting is easy. Doing is rare.', hold: 3200 },
      { text: 'Be rare today.', hold: 2600 },
      { text: 'Your one thing:', hold: 2400 },
      { text: '{mission}', hold: 4000 },
      { text: 'Attack it before the world wakes.', hold: 3200 },
      { text: 'Protect this hour. It is yours.', hold: 3200 },
      { text: 'Discipline now. Freedom later.', hold: 3200 },
      { text: 'Let’s build.', hold: 2600 },
    ],
  },
];

// Pick a clip for the given date so the same day always shows the same
// monologue, but mornings rotate through the library.
export function clipForDate(d = new Date()): Clip {
  const dayIndex = Math.floor(d.getTime() / (1000 * 60 * 60 * 24));
  return RAW_CLIPS[dayIndex % RAW_CLIPS.length];
}

export function clipById(id: string): Clip | undefined {
  return RAW_CLIPS.find((c) => c.id === id);
}

export const allClips = RAW_CLIPS;

// Resolves placeholders against the user's profile. Goals rotate so repeated
// {goal} beats surface different reasons-why across the monologue.
export function personalizeLines(clip: Clip, profile: Profile): Line[] {
  const name = profile.name.trim() || 'champion';
  const goals = profile.goals.filter((g) => g.trim().length > 0);
  const mission = profile.mission.trim() || 'Win the first hour of your day.';
  let goalCursor = 0;

  return clip.lines.map((line) => {
    let text = line.text.replace(/\{name\}/g, name).replace(/\{mission\}/g, mission);
    if (text.includes('{goal}')) {
      const goal = goals.length > 0 ? goals[goalCursor % goals.length] : 'The life you are building.';
      goalCursor += 1;
      text = text.replace(/\{goal\}/g, goal);
    }
    return { text, hold: line.hold };
  });
}

export function clipDurationMs(lines: Line[]): number {
  return lines.reduce((sum, l) => sum + l.hold, 0);
}
