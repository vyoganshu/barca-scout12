import { useState, useMemo, useEffect, useRef } from 'react'

import {
  Search,
  X,
  ChevronRight,
  ChevronDown,
  ArrowDownUp,
  ScanSearch,
  UsersRound,
  Target,
  Layers3,
  Info,
  LoaderCircle,
  Eye,
  SearchX
} from 'lucide-react'

import { players } from './players'
import './ViewPlayers.css'


// =========================================
// FILTER OPTIONS
// =========================================

const positions = [
  { value: 'ALL', label: 'All players' },
  { value: 'FW', label: 'Forwards' },
  { value: 'MF', label: 'Midfielders' }
]

const sortOptions = [
  { value: 'fit-desc', label: 'Highest Barça fit' },
  { value: 'fit-asc', label: 'Lowest Barça fit' },
  { value: 'name', label: 'Name: A–Z' },
  { value: 'age-asc', label: 'Youngest first' },
  { value: 'age-desc', label: 'Oldest first' }
]

const positionLabels = {
  FW: 'Forward',
  MF: 'Midfielder'
}


// =========================================
// HELPERS
// =========================================

function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function getInitials(name) {
  const parts = name.trim().split(/\s+/)

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }

  return (
    parts[0][0] + parts[parts.length - 1][0]
  ).toUpperCase()
}


// =========================================
// PREDICTION COMPONENT
// =========================================

function PredictionCell({
  player,
  revealed,
  loading,
  onReveal
}) {
  const probability = player.Barca_Probability * 100

  if (revealed) {
    return (
      <div className="vp-prediction-result">

        <div className="vp-prediction-top">
          <span>Barça fit</span>

          <strong>
            {probability.toFixed(1)}%
          </strong>
        </div>

        <div
          className="vp-probability-track"
          role="progressbar"
          aria-label={`${player.Player} model probability`}
          aria-valuenow={probability}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="vp-probability-fill"
            style={{
              '--probability': `${probability}%`
            }}
          />
        </div>

      </div>
    )
  }

  return (
    <button
      type="button"
      className="vp-reveal-button"
      onClick={onReveal}
      disabled={loading}
      aria-label={`Reveal prediction for ${player.Player}`}
      aria-busy={loading}
    >

      {loading ? (
        <>
          <LoaderCircle
            size={16}
            className="vp-spinner"
          />

          <span>Revealing...</span>
        </>
      ) : (
        <>
          <Eye size={16} strokeWidth={1.75} />

          <span>Reveal prediction</span>
        </>
      )}

    </button>
  )
}


// =========================================
// MAIN PAGE
// =========================================

export default function ViewPlayers() {

  const [search, setSearch] = useState('')
  const [position, setPosition] = useState('ALL')
  const [sort, setSort] = useState('fit-desc')

  const [visibleCount, setVisibleCount] = useState(10)

  const [shownPrediction, setShownPrediction] = useState({})
  const [loadingPrediction, setLoadingPrediction] = useState({})

  const timers = useRef({})


  // =========================================
  // CLEAN UP PREDICTION TIMERS
  // =========================================

  useEffect(() => {
    const activeTimers = timers.current

    return () => {
      Object.values(activeTimers).forEach(clearTimeout)
    }
  }, [])


  // =========================================
  // DATASET SUMMARY
  // =========================================

  const totalPlayers = players.length

  const totalForwards = players.filter(
    player => player.Pos === 'FW'
  ).length

  const totalMidfielders = players.filter(
    player => player.Pos === 'MF'
  ).length

  const revealedCount = Object.values(
    shownPrediction
  ).filter(Boolean).length


  // =========================================
  // SEARCH, FILTER AND SORT
  // =========================================

  const filteredPlayers = useMemo(() => {

    const query = normalizeText(search.trim())

    const filtered = players.filter(player => {

      const matchesSearch =
        normalizeText(player.Player).includes(query) ||
        normalizeText(player.Squad).includes(query)

      const matchesPosition =
        position === 'ALL' ||
        player.Pos === position

      return matchesSearch && matchesPosition
    })

    return filtered.sort((a, b) => {

      switch (sort) {

        case 'fit-asc':
          return a.Barca_Probability - b.Barca_Probability

        case 'name':
          return a.Player.localeCompare(b.Player)

        case 'age-asc':
          return a.Age - b.Age

        case 'age-desc':
          return b.Age - a.Age

        case 'fit-desc':
        default:
          return b.Barca_Probability - a.Barca_Probability

      }

    })

  }, [search, position, sort])


  const visiblePlayers = filteredPlayers.slice(
    0,
    visibleCount
  )


  // =========================================
  // PREDICTION REVEAL
  // =========================================

  function handlePredictionClick(player) {

    const key = player.Player

    if (
      shownPrediction[key] ||
      timers.current[key]
    ) {
      return
    }

    setLoadingPrediction(previous => ({
      ...previous,
      [key]: true
    }))

    // Preserve the original simulated reveal delay.
    // This does not run a new model inference.

    timers.current[key] = setTimeout(() => {

      setLoadingPrediction(previous => ({
        ...previous,
        [key]: false
      }))

      setShownPrediction(previous => ({
        ...previous,
        [key]: true
      }))

      delete timers.current[key]

    }, 1400)

  }


  // =========================================
  // FILTER HANDLERS
  // =========================================

  function handleSearch(value) {
    setSearch(value)
    setVisibleCount(10)
  }

  function handlePosition(value) {
    setPosition(value)
    setVisibleCount(10)
  }

  function handleSort(value) {
    setSort(value)
    setVisibleCount(10)
  }

  function resetFilters() {
    setSearch('')
    setPosition('ALL')
    setSort('fit-desc')
    setVisibleCount(10)
  }

  const hasFilters =
    search !== '' ||
    position !== 'ALL' ||
    sort !== 'fit-desc'


  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="vp-page">

      {/* Breadcrumb */}

      <header className="scout-top">

        <div className="scout-breadcrumb">
          <span>Barça Scout</span>

          <ChevronRight size={14} />

          <strong>Discover players</strong>
        </div>

        <span className="scout-header-note">
          Football intelligence
        </span>

      </header>


      {/* Page introduction */}

      <section className="vp-intro">

        <div className="vp-intro-content">

          <div className="vp-intro-label">
            <ScanSearch size={16} strokeWidth={1.75} />
            Player scouting
          </div>

          <h1>
            Discover <em>talent.</em>
          </h1>

          <p>
            Explore the scouting database and discover
            how each player fits the Blaugrana philosophy.
          </p>

        </div>

        <div
          className="vp-intro-art"
          aria-hidden="true"
        >

          <svg
            viewBox="0 0 320 220"
            fill="none"
          >
            <g
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <rect
                x="24"
                y="20"
                width="272"
                height="180"
                rx="4"
              />

              <path d="M160 20V200" />

              <circle
                cx="160"
                cy="110"
                r="36"
              />

              <circle
                cx="160"
                cy="110"
                r="2"
                fill="currentColor"
              />

              <path d="M24 57H72V163H24" />

              <path d="M296 57H248V163H296" />

              <path d="M24 88H43V132H24" />

              <path d="M296 88H277V132H296" />

              <path d="M72 85Q110 110 72 135" />

              <path d="M248 85Q210 110 248 135" />

            </g>

            <g fill="#edbb00">

              <circle cx="98" cy="65" r="5" />
              <circle cx="98" cy="155" r="5" />
              <circle cx="160" cy="110" r="5" />
              <circle cx="222" cy="65" r="5" />
              <circle cx="222" cy="155" r="5" />

            </g>

            <g
              stroke="#edbb00"
              strokeWidth="1"
              strokeDasharray="5 6"
              opacity=".6"
            >
              <path d="M98 65L160 110L222 65" />

              <path d="M98 155L160 110L222 155" />
            </g>

          </svg>

        </div>

      </section>


      {/* Dataset overview */}

      <section
        className="vp-overview scout-glass"
        aria-label="Dataset overview"
      >

        <div className="vp-stat">

          <div className="vp-stat-icon">
            <UsersRound size={22} strokeWidth={1.75} />
          </div>

          <div>
            <span>Total players</span>
            <strong>{totalPlayers}</strong>
          </div>

        </div>

        <div className="vp-stat">

          <div className="vp-stat-icon">
            <Layers3 size={22} strokeWidth={1.75} />
          </div>

          <div>
            <span>Forwards</span>
            <strong>{totalForwards}</strong>
          </div>

        </div>

        <div className="vp-stat">

          <div className="vp-stat-icon">
            <Layers3 size={22} strokeWidth={1.75} />
          </div>

          <div>
            <span>Midfielders</span>
            <strong>{totalMidfielders}</strong>
          </div>

        </div>

        <div className="vp-stat">

          <div className="vp-stat-icon">
            <Target size={22} strokeWidth={1.75} />
          </div>

          <div>
            <span>Predictions revealed</span>

            <strong>
              {revealedCount}

              <small> / {totalPlayers}</small>
            </strong>
          </div>

        </div>

      </section>


      {/* Database */}

      <section className="vp-database">

        <div className="vp-section-header">

          <div>

            <h2>Scouting database</h2>

            <p>
              Find, filter and analyse player suitability.
            </p>

          </div>

          <span className="vp-result-count">
            {filteredPlayers.length} players
          </span>

        </div>


        {/* Search and filter controls */}

        <div className="vp-toolbar">

          <div className="vp-search">

            <Search size={19} strokeWidth={1.75} />

            <input
              type="search"
              value={search}
              onChange={event =>
                handleSearch(event.target.value)
              }
              placeholder="Search players or clubs..."
              aria-label="Search players or clubs"
            />

            {search && (

              <button
                type="button"
                className="vp-clear-search"
                onClick={() => handleSearch('')}
                aria-label="Clear search"
              >
                <X size={17} />
              </button>

            )}

          </div>


          <div className="vp-position-filter">

            {positions.map(item => (

              <button
                key={item.value}
                type="button"
                className={
                  position === item.value
                    ? 'is-active'
                    : ''
                }
                onClick={() =>
                  handlePosition(item.value)
                }
                aria-pressed={position === item.value}
              >
                {item.label}
              </button>

            ))}

          </div>


          <div className="vp-sort">

            <ArrowDownUp
              size={17}
              strokeWidth={1.75}
            />

            <select
              value={sort}
              onChange={event =>
                handleSort(event.target.value)
              }
              aria-label="Sort players"
            >

              {sortOptions.map(option => (

                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>

              ))}

            </select>

            <ChevronDown
              size={16}
              className="vp-select-chevron"
            />

          </div>

        </div>


        {/* Active filter summary */}

        {hasFilters && (

          <div className="vp-filter-summary">

            <span>
              {filteredPlayers.length} matching players
            </span>

            <button
              type="button"
              onClick={resetFilters}
            >
              <X size={14} />
              Reset filters
            </button>

          </div>

        )}


        {/* Table container */}

        <div className="vp-table-panel scout-glass">

          {visiblePlayers.length > 0 ? (

            <>

              <div className="vp-table-scroll">

                <table className="vp-table">

                  <thead>
                    <tr>
                      <th scope="col">#</th>
                      <th scope="col">Player</th>
                      <th scope="col">Club</th>
                      <th scope="col">Position</th>
                      <th scope="col">Age</th>
                      <th scope="col">Barça fit</th>
                    </tr>
                  </thead>

                  <tbody>

                    {visiblePlayers.map((player, index) => (

                      <tr key={player.Player}>

                        <td className="vp-rank">
                          {String(index + 1).padStart(2, '0')}
                        </td>

                        <td>

                          <div className="vp-player">

                            <div
                              className={
                                `vp-avatar ${
                                  player.Pos === 'MF'
                                    ? 'vp-avatar-midfield'
                                    : ''
                                }`
                              }
                              aria-hidden="true"
                            >
                              {getInitials(player.Player)}
                            </div>

                            <span className="vp-player-name">
                              {player.Player}
                            </span>

                          </div>

                        </td>

                        <td className="vp-club">
                          {player.Squad}
                        </td>

                        <td>

                          <span
                            className={
                              `vp-position vp-position-${
                                player.Pos.toLowerCase()
                              }`
                            }
                            title={positionLabels[player.Pos]}
                          >
                            {player.Pos}
                          </span>

                        </td>

                        <td className="vp-age">
                          {player.Age}
                        </td>

                        <td className="vp-prediction-cell">

                          <PredictionCell
                            player={player}
                            revealed={
                              shownPrediction[player.Player]
                            }
                            loading={
                              loadingPrediction[player.Player]
                            }
                            onReveal={() =>
                              handlePredictionClick(player)
                            }
                          />

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>


              {/* Pagination */}

              <div className="vp-table-footer">

                <span>
                  Showing {visiblePlayers.length} of{' '}
                  {filteredPlayers.length} players
                </span>

                {visibleCount < filteredPlayers.length && (

                  <button
                    type="button"
                    className="vp-load-more"
                    onClick={() =>
                      setVisibleCount(previous => previous + 5)
                    }
                  >
                    Show more players

                    <ChevronDown size={17} />
                  </button>

                )}

              </div>

            </>

          ) : (

            <div className="vp-empty">

              <div className="vp-empty-icon">
                <SearchX size={32} strokeWidth={1.5} />
              </div>

              <h3>No players found</h3>

              <p>
                Try a different player name, club or position.
              </p>

              <button
                type="button"
                className="scout-btn"
                onClick={resetFilters}
              >
                Reset filters
              </button>

            </div>

          )}

        </div>

      </section>


      {/* Model information */}

      <div className="vp-information">

        <Info size={19} strokeWidth={1.75} />

        <div>

          <strong>About these predictions</strong>

          <p>
            Barça fit scores are precomputed probabilities
            from the original project model. Player clubs
            and ages reflect the historical dataset, not
            live football information. The reveal animation
            displays an existing prediction rather than
            running a new inference.
          </p>

        </div>

      </div>


      {/* Shared footer */}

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