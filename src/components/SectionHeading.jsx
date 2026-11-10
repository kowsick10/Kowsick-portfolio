import Reveal from './Reveal'

// Page order of the sections, used for the terminal-style "//SECTION_0N" labels.
const order = [
  'About me',
  'Experience',
  'Featured projects',
  'Research & publication',
  'Skills',
  'Competitive programming',
  'Achievements & leadership',
  'Certifications',
  "Let's work together",
]

const pad = (n) => String(n).padStart(2, '0')

export default function SectionHeading({ title, subtitle }) {
  const index = order.indexOf(title) + 2 // section 01 is the hero
  return (
    <Reveal className="mb-12 max-w-3xl">
      <p className="section-tag" aria-hidden="true">
        <span className="section-tag__num">{pad(index)}</span>
        <span>{`//SECTION_${pad(index)}`}</span>
      </p>
      <h2 className="section-title font-display">
        {title}<span className="section-title__dot">.</span>
      </h2>
      {subtitle && <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{`> ${subtitle}`}</p>}
    </Reveal>
  )
}
