import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { about, profile } from '../data'
import Counter from './Counter'
import { GithubIcon, SocialIcon } from './icons'
import HeroOrb from './HeroOrb'

const techLogos = {
  'React.js': `${import.meta.env.BASE_URL}tech/react.svg`,
  'Node.js': `${import.meta.env.BASE_URL}tech/nodejs.svg`,
  Java: `${import.meta.env.BASE_URL}tech/java.svg`,
  Python: `${import.meta.env.BASE_URL}tech/python.svg`,
  'SAP ABAP': `${import.meta.env.BASE_URL}tech/sap.svg`,
  MySQL: `${import.meta.env.BASE_URL}tech/mysql.svg`,
  'Tailwind CSS': `${import.meta.env.BASE_URL}tech/tailwindcss.svg`,
}

const heroSocials = ['linkedin', 'github', 'leetcode', 'email']

const terminalLines = [
  ['who am i', profile.name],
  ['cat role.txt', profile.roles[0]],
  ['cat stack.txt', profile.heroSkills.join(' · ')],
  ['pwd', profile.location],
]

export default function Hero() {
  const reduce = useReducedMotion()
  const item = (i) => ({
    initial: reduce ? false : { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: 0.2 + i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  })
  const [firstName] = profile.name.split(' ')

  return (
    <section id="home" className="hero relative isolate min-h-screen overflow-hidden">
      <div className="hero-inner relative mx-auto flex min-h-screen w-full max-w-[1440px] items-center px-5 pb-16 pt-28 sm:px-8 lg:px-12 xl:px-[6%]">
        <div className="hero-copy relative z-10 min-w-0">
          <motion.p {...item(0)} className="section-tag mb-5" aria-hidden="true">
            <span className="section-tag__num">01</span>
            <span>//SECTION_01</span>
          </motion.p>
          <motion.h1 {...item(0)} className="font-display text-fg" aria-label={`Hello All, I'm ${profile.name}`}>
            <span className="hero-title block font-extrabold" aria-hidden="true">
              Hello All,
              <br />
              I’m <span className="hero-accent">{firstName}<span className="hero-caret">_</span></span>
            </span>
          </motion.h1>

          <motion.p {...item(1)} className="hero-role mt-3 font-display text-fg">
            {profile.roles[0]}
          </motion.p>

          <motion.p {...item(2)} className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {profile.intro}
          </motion.p>

          <motion.ul {...item(3)} className="mt-8 flex max-w-2xl flex-wrap gap-3" aria-label="Technologies">
            {profile.heroSkills.map((skill) => (
              <li key={skill}>
                <span className="hero-tech">
                  {skill === 'GitHub' ? (
                    <GithubIcon className="h-5 w-5 text-fg" />
                  ) : techLogos[skill] ? (
                    <img src={techLogos[skill]} alt="" width="20" height="20" className="h-5 w-5 object-contain" />
                  ) : null}
                  {skill}
                </span>
              </li>
            ))}
          </motion.ul>

          <motion.div {...item(4)} className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4">
            <a href="#projects" className="hero-cta">
              [ View My Projects ] <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a href="#contact" className="hero-link">
              Contact Me <ArrowRight className="h-5 w-5 text-a1" aria-hidden="true" />
            </a>
          </motion.div>

          <motion.dl {...item(4.5)} className="hero-stats">
            {about.stats.slice(0, 3).map((s) => (
              <div key={s.label}>
                <dd className="hero-stats__value"><Counter to={s.value} suffix={s.suffix} /></dd>
                <dt className="hero-stats__label">{s.label}</dt>
              </div>
            ))}
          </motion.dl>

          <motion.ul {...item(5)} className="mt-12 flex gap-4" aria-label="Social links">
            {profile.socials.filter((s) => heroSocials.includes(s.key)).map((social) => (
              <li key={social.key}>
                <a
                  href={social.url}
                  target={social.key === 'email' ? undefined : '_blank'}
                  rel={social.key === 'email' ? undefined : 'noopener noreferrer'}
                  className="hero-social"
                  aria-label={social.label}
                >
                  <SocialIcon name={social.key} className="h-6 w-6" />
                </a>
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.div {...item(3)} className="hero-terminal" aria-hidden="true">
          <div className="hero-terminal__bar">
            <span /><span /><span />
            <em>kowsick@portfolio: ~</em>
          </div>
          <div className="hero-terminal__body">
            {terminalLines.map(([cmd, out]) => (
              <p key={cmd}>
                <span className="t-dim">$ </span>{cmd}
                <span className="t-out block">{out}</span>
              </p>
            ))}
            <p><span className="t-dim">$ </span><span className="hero-caret">█</span></p>
          </div>
        </motion.div>
      </div>

      <HeroOrb />

      <a href="#about" aria-label="Scroll to about section" className="absolute bottom-3 left-1/2 z-10 hidden -translate-x-1/2 p-3 text-muted transition hover:text-fg lg:block">
        <ArrowDown className="h-5 w-5 animate-bounce" />
      </a>
    </section>
  )
}
