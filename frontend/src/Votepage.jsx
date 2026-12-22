import { useEffect, useState, useMemo, useRef } from 'react'
import axios from 'axios'

import {
  ChevronRight,
  Vote,
  Search,
  X,
  Trophy,
  Check,
  ArrowDownUp,
  ChevronDown,
  LoaderCircle,
  RefreshCw,
  AlertCircle,
  SearchX,
  Info,
  UsersRound
} from 'lucide-react'

import './Votepage.css'


// =========================================
// EXISTING API CONFIGURATION
// =========================================

const API = 'http://localhost:5000'
const MAX_VOTES = 5


// =========================================
// HELPERS
// =========================================

function getInitials(name) {
  const parts = name.trim().split(/\s+/)

  return (
    parts[0][0] +
    (parts.length > 1 ? parts[parts.length - 1][0] : '')
  ).toUpperCase()
}

function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function getProbability(player) {
  return Math.round(
    Number(player.Barca_Probability) * 100
  )
}

function getVoteCount(player) {
  return Number(player.votes) || 0
}


// =========================================
// VOTE ALLOWANCE
// =========================================

function VoteAllowance({ used }) {

  const remaining = Math.max(0, MAX_VOTES - used)

  return (
    <div className="vt-allowance scout-glass">

      <div className="vt-allowance-header">

        <span>Votes remaining</span>

        <Vote size={19} strokeWidth={1.75} />

      </div>

      <div className="vt-allowance-number">

        <strong>{remaining}</strong>

        <span> / {MAX_VOTES}</span>

      </div>

      <div
        className="vt-vote-slots"
        aria-label={`${used} of ${MAX_VOTES} votes used`}
      >

        {Array.from({ length: MAX_VOTES }, (_, index) => (

          <div
            key={index}
            className={
              `vt-vote-slot ${
                index < used ? 'is-used' : ''
              }`
            }
          >

            {index < used
              ? <Check size={17} strokeWidth={2.5} />
              : <Vote size={16} strokeWidth={1.5} />}

          </div>

        ))}

      </div>

      <p>

        {remaining === 0
          ? 'You have used all your votes.'
          : `${used} of ${MAX_VOTES} votes used.`}

      </p>

    </div>
  )
}


// =========================================
// PLAYER VOTING CARD
// =========================================

function PlayerCard({
  player,
  onVote,
  limitReached,
  pending,
  busy,
  recentlyVoted
}) {

  const probability = getProbability(player)

  return (

    <article
      className={`vt-player-card scout-glass ${
        recentlyVoted ? 'vt-card-success' : ''
      }`}
    >

      {/* Player identity */}

      <div className="vt-player-header">

        <div
          className={`vt-avatar ${
            player.Pos === 'MF' ? 'vt-avatar-mf' : ''
          }`}
          aria-hidden="true"
        >

          {getInitials(player.Player)}

        </div>

        <div className="vt-player-identity">

          <h3>{player.Player}</h3>

          <p>{player.Squad}</p>

        </div>

        <span className="vt-position">

          {player.Pos}

        </span>

      </div>


      {/* Player metadata */}

      <div className="vt-player-meta">

        <span>Age {player.Age}</span>

        <span className="vt-meta-dot" />

        <span>

          {player.Pos === 'FW'
            ? 'Forward'
            : player.Pos === 'MF'
              ? 'Midfielder'
              : player.Pos}

        </span>

      </div>


      {/* Original model probability */}

      <div className="vt-fit">

        <div className="vt-fit-header">

          <span>Barça fit</span>

          <strong>{probability}%</strong>

        </div>

        <div
          className="vt-fit-track"
          role="progressbar"
          aria-label={`${player.Player} model fit`}
          aria-valuenow={probability}
          aria-valuemin={0}
          aria-valuemax={100}
        >

          <div
            className="vt-fit-fill"
            style={{
              width: `${Math.min(100, Math.max(0, probability))}%`
            }}
          />

        </div>

      </div>


      {/* Voting controls */}

      <div className="vt-player-footer">

        <div className="vt-community-count">

          <UsersRound size={17} strokeWidth={1.75} />

          <strong>{getVoteCount(player)}</strong>

          <span>votes</span>

        </div>

        <button
          type="button"
          className={`vt-vote-button ${
            recentlyVoted ? 'is-success' : ''
          }`}
          disabled={limitReached || busy}
          onClick={() => onVote(player._id)}
          aria-label={`Vote for ${player.Player}`}
          aria-busy={pending}
        >

          {pending ? (

            <>
              <LoaderCircle
                size={17}
                className="vt-spinner"
              />

              <span>Voting...</span>
            </>

          ) : recentlyVoted ? (

            <>
              <Check size={17} />

              <span>Vote added</span>
            </>

          ) : limitReached ? (

            <span>Limit reached</span>

          ) : (

            <>
              <Vote size={17} strokeWidth={1.75} />

              <span>Vote</span>
            </>

          )}

        </button>

      </div>

    </article>
  )
}


// =========================================
// COMMUNITY LEADERBOARD
// =========================================

function Leaderboard({
  players,
  loading,
  refreshing,
  onRefresh
}) {

  const topPlayers = [...players]

    .sort(
      (a, b) =>
        getVoteCount(b) - getVoteCount(a)
    )

    .slice(0, 5)

  const highestVotes =
    getVoteCount(topPlayers[0] ?? {})

  const totalVotes = players.reduce(
    (total, player) =>
      total + getVoteCount(player),
    0
  )

  return (

    <aside className="vt-leaderboard-column">

      <section className="vt-leaderboard scout-glass">

        <div className="vt-leaderboard-header">

          <div className="vt-leaderboard-title">

            <div className="vt-trophy-icon">

              <Trophy size={23} strokeWidth={1.6} />

            </div>

            <div>

              <h2>The fan shortlist.</h2>

              <p>Community top five</p>

            </div>

          </div>

          <button
            type="button"
            className="vt-icon-button"
            aria-label="Refresh leaderboard"
            title="Refresh leaderboard"
            onClick={onRefresh}
            disabled={loading || refreshing}
          >

            <RefreshCw
              size={17}
              strokeWidth={1.75}
              className={
                refreshing ? 'vt-spinner' : ''
              }
            />

          </button>

        </div>


        {/* Leaderboard rows */}

        <div className="vt-leaderboard-list">

          {loading ? (

            <div className="vt-leaderboard-empty">

              Loading rankings...

            </div>

          ) : topPlayers.length === 0 ? (

            <div className="vt-leaderboard-empty">

              No players available.

            </div>

          ) : (

            topPlayers.map((player, index) => (

              <div
                key={player._id}
                className={`vt-leader-row ${
                  index === 0 ? 'vt-leader-first' : ''
                }`}
              >

                <div className="vt-leader-main">

                  <span className="vt-rank">

                    {String(index + 1).padStart(2, '0')}

                  </span>

                  <div className="vt-leader-identity">

                    <strong>{player.Player}</strong>

                    <span>

                      {player.Squad}
                      {' · '}
                      {getProbability(player)}% fit

                    </span>

                  </div>

                  <div className="vt-leader-votes">

                    <strong>
                      {getVoteCount(player)}
                    </strong>

                    <span>votes</span>

                  </div>

                </div>

                <div className="vt-leader-track">

                  <div
                    className="vt-leader-fill"
                    style={{
                      width: highestVotes > 0
                        ? `${getVoteCount(player) / highestVotes * 100}%`
                        : '0%'
                    }}
                  />

                </div>

              </div>

            ))

          )}

        </div>


        <div className="vt-leaderboard-footer">

          <UsersRound size={18} strokeWidth={1.75} />

          <span>Total community votes</span>

          <strong>{totalVotes}</strong>

        </div>

      </section>


      {/* Explanation */}

      <div className="vt-leaderboard-note">

        <Info size={18} strokeWidth={1.75} />

        <p>

          Rankings reflect fan votes, not model
          predictions. A popular player does not
          necessarily have the highest Barça fit score.

        </p>

      </div>

    </aside>
  )
}


// =========================================
// MAIN VOTING PAGE
// =========================================

export default function VotePage() {

  const [players, setPlayers] = useState([])

  const [voteCount, setVoteCount] = useState(() => {

    const stored = parseInt(
      localStorage.getItem('voteCount'),
      10
    )

    return Number.isFinite(stored)
      ? Math.min(MAX_VOTES, Math.max(0, stored))
      : 0

  })

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')

  const [pendingVote, setPendingVote] = useState(null)
  const [recentVote, setRecentVote] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const [search, setSearch] = useState('')
  const [position, setPosition] = useState('ALL')
  const [sort, setSort] = useState('fit')
  const [visibleCount, setVisibleCount] = useState(8)

  const voteLock = useRef(false)
  const requestLock = useRef(false)
  const feedbackTimer = useRef(null)

  const limitReached = voteCount >= MAX_VOTES


  // =========================================
  // FETCH EXISTING MONGODB PLAYER DATA
  // =========================================

  async function fetchPlayers(background = false) {

    if (requestLock.current || voteLock.current) {
      return
    }

    requestLock.current = true

    if (background) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setLoadError('')

    try {

      const response = await axios.get(`${API}/players`)

      if (!Array.isArray(response.data)) {
        throw new Error('Unexpected player data')
      }

      setPlayers(response.data)

    } catch (error) {

      console.error('Error fetching players:', error)

      setLoadError(
        'Unable to load players. Check that your backend is running and try again.'
      )

    } finally {

      requestLock.current = false
      setLoading(false)
      setRefreshing(false)

    }

  }

  useEffect(() => {

    fetchPlayers()

    return () => {
      clearTimeout(feedbackTimer.current)
    }

  }, [])


  // =========================================
  // SUBMIT VOTE USING EXISTING API
  // =========================================

  async function handleVote(playerId) {

    if (
      voteCount >= MAX_VOTES ||
      voteLock.current ||
      requestLock.current
    ) {
      return
    }

    const player = players.find(
      item => item._id === playerId
    )

    if (!player) return

    voteLock.current = true

    setPendingVote(playerId)
    setFeedback(null)

    clearTimeout(feedbackTimer.current)

    try {

      // Original API endpoint — unchanged.

      await axios.post(`${API}/vote/${playerId}`)

      // Update local data only after the request succeeds.

      setPlayers(previous =>

        previous.map(item =>

          item._id === playerId

            ? {
                ...item,
                votes: getVoteCount(item) + 1
              }

            : item

        )

      )

      const newCount = voteCount + 1

      setVoteCount(newCount)

      // Preserve the original storage key.

      localStorage.setItem(
        'voteCount',
        String(newCount)
      )

      setRecentVote(playerId)

      setFeedback({
        type: 'success',
        message: `Your vote for ${player.Player} has been counted.`
      })

      feedbackTimer.current = setTimeout(() => {

        setRecentVote(null)
        setFeedback(null)

      }, 3200)

    } catch (error) {

      console.error('Error voting:', error)

      setFeedback({
        type: 'error',
        message:
          'Unable to confirm your vote. Refresh the leaderboard before trying again.'
      })

    } finally {

      setPendingVote(null)
      voteLock.current = false

    }

  }


  // =========================================
  // SEARCH, FILTER AND SORT
  // =========================================

  const filteredPlayers = useMemo(() => {

    const query = normalizeText(search.trim())

    return players

      .filter(player => {

        const matchesSearch =
          normalizeText(player.Player).includes(query) ||
          normalizeText(player.Squad).includes(query)

        const matchesPosition =
          position === 'ALL' ||
          player.Pos === position

        return matchesSearch && matchesPosition

      })

      .sort((a, b) => {

        switch (sort) {

          case 'votes':
            return getVoteCount(b) - getVoteCount(a)

          case 'name':
            return a.Player.localeCompare(b.Player)

          case 'age':
            return Number(a.Age) - Number(b.Age)

          case 'fit':
          default:
            return (
              Number(b.Barca_Probability) -
              Number(a.Barca_Probability)
            )

        }

      })

  }, [players, search, position, sort])


  const visiblePlayers = filteredPlayers.slice(
    0,
    visibleCount
  )

  function resetFilters() {

    setSearch('')
    setPosition('ALL')
    setSort('fit')
    setVisibleCount(8)

  }


  // =========================================
  // PAGE RENDER
  // =========================================

  return (

    <div className="vt-page">


      {/* Breadcrumb */}

      <header className="scout-top">

        <div className="scout-breadcrumb">

          <span>Barça Scout</span>

          <ChevronRight size={14} />

          <strong>Who fits Barça?</strong>

        </div>

        <span className="scout-header-note">

          Football intelligence

        </span>

      </header>


      {/* Hero and vote allowance */}

      <section className="vt-intro">

        <div className="vt-intro-content">

          <div className="vt-intro-label">

            <Vote size={17} strokeWidth={1.75} />

            Fan voting

          </div>

          <h1>

            You decide

            <br />

            <em>who's next.</em>

          </h1>

          <p>

            Every fan has an opinion. Choose the players
            you want to see wearing Blaugrana and help
            build the community shortlist.

          </p>

        </div>

        <VoteAllowance used={voteCount} />

      </section>


      {/* Limit reached message */}

      {limitReached && (

        <div className="vt-limit-notice">

          <Check size={20} strokeWidth={2} />

          <div>

            <strong>All five votes used.</strong>

            <p>

              Thanks for having your say.
              You can still explore the players
              and community rankings.

            </p>

          </div>

        </div>

      )}


      {/* Feedback notification */}

      {feedback && (

        <div
          className={`vt-feedback vt-feedback-${feedback.type}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >

          {feedback.type === 'success'

            ? <Check size={20} />

            : <AlertCircle size={20} />}

          <span>{feedback.message}</span>

          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >

            <X size={18} />

          </button>

        </div>

      )}


      {/* Main voting workspace */}

      <div className="vt-workspace">


        {/* Candidate column */}

        <section className="vt-candidates">

          <div className="vt-section-header">

            <div>

              <h2>Choose your players.</h2>

              <p>
                Make your five votes count.
              </p>

            </div>

            <span>

              {filteredPlayers.length} players

            </span>

          </div>


          {/* Search */}

          <div className="vt-toolbar">

            <div className="vt-search">

              <Search size={19} strokeWidth={1.75} />

              <input
                type="search"
                value={search}
                placeholder="Search players or clubs..."
                aria-label="Search players or clubs"
                onChange={event => {

                  setSearch(event.target.value)
                  setVisibleCount(8)

                }}
              />

              {search && (

                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {

                    setSearch('')
                    setVisibleCount(8)

                  }}
                >

                  <X size={17} />

                </button>

              )}

            </div>

            <div className="vt-sort">

              <ArrowDownUp
                size={17}
                strokeWidth={1.75}
              />

              <select
                value={sort}
                aria-label="Sort players"
                onChange={event => {

                  setSort(event.target.value)
                  setVisibleCount(8)

                }}
              >

                <option value="fit">
                  Highest Barça fit
                </option>

                <option value="votes">
                  Most votes
                </option>

                <option value="name">
                  Name: A–Z
                </option>

                <option value="age">
                  Youngest first
                </option>

              </select>

              <ChevronDown
                size={16}
                className="vt-sort-chevron"
              />

            </div>

          </div>


          {/* Position filters */}

          <div className="vt-position-filter">

            {[
              ['ALL', 'All players'],
              ['FW', 'Forwards'],
              ['MF', 'Midfielders']
            ].map(([value, label]) => (

              <button
                key={value}
                type="button"
                className={
                  position === value
                    ? 'is-active'
                    : ''
                }
                aria-pressed={position === value}
                onClick={() => {

                  setPosition(value)
                  setVisibleCount(8)

                }}
              >

                {label}

              </button>

            ))}

          </div>


          {/* Loading state */}

          {loading ? (

            <div className="vt-state scout-glass">

              <LoaderCircle
                size={32}
                className="vt-spinner"
              />

              <h3>Loading players...</h3>

              <p>Connecting to the scouting database.</p>

            </div>


          /* Connection error state */

          ) : loadError && players.length === 0 ? (

            <div className="vt-state scout-glass">

              <AlertCircle size={32} />

              <h3>Connection unavailable</h3>

              <p>{loadError}</p>

              <button
                type="button"
                className="scout-btn"
                onClick={() => fetchPlayers()}
              >

                <RefreshCw size={17} />

                Try again

              </button>

            </div>


          /* No search results */

          ) : visiblePlayers.length === 0 ? (

            <div className="vt-state scout-glass">

              <SearchX size={32} />

              <h3>No players found</h3>

              <p>Try another name, club or position.</p>

              <button
                type="button"
                className="scout-btn"
                onClick={resetFilters}
              >

                Reset filters

              </button>

            </div>


          /* Candidate cards */

          ) : (

            <>

              <div className="vt-player-grid">

                {visiblePlayers.map(player => (

                  <PlayerCard
                    key={player._id}
                    player={player}
                    onVote={handleVote}
                    limitReached={limitReached}
                    pending={pendingVote === player._id}
                    busy={
                      pendingVote !== null ||
                      refreshing
                    }
                    recentlyVoted={recentVote === player._id}
                  />

                ))}

              </div>


              {/* Show more */}

              <div className="vt-results-footer">

                <span>

                  Showing {visiblePlayers.length} of{' '}
                  {filteredPlayers.length} players

                </span>

                {visibleCount < filteredPlayers.length && (

                  <button
                    type="button"
                    className="vt-more-button"
                    onClick={() =>
                      setVisibleCount(previous => previous + 8)
                    }
                  >

                    Show more players

                    <ChevronDown size={17} />

                  </button>

                )}

              </div>

            </>

          )}


          {/* Refresh errors without hiding existing data */}

          {loadError && players.length > 0 && (

            <p className="vt-inline-error" role="alert">

              {loadError}

            </p>

          )}

        </section>


        {/* Sticky leaderboard */}

        <Leaderboard
          players={players}
          loading={loading}
          refreshing={refreshing || pendingVote !== null}
          onRefresh={() => fetchPlayers(true)}
        />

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