import React, { useState, useRef } from 'react'
import ComparisonCharts from './ComparisonCharts'
import { Radar as RadarIcon } from 'lucide-react'
import {
  ChevronRight,
  ArrowLeftRight,
  ChartColumn,
  ChartScatter,
  Maximize2,
  X,
  Info,
  BrainCircuit,
  ScanSearch
} from 'lucide-react'

import './Compare.css'
import imp_features from './images/imp_features.png';

import pedvfraBar from './images/pedri v frattesi bar.png';
import pedvfraScatter from './images/pedri v frattesi scatter.png';

import lewaTammyBar from './images/lewa v tammy bar.png';
import lewaTammyScatter from './images/lewa v tammy scatter.png';

import jongvbelliBar from './images/jong v jude bar.png';
import jongvbelliScatter from './images/jong v jude scatter.png';

import harryvraphinhaBar from './images/harry v raph bar.png';
import harryvraphinhaScatter from './images/harry v raph scatter.png';

import mbappevyamalBar from './images/mbappe v yamal bar.png';
import mbappevyamalScatter from './images/mbappe v yamal scatter.png';

import yamal from './images/yamalImg.jpg';
import mbappe from './images/mbappeImg.jpg';

import lewa from './images/lewaImg.jpg';
import tammy from './images/tammyImg.jpg';

import pedri from './images/pedriImg.jpg';
import frattesi from './images/frattesiImg.jpg';

import jong from './images/jongImg.jpg';
import bellingham from './images/judeImg.jpg';

import kane from './images/kaneImg.jpg';
import raph from './images/raphImg.jpg';



const imageMap = {
  imp: {
    cover: imp_features,
  },
  pedvfra: {
    bar: pedvfraBar,
    scatter: pedvfraScatter
  },
  lewvabraham: {
    bar: lewaTammyBar,
    scatter: lewaTammyScatter
  },
  jongvbelli: {
    bar: jongvbelliBar,
    scatter: jongvbelliScatter
  },
  harryvraphinha: {
    bar: harryvraphinhaBar,
    scatter: harryvraphinhaScatter
  },
  mbappevyamal: {
    bar: mbappevyamalBar,
    scatter: mbappevyamalScatter
  }
  

};

const playerInfo = {
  pedvfra: [
    {
      name: "Pedri",
      team: "FC Barcelona",
      position: "Central Midfielder",
      color: "#EA580C",
      bg: "#FED7AA",
      initial: "P",
      image: pedri
    },
    {
      name: "Davide Frattesi",
      team: "Inter Milan",
      position: "Central Midfielder",
      color: "#2563EB",
      bg: "#DBEAFE",
      initial: "F",
      image: frattesi
    }
  ],
  lewvabraham: [
  {
    name: "Robert Lewandowski",
    team: "FC Barcelona",
    position: "Striker",
    color: "#DC2626",
    bg: "#FECACA",
    initial: "L",
    image: lewa
  },
  {
    name: "Tammy Abraham",
    team: "Milan",
    position: "Striker",
    color: "#7C3AED",
    bg: "#DDD6FE",
    initial: "T",
    image: tammy
  }
],
jongvbelli: [
  {
    name: "Frenkie de Jong",
    team: "FC Barcelona",
    position: "Central Midfielder",
    color: "#2563EB",
    bg: "#DBEAFE",
    initial: "F",
    image: jong
  },
  {
    name: "Jude Bellingham",
    team: "Real Madrid",
    position: "Attacking Midfielder",
    color: "#16A34A",
    bg: "#DCFCE7",
    initial: "B",
    image: bellingham
  }
],
harryvraphinha: [
  {
    name: "Harry Kane",
    team: "Bayern Munich",
    position: "Striker",
    color: "#F59E0B",
    bg: "#FEF3C7",
    initial: "K",
    image: kane 
  },
  {
    name: "Raphinha",
    team: "FC Barcelona",
    position: "Winger",
    color: "#F472B6",
    bg: "#F7D2E4",
    initial: "R",
    image: raph 
  }
],
mbappevyamal: [
  {
    name: "Kylian Mbappé",
    team: "Real Madrid",
    position: "Forward",
    color: "#2563EB",
    bg: "#DBEAFE",
    initial: "M",
    image: mbappe
  },
  {
    name: "Lamine Yamal",
    team: "FC Barcelona",
    position: "Winger",
    color: "#FBBF24",
    bg: "#FEF3C7",
    initial: "Y",
    image: yamal
  }
]
};

const comparisonLabels = {
  imp: "important features",
  pedvfra: "Pedri v Frattesi",
  lewvabraham: "Lewandowski v Tammy",
  jongvbelli: "De Jong v Bellingham",
  harryvraphinha: "Harry Kane v Raphinha",
  mbappevyamal: "Mbappé v Yamal"
};

const plotTypes = [
  { key: 'bar', label: 'Per 90 Stats' },
  { key: 'scatter', label: 'Scatter Analysis' }
];

  // =========================================
// PLAYER PROFILE
// =========================================

function PlayerProfile({ player, side }) {
  return (
    <article className={`cp-player cp-player-${side}`}>

      <div className="cp-player-background" />

      <img
        className="cp-player-image"
        src={player.image}
        alt={player.name}
      />

      <div className="cp-player-overlay" />

      <div className="cp-player-content">

        <span className="cp-player-club">
          {player.team}
        </span>

        <h2>{player.name}</h2>

        <span className="cp-player-position">
          {player.position}
        </span>

      </div>

    </article>
  )
}


// =========================================
// MATCHUP SELECTOR
// =========================================

function MatchupSelector({ selected, onSelect }) {
  return (
    <div
      className="cp-matchup-track"
      aria-label="Select a comparison"
    >

      {Object.keys(playerInfo).map(key => {

        const [first, second] = playerInfo[key]

        return (
          <button
            type="button"
            key={key}
            className={
              `cp-matchup ${
                selected === key ? 'is-active' : ''
              }`
            }
            onClick={() => onSelect(key)}
            aria-pressed={selected === key}
          >

            <div className="cp-matchup-images">

              <img src={first.image} alt="" />

              <span>VS</span>

              <img src={second.image} alt="" />

            </div>

            <span className="cp-matchup-label">
              {comparisonLabels[key]}
            </span>

          </button>
        )
      })}

    </div>
  )
}


// =========================================
// CHART VIEWER
// =========================================

function ChartViewer({
  matchup,
  isModel,
  currentPlot,
  onPlotChange
}) {

  const dialogRef = useRef(null)
  const [expanded, setExpanded] = useState(false)

  const mode = isModel
    ? 'importance'
    : currentPlot

  const chartTabs = [
    {
      key: 'bar',
      label: 'Per 90 stats',
      Icon: ChartColumn
    },
    {
      key: 'scatter',
      label: 'Scatter analysis',
      Icon: ChartScatter
    },
    {
      key: 'radar',
      label: 'Radar profile',
      Icon: RadarIcon
    }
  ]

  const chartTitles = {
    bar: 'Performance per 90',
    scatter: 'Performance distribution',
    radar: 'Player performance profile',
    importance: 'Model feature importance'
  }

  const title = chartTitles[mode]

  function openChart() {

    if (!dialogRef.current?.open) {

      dialogRef.current?.showModal()
      setExpanded(true)

    }
  }

  function closeChart() {
    dialogRef.current?.close()
  }

  return (

    <section className="cp-analysis scout-glass">

      {/* Analysis panel header */}

      <div className="cp-analysis-header">

        <div>

          <h2>

            {isModel
              ? 'Feature importance'
              : 'Performance analysis'}

          </h2>

          <p>

            {isModel
              ? 'Understand the features behind the model.'
              : 'Explore interactive player statistics.'}

          </p>

        </div>

        <div className="cp-chart-controls">

          {!isModel && (

            <div
              className="cp-segmented"
              aria-label="Chart type"
            >

              {chartTabs.map(({ key, label, Icon }) => (

                <button
                  type="button"
                  key={key}
                  className={
                    currentPlot === key
                      ? 'is-active'
                      : ''
                  }
                  onClick={() => onPlotChange(key)}
                  aria-pressed={currentPlot === key}
                >

                  <Icon size={17} strokeWidth={1.75} />

                  <span>{label}</span>

                </button>

              ))}

            </div>

          )}

          <button
            type="button"
            className="cp-expand-button"
            onClick={openChart}
            title="Expand chart"
            aria-label="Expand chart"
          >

            <Maximize2 size={19} strokeWidth={1.75} />

          </button>

        </div>

      </div>


      {/* Native interactive charts */}

      <div className="cp-native-chart-frame">

        <ComparisonCharts
          matchup={matchup}
          mode={mode}
        />

      </div>


      {/* Dataset source */}

      <div className="cp-chart-footer">

        <Info size={17} strokeWidth={1.75} />

        <p>

          Analysis based on the original
          2024–25 project dataset.
          Statistics are historical and are not
          fetched from a live football API.

        </p>

      </div>


      {/* Expanded interactive chart */}

      <dialog
        ref={dialogRef}
        className="cp-chart-dialog"
        aria-label={title}
        onClose={() => setExpanded(false)}
        onClick={event => {

          if (event.target === event.currentTarget) {
            closeChart()
          }

        }}
      >

        <div className="cp-dialog-inner">

          <header className="cp-dialog-header">

            <div>

              <span>Statistical analysis</span>

              <h2>{title}</h2>

            </div>

            <button
              type="button"
              className="cp-expand-button"
              onClick={closeChart}
              aria-label="Close expanded chart"
              autoFocus
            >

              <X size={22} strokeWidth={1.75} />

            </button>

          </header>

          <div className="cp-dialog-chart">

            {expanded && (

              <ComparisonCharts
                matchup={matchup}
                mode={mode}
                showDataTable={false}
              />

            )}

          </div>

        </div>

      </dialog>

    </section>
  )
}

// =========================================
// MAIN COMPARISON PAGE
// =========================================

function Compare() {

  const [currentComparison, setCurrentComparison] =
    useState('pedvfra')

  const [currentPlot, setCurrentPlot] =
    useState('bar')

  const isModel = currentComparison === 'imp'

  const currentImages = imageMap[currentComparison]

  const players = playerInfo[currentComparison]

  const chartImage = isModel
    ? currentImages.cover
    : currentImages[currentPlot]

  const chartTitle = isModel
    ? 'Model feature importance'
    : `${comparisonLabels[currentComparison]} — ${
        currentPlot === 'bar'
          ? 'Per 90 statistics'
          : 'Scatter analysis'
      }`


  return (
    <div className="cp-page">

      {/* Breadcrumb */}

      <header className="scout-top">

        <div className="scout-breadcrumb">

          <span>Barça Scout</span>

          <ChevronRight size={14} />

          <strong>Compare players</strong>

        </div>

        <span className="scout-header-note">
          Football intelligence
        </span>

      </header>


      {/* Page introduction */}

      <section className="cp-intro">

        <div>

          <div className="cp-intro-label">

            <ArrowLeftRight
              size={17}
              strokeWidth={1.75}
            />

            Player analysis

          </div>

          <h1>
            Head to <em>head.</em>
          </h1>

          <p>
            Different players. Different strengths.
            Explore the numbers behind their performances.
          </p>

        </div>

        <ArrowLeftRight
          className="cp-intro-art"
          aria-hidden="true"
          strokeWidth={0.6}
        />

      </section>


      {/* Comparison library */}

      <section className="cp-library">

        <div className="cp-section-heading">

          <div>

            <h2>Choose a matchup.</h2>

            <p>
              Explore the available statistical comparisons.
            </p>

          </div>

          <span className="cp-matchup-count">
            {Object.keys(playerInfo).length} matchups
          </span>

        </div>

        <MatchupSelector
          selected={currentComparison}
          onSelect={setCurrentComparison}
        />

      </section>


      {/* View mode */}

      <div className="cp-view-toolbar">

        <div className="cp-view-tabs">

          <button
            type="button"
            className={!isModel ? 'is-active' : ''}
            aria-pressed={!isModel}
            onClick={() => {
              if (isModel) {
                setCurrentComparison('pedvfra')
              }
            }}
          >

            <ArrowLeftRight size={17} strokeWidth={1.75} />

            Player comparison

          </button>

          <button
            type="button"
            className={isModel ? 'is-active' : ''}
            aria-pressed={isModel}
            onClick={() => setCurrentComparison('imp')}
          >

            <BrainCircuit size={17} strokeWidth={1.75} />

            Model features

          </button>

        </div>

      </div>


      {/* Featured player profiles */}

      {!isModel && players && (

        <section
          className="cp-versus"
          key={currentComparison}
          aria-label="Selected player profiles"
        >

          <PlayerProfile
            player={players[0]}
            side="left"
          />

          <div
            className="cp-versus-badge"
            aria-hidden="true"
          >
            VS
          </div>

          <PlayerProfile
            player={players[1]}
            side="right"
          />

        </section>

      )}


      {/* Feature importance introduction */}

      {isModel && (

        <section className="cp-model-intro scout-glass">

          <div className="cp-model-icon">

            <BrainCircuit size={34} strokeWidth={1.5} />

          </div>

          <div>

            <h2>Inside the model.</h2>

            <p>
              Explore which features contributed to
              the original player suitability model.
            </p>

          </div>

        </section>

      )}


      {/* Original statistical charts */}

      <ChartViewer
        matchup={currentComparison}
        isModel={isModel}
        currentPlot={currentPlot}
        onPlotChange={setCurrentPlot}
      />


      {/* Dataset information */}

      <div className="cp-dataset-note">

        <ScanSearch size={21} strokeWidth={1.75} />

        <div>

          <strong>About the analysis</strong>

          <p>
            These visualisations use the original project
            dataset. Player clubs and statistical information
            represent the historical data used during model
            development, rather than live football statistics.
          </p>

        </div>

      </div>


      {/* Shared footer */}

      <footer className="scout-footer">

        <div>

          <strong>BARÇA SCOUT.</strong>

          {/* <p>Independent fan project.</p> */}

        </div>

        <span>Més que un club.</span>

      </footer>

    </div>
  )
}

export default Compare