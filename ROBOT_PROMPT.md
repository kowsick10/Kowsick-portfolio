# Robot mascot: prompt for Claude Code

Paste the block below into Claude Code (attach the robot reference image).

```text
Add an interactive robot mascot to my existing portfolio (React 18 + Vite + Tailwind
+ framer-motion, project root: Kowsick-portfolio). Keep every existing feature
working. Reference image attached: an orange toy robot with a black visor face
showing glowing cyan eyes and smile, white ear-pod, black neck, a round red "R"
button on the chest, six orange legs with shield "H" badges, and glowing cyan
LED hands.

GOAL
The robot feels alive. It reacts to whichever section is active (via
src/hooks/useActiveSection.js and when nav links are clicked), changing pose,
facial expression, animation and a short speech bubble.

BUILD
1. Create src/components/RobotMascot.jsx, redrawn as inline SVG in separate
   groups so they animate independently: head, visor + eyes + mouth, ear-pod,
   body, chest "R" button, left arm + hand, right arm + hand, six legs, glow.
   Use the reference colours: orange #F97316 / #EA580C, black #0B0F14, white
   #F8FAFC, cyan glow #22D3EE. Do not embed the photo; draw it.
2. Drive it with a state map in src/robotStates.js, one entry per section id
   (home, about, skills, experience, projects, certifications, contact; fall
   back to home for the rest):
   - home: wave one arm, blink, smile, bubble "Hi, I'm Kowsick's assistant!"
   - about (education): head tilt, thinking eyes (looking up-right), one hand
     to chin, bubble "Learning never stops."
   - skills: power-up pose, both hands raised, hand LEDs glow and pulse,
     eyes become bright bars, bubble "Powered up! ⚡"
   - experience: confident stance, chest out, thumbs-up arm, bubble
     "Real work, real impact."
   - projects: excited jump with squash and stretch, arms up, star-eyes,
     little confetti burst, bubble "Look what I built! 🚀"
   - certifications: proud pose, a small badge pulse on the chest
   - contact: friendly two-hand wave, happy closed-arc eyes, heart pop,
     bubble "Let's talk! ❤️"
3. Transitions between poses: smooth framer-motion springs on each part (arms
   rotate from shoulder pivots, head tilt, body bob, legs shuffle). Add idle
   loops always on: breathing, random blink every 2-5s, tiny leg shuffle, hand
   LED shimmer. Eyes follow the mouse cursor slightly (limit to a few px).
4. Placement: a fixed bottom-right widget (about 140px mobile, 200px desktop),
   z-index below the navbar and the modal, above the page. Include a speech
   bubble styled to match the site's terminal theme (monospace, accent
   border, "> " prefix). Clicking the robot makes it do a random fun reaction
   and shows a quick tip. Add a small close/minimise toggle remembered in
   localStorage (wrap storage in try/catch).
5. Mount it once in src/App.jsx. Do not break the preloader, custom cursor,
   command palette, or the theme orb. Avoid overlapping the hero orb on
   tablet/mobile (move or shrink as needed).
6. Accessibility and performance: aria-hidden on the SVG, role="status"
   with aria-live="polite" for the bubble text only, respect
   prefers-reduced-motion (static pose changes only, no loops), hide on very
   small screens if it covers content, lazy-load the component, no new heavy
   dependencies. Use CSS variables from index.css so it works in light and dark.
7. Verify: run the build, then check 375px, 820px and 1440px screenshots for
   overflow or overlap, and scroll through every section to confirm the pose
   changes. Report what you could not verify.

OPTIONAL UPGRADE (only if I provide a rigged .glb robot): replace the SVG with
a React Three Fiber model and map the same state names to animation clips.
```
