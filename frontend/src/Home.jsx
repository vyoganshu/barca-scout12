import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowUpRight,
  ArrowRight,
  ScanSearch,
  ArrowLeftRight,
  Vote,
  ChevronLeft,
  ChevronRight,
  MapPin
} from 'lucide-react'

import stadium from './images/campnou.jpg'

// =========================================
// LOCAL IMAGE ASSETS
// =========================================

const images = import.meta.glob('./images/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default'
})

const image = name => images[`./images/${name}`]

// =========================================
// LEGENDS DATA
// =========================================

const legends = [
  {
    name: 'Lionel Messi',
    file: 'messi2.jpg',
    number: '10',
    position: 'Forward',
    description: 'The extraordinary became ordinary.'
  },
  {
    name: 'Luis Suárez',
    file: 'suarez.jpg',
    number: '9',
    position: 'Striker',
    description: 'Relentless instinct. Ruthless finishing.'
  },
  {
    name: 'Neymar Jr.',
    file: 'neymar2.jpg',
    number: '11',
    position: 'Forward',
    description: 'Football with imagination and flair.'
  },
  {
    name: 'Andrés Iniesta',
    file: 'iniesta.jpg',
    number: '8',
    position: 'Midfielder',
    description: 'Elegance in every touch.'
  },
  {
    name: 'Carles Puyol',
    file: 'puyol.jpg',
    number: '5',
    position: 'Defender',
    description: 'The heart of the Blaugrana defence.'
  },
  {
    name: 'Sergi Roberto',
    file: 'roberto.jpg',
    number: '20',
    position: 'Midfielder',
    description: 'Forever part of the Remontada.'
  },
  {
    name: 'Johan Cruyff',
    file: 'cruyff.jpg',
    number: '14',
    position: 'Forward',
    description: 'The architect of a football philosophy.'
  },
  {
    name: 'Sergio Busquets',
    file: 'busquets2.jpg',
    number: '16',
    position: 'Midfielder',
    description: 'Making the complicated look simple.'
  },
  {
    name: 'Gerard Piqué',
    file: 'pique.jpg',
    number: '3',
    position: 'Defender',
    description: 'Composure at the back.'
  },
  {
    name: 'Xavi Hernández',
    file: 'xavi2.jpg',
    number: '6',
    position: 'Midfielder',
    description: 'The rhythm of Barcelona football.'
  },
  {
    name: 'Ivan Rakitić',
    file: 'rakitic.jpg',
    number: '4',
    position: 'Midfielder',
    description: 'The balance behind the brilliance.'
  },
  {
    name: 'David Villa',
    file: 'villa.jpg',
    number: '7',
    position: 'Forward',
    description: 'Precision when it mattered most.'
  }
]

// =========================================
// ORIGINAL ACHIEVEMENT DATA
// =========================================

const achievements = [
  ['Sextuple', 1, 'sextuple2.jpg'],
  ['La Liga titles', 27, 'laliga.jpg'],
  ['Copa del Rey', 31, 'cdr2.jpg'],
  ['Champions League', 5, 'ucl2.jpg']
]

// =========================================
// SCOUTING MODULES
// =========================================

const modules = [
  {
    to: '/view-players',
    Icon: ScanSearch,
    title: 'Discover players',
    description: 'Find talent that fits the Barcelona philosophy.',
    category: 'Player scouting'
  },
  {
    to: '/compare',
    Icon: ArrowLeftRight,
    title: 'Head to head',
    description: 'Compare performances through statistical analysis.',
    category: 'Analytics'
  },
  {
    to: '/vote',
    Icon: Vote,
    title: 'Who fits Barça?',
    description: 'Make your choice for the next signing.',
    category: 'Community'
  }
]

// =========================================
// INTERACTIVE LEGENDS COMPONENT
// =========================================

function HallOfLegends() {
  const [active, setActive] = useState(0)
  const thumbnailRefs = useRef([])

  const player = legends[active]

  function selectPlayer(index) {
    const nextIndex =
      (index + legends.length) % legends.length

    setActive(nextIndex)

    const thumbnail = thumbnailRefs.current[nextIndex]

    if (thumbnail) {
      const track = thumbnail.parentElement

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      track.scrollTo({
        left:
          thumbnail.offsetLeft -
          track.clientWidth / 2 +
          thumbnail.clientWidth / 2,
        behavior: reducedMotion ? 'instant' : 'smooth'
      })
    }
  }

  function handleKeyboard(event) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      selectPlayer(active + 1)
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      selectPlayer(active - 1)
    }
  }

  return (
    <section
      className="scout-section legends-section"
      aria-labelledby="legends-heading"
    >

      {/* Gallery header */}

      <div className="scout-section-heading">

        <div>
          <p className="scout-overline">The heritage</p>

          <h2 id="legends-heading">
            Hall of Legends.
          </h2>
        </div>

        <div className="legend-controls">

          <span className="legend-counter">
            {String(active + 1).padStart(2, '0')}
            <span> / </span>
            {String(legends.length).padStart(2, '0')}
          </span>

          <button
            type="button"
            className="scout-icon-button"
            onClick={() => selectPlayer(active - 1)}
            aria-label="Previous legend"
          >
            <ChevronLeft size={21} />
          </button>

          <button
            type="button"
            className="scout-icon-button"
            onClick={() => selectPlayer(active + 1)}
            aria-label="Next legend"
          >
            <ChevronRight size={21} />
          </button>

        </div>

      </div>

      {/* Featured player */}

      <div
        className="legend-stage"
        tabIndex={0}
        onKeyDown={handleKeyboard}
        aria-label="Featured legends gallery. Use left and right arrow keys to change player."
      >

        <div className="legend-stage-content" key={player.name}>

          <div
            className="legend-watermark"
            aria-hidden="true"
          >
            {player.number}
          </div>

          <img
            src={image(player.file)}
            alt={player.name}
            className="legend-feature-image"
          />

          <div className="legend-image-overlay" />

          <div className="legend-feature-copy">

            <p className="legend-feature-label">
              BLAUGRANA LEGENDS
            </p>

            <h3>{player.name}</h3>

            <div className="legend-player-meta">

              <span className="legend-shirt-number">
                #{player.number}
              </span>

              <span className="legend-meta-divider" />

              <span>{player.position}</span>

            </div>

            <p className="legend-description">
              {player.description}
            </p>

          </div>

        </div>

        <span className="legend-stage-caption">
          FC BARCELONA
        </span>

      </div>

      {/* Thumbnail selection */}

      <div className="legend-thumbnail-track">

        {legends.map((item, index) => (

          <button
            key={item.name}
            ref={element => {
              thumbnailRefs.current[index] = element
            }}
            type="button"
            className={
              `legend-thumbnail ${
                active === index ? 'is-active' : ''
              }`
            }
            onClick={() => selectPlayer(index)}
            aria-label={`Feature ${item.name}`}
            aria-pressed={active === index}
          >

            <img
              src={image(item.file)}
              alt=""
              loading="lazy"
            />

            <span>{item.name}</span>

          </button>

        ))}

      </div>

      <p
        className="scout-sr-only"
        aria-live="polite"
      >
        Featured player: {player.name}
      </p>

    </section>
  )
}

// =========================================
// HOMEPAGE
// =========================================

export default function Home() {
  return (
    <div className="scout-home">

      {/* Page header */}

      <header className="scout-top">

        <div className="scout-breadcrumb">
          <span>Barça Scout</span>
          <ChevronRight size={14} />
          <strong>Overview</strong>
        </div>

        <span className="scout-header-note">
          Football intelligence
        </span>

      </header>

      {/* Stadium hero */}

      <section className="scout-hero">

        <img
          className="scout-stadium"
          src={stadium}
          alt="Camp Nou stadium"
          fetchPriority="high"
        />

        <div className="scout-hero-copy">

          <p className="scout-kicker">
            MORE THAN FOOTBALL
          </p>

          <h1>
            SCOUT THE
            <br />
            NEXT <em>LEGEND.</em>
          </h1>

          <p className="scout-hero-description">
            Discover emerging talent. Explore the numbers.
            Find the players who fit our football.
          </p>

          <div className="scout-hero-actions">

            <Link
              className="scout-btn"
              to="/view-players"
            >
              Start scouting
              <ArrowUpRight size={18} strokeWidth={2} />
            </Link>

            <Link
              className="scout-btn scout-btn-secondary"
              to="/compare"
            >
              Compare players
              <ArrowRight size={17} />
            </Link>

          </div>

        </div>

        <div className="scout-stadium-caption">

          <MapPin size={17} strokeWidth={1.75} />

          <div>
            <strong>Camp Nou</strong>
            <span>Barcelona, Spain</span>
          </div>

        </div>

      </section>

      {/* Scouting tools */}

      <section className="scout-section">

        <div className="scout-section-heading">

          <h2>Your scouting ground.</h2>

        </div>

        <div className="scout-modules">

          {modules.map((module, index) => {

            const {
              to,
              Icon,
              title,
              description,
              category
            } = module

            return (

              <Link
                key={to}
                to={to}
                className={
                  `scout-module scout-glass ${
                    index === 0 ? 'module-featured' : ''
                  }`
                }
              >

                <div className="module-top">

                  <div className="module-icon">
                    <Icon size={23} strokeWidth={1.75} />
                  </div>

                  <ArrowUpRight
                    className="scout-module-arrow"
                    size={19}
                    strokeWidth={1.75}
                  />

                </div>

                <div className="module-content">

                  <span className="module-category">
                    {category}
                  </span>

                  <h3>{title}</h3>
                  <p>{description}</p>

                </div>

              </Link>

            )
          })}

        </div>

      </section>

      {/* Interactive legends */}

      <HallOfLegends />

      {/* Achievements */}

      <section className="scout-section">

        <div className="scout-section-heading">

          <div>
            <p className="scout-overline">The legacy</p>
            <h2>A history of winning.</h2>
          </div>

        </div>

        <div className="scout-trophies">

          {achievements.map(([name, count, file]) => (

            <article
              className="scout-trophy scout-glass"
              key={name}
            >

              <img
                src={image(file)}
                alt={name}
                loading="lazy"
              />

              <div className="scout-trophy-content">
                <strong>{count}</strong>
                <h3>{name}</h3>
              </div>

            </article>

          ))}

        </div>

        <p className="scout-muted achievement-note">
          Achievement totals reflect the original project dataset.
        </p>

      </section>

      {/* Footer */}

      <footer className="scout-footer">

        <div>
          <strong>BARÇA SCOUT.</strong>
          <p>Independent fan project.</p>
        </div>

        <span>Més que un club.</span>

      </footer>

    </div>
  )
}