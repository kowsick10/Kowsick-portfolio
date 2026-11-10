// Pose definitions for the robot mascot. Arm angles / head tilt live in robot.css
// (keyed by data-pose); this file holds the face, wave flags and speech text.
export const POSES = {
  home: { eyes: 'open', mouth: 'smile', wave: 'r', say: "Hi! I'm Kowsick's assistant 👋" },
  about: { eyes: 'think', mouth: 'flat', say: 'Learning never stops. 🎓' },
  skills: { eyes: 'power', mouth: 'smile', say: 'Powered up! ⚡' },
  experience: { eyes: 'happy', mouth: 'smile', say: 'Real work, real impact. 💼' },
  projects: { eyes: 'star', mouth: 'open', confetti: true, say: 'Look what I built! 🚀' },
  certifications: { eyes: 'open', mouth: 'smile', say: 'Certified and ready. 🏅' },
  theme: { eyes: 'star', mouth: 'open', confetti: true, say: 'New theme unlocked! 🎨' },
  contact: { eyes: 'happy', mouth: 'smile', wave: 'lr', heart: true, say: "Let's talk! ❤️" },
}

// Sections that don't have their own pose borrow a similar one.
const ALIAS = { '': 'home', research: 'about', coding: 'skills', achievements: 'projects' }

export const poseFor = (id) => {
  const key = ALIAS[id] ?? id
  return POSES[key] ? key : 'home'
}

// Poses the robot picks from when you click it.
export const REACTIONS = ['skills', 'projects', 'contact', 'experience', 'about', 'home']

export const TIPS = [
  'Try Ctrl + K to search the portfolio.',
  'Tap the glowing orb to change the colour theme.',
  'Open a project card for the full details.',
  'Psst… my R button does nothing. Yet.',
  'Scroll down, I react to every section!',
]
