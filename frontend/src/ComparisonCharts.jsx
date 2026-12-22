import { useState, useMemo } from 'react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ScatterChart,
  Scatter,
  ZAxis,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts'

import {
  ChevronDown,
  Table2,
  Info
} from 'lucide-react'

import {
  comparisonPlayers,
  metrics,
  getMatchup,
  getBarData,
  getRadarData,
  featureImportance
} from './comparisonData'

import './ComparisonCharts.css'


// =========================================
// CHART DESIGN TOKENS
// =========================================

const COLORS = {
  first: '#498DDD',
  second: '#D44780',
  gold: '#EDBB00',
  neutral: '#8993A8',
  grid: 'rgba(255,255,255,0.09)',
  text: '#B3BACB'
}

const axisStyle = {
  fill: COLORS.text,
  fontSize: 11,
  fontFamily: 'Space Grotesk, sans-serif'
}

const format = value =>
  Number(value).toFixed(2)


// =========================================
// REDUCED MOTION
// =========================================

function useChartAnimation() {
  return typeof window !== 'undefined' &&
    !window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
}


// =========================================
// CUSTOM TOOLTIP
// =========================================

function ChartTooltip({
  active,
  payload,
  label,
  mode,
  xMetric,
  yMetric
}) {

  if (!active || !payload?.length) {
    return null
  }

  // Scatter plot tooltip

  if (mode === 'scatter') {

    const player = payload[0].payload

    return (
      <div className="cc-tooltip">

        <strong>{player.name}</strong>

        <span className="cc-tooltip-subtitle">
          {player.club} · {player.minutes} min
        </span>

        <div className="cc-tooltip-divider" />

        <div className="cc-tooltip-row">
          <span>{xMetric.label}</span>
          <b>{format(player[xMetric.key])}</b>
        </div>

        <div className="cc-tooltip-row">
          <span>{yMetric.label}</span>
          <b>{format(player[yMetric.key])}</b>
        </div>

        <span className="cc-tooltip-footnote">
          Values per 90 minutes
        </span>

      </div>
    )
  }

  // Feature importance tooltip

  if (mode === 'importance') {

    const item = payload[0].payload

    return (
      <div className="cc-tooltip">

        <strong>{item.feature}</strong>

        <span className="cc-tooltip-subtitle">
          {item.originalFeature}
        </span>

        <div className="cc-tooltip-divider" />

        <div className="cc-tooltip-row">
          <span>Model importance</span>
          <b>{format(item.importance)}%</b>
        </div>

      </div>
    )
  }

  // Grouped bar and radar tooltip

  return (
    <div className="cc-tooltip">

      <strong>
        {payload[0]?.payload?.fullMetric ?? label}
      </strong>

      <div className="cc-tooltip-divider" />

      {payload.map((item, index) => (

        <div
          className="cc-tooltip-row"
          key={`${item.dataKey}-${index}`}
        >

          <span className="cc-tooltip-player">

            <i
              style={{
                background: item.color
              }}
            />

            {item.name}

          </span>

          <b>
            {format(item.value)}
            {mode === 'radar' ? '%' : ''}
          </b>

        </div>

      ))}

      <span className="cc-tooltip-footnote">

        {mode === 'radar'
          ? 'Dataset percentile'
          : 'Values per 90 minutes'}

      </span>

    </div>
  )
}


// =========================================
// SHARED CHART LEGEND
// =========================================

function PlayerLegend({
  players,
  showOthers = false
}) {

  return (
    <div className="cc-legend">

      {players.map((player, index) => (

        <div
          className="cc-legend-item"
          key={player.name}
        >

          <span
            className="cc-legend-dot"
            style={{
              background:
                index === 0
                  ? COLORS.first
                  : COLORS.second
            }}
          />

          {player.name}

        </div>

      ))}

      {showOthers && (

        <div className="cc-legend-item">

          <span
            className="cc-legend-dot"
            style={{
              background: COLORS.neutral
            }}
          />

          Other dataset players

        </div>

      )}

    </div>
  )
}


// =========================================
// CHART 1 — GROUPED BAR CHART
// =========================================

function PerformanceBars({
  matchup,
  players,
  animate
}) {

  const data = useMemo(
    () => getBarData(matchup),
    [matchup]
  )

  return (

    <div className="cc-chart-block">

      <div className="cc-chart-heading">

        <div>
          <h3>Performance per 90</h3>

          <p>
            A direct comparison of five attacking
            and progression metrics.
          </p>
        </div>

        <PlayerLegend players={players} />

      </div>

      <div className="cc-plot cc-bar-plot">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <BarChart
            data={data}
            layout="vertical"
            margin={{
              top: 10,
              right: 25,
              bottom: 15,
              left: 0
            }}
            barGap={5}
            barCategoryGap="25%"
          >

            <CartesianGrid
              stroke={COLORS.grid}
              strokeDasharray="4 5"
              horizontal={false}
            />

            <XAxis
              type="number"
              domain={[0, 'auto']}
              tick={axisStyle}
              axisLine={false}
              tickLine={false}
              tickFormatter={value =>
                Number(value).toFixed(1)
              }
            />

            <YAxis
              type="category"
              dataKey="metric"
              width={115}
              tick={axisStyle}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              content={<ChartTooltip />}
              cursor={{
                fill: 'rgba(255,255,255,0.035)'
              }}
              wrapperStyle={{
                outline: 'none'
              }}
            />

            <Bar
              name={players[0].name}
              dataKey="first"
              fill={COLORS.first}
              radius={[0, 6, 6, 0]}
              maxBarSize={22}
              animationDuration={650}
              isAnimationActive={animate}
            />

            <Bar
              name={players[1].name}
              dataKey="second"
              fill={COLORS.second}
              radius={[0, 6, 6, 0]}
              maxBarSize={22}
              animationDuration={800}
              isAnimationActive={animate}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

      <p className="cc-chart-caption">
        All values are per 90 minutes. Higher values
        indicate greater recorded output for the
        corresponding metric.
      </p>

    </div>
  )
}


// =========================================
// CHART 2 — INTERACTIVE SCATTER PLOT
// =========================================

function PerformanceScatter({
  players,
  animate
}) {

  const [xKey, setXKey] = useState('passes')
  const [yKey, setYKey] = useState('goals')

  const [showOthers, setShowOthers] =
    useState(true)

  const xMetric = metrics.find(
    metric => metric.key === xKey
  )

  const yMetric = metrics.find(
    metric => metric.key === yKey
  )

  const otherPlayers = useMemo(() => {

    const selectedNames = new Set(
      players.map(player => player.name)
    )

    return comparisonPlayers.filter(
      player => !selectedNames.has(player.name)
    )

  }, [players])

  // Keep the axis ranges consistent when hiding
  // the other players.

  const xMax = Math.max(
    ...comparisonPlayers.map(player => player[xKey])
  ) * 1.1

  const yMax = Math.max(
    ...comparisonPlayers.map(player => player[yKey])
  ) * 1.1

  function changeXAxis(value) {

    if (value === yKey) {
      setYKey(xKey)
    }

    setXKey(value)
  }

  function changeYAxis(value) {

    if (value === xKey) {
      setXKey(yKey)
    }

    setYKey(value)
  }

  return (
    <div className="cc-chart-block">

      <div className="cc-chart-heading">

        <div>

          <h3>Performance distribution</h3>

          <p>
            Compare the selected players against
            the entire scouting dataset.
          </p>

        </div>

        <PlayerLegend
          players={players}
          showOthers={showOthers}
        />

      </div>


      {/* Interactive axis controls */}

      <div className="cc-scatter-toolbar">

        <label className="cc-axis-control">

          <span>X-axis · Per 90</span>

          <div className="cc-select-wrap">

            <select
              value={xKey}
              onChange={event =>
                changeXAxis(event.target.value)
              }
            >

              {metrics.map(metric => (

                <option
                  key={metric.key}
                  value={metric.key}
                >
                  {metric.label}
                </option>

              ))}

            </select>

            <ChevronDown size={17} />

          </div>

        </label>

        <label className="cc-axis-control">

          <span>Y-axis · Per 90</span>

          <div className="cc-select-wrap">

            <select
              value={yKey}
              onChange={event =>
                changeYAxis(event.target.value)
              }
            >

              {metrics.map(metric => (

                <option
                  key={metric.key}
                  value={metric.key}
                >
                  {metric.label}
                </option>

              ))}

            </select>

            <ChevronDown size={17} />

          </div>

        </label>


        {/* Dataset visibility toggle */}

        <button
          type="button"
          role="switch"
          aria-checked={showOthers}
          className={`cc-toggle ${
            showOthers ? 'is-active' : ''
          }`}
          onClick={() =>
            setShowOthers(value => !value)
          }
        >

          <span
            className="cc-toggle-track"
            aria-hidden="true"
          >
            <span />
          </span>

          Show other players

        </button>

      </div>


      {/* Actual scatter plot */}

      <div className="cc-plot cc-scatter-plot">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <ScatterChart
            margin={{
              top: 25,
              right: 25,
              bottom: 30,
              left: 8
            }}
          >

            <CartesianGrid
              stroke={COLORS.grid}
              strokeDasharray="4 5"
            />

            <XAxis
              type="number"
              dataKey={xKey}
              name={xMetric.label}
              domain={[0, xMax]}
              tick={axisStyle}
              tickLine={false}
              axisLine={{
                stroke: COLORS.grid
              }}
              tickFormatter={value =>
                Number(value).toFixed(1)
              }
              label={{
                value: xMetric.label,
                position: 'insideBottom',
                offset: -19,
                fill: COLORS.text,
                fontSize: 11
              }}
            />

            <YAxis
              type="number"
              dataKey={yKey}
              name={yMetric.label}
              domain={[0, yMax]}
              tick={axisStyle}
              tickLine={false}
              axisLine={{
                stroke: COLORS.grid
              }}
              tickFormatter={value =>
                Number(value).toFixed(1)
              }
              label={{
                value: yMetric.label,
                angle: -90,
                position: 'insideLeft',
                fill: COLORS.text,
                fontSize: 11
              }}
            />

            <ZAxis
              type="number"
              range={[70, 70]}
            />

            <Tooltip
              content={
                <ChartTooltip
                  mode="scatter"
                  xMetric={xMetric}
                  yMetric={yMetric}
                />
              }
              cursor={{
                stroke: COLORS.text,
                strokeDasharray: '4 5'
              }}
            />

            {showOthers && (

              <Scatter
                name="Other players"
                data={otherPlayers}
                fill={COLORS.neutral}
                fillOpacity={0.35}
                isAnimationActive={animate}
                animationDuration={350}
              />

            )}

            <Scatter
              name={players[0].name}
              data={[players[0]]}
              fill={COLORS.first}
              stroke="#FFFFFF"
              strokeWidth={1.5}
              shape="star"
              isAnimationActive={animate}
            />

            <Scatter
              name={players[1].name}
              data={[players[1]]}
              fill={COLORS.second}
              stroke="#FFFFFF"
              strokeWidth={1.5}
              shape="diamond"
              isAnimationActive={animate}
            />

          </ScatterChart>

        </ResponsiveContainer>

      </div>

      <div className="cc-chart-caption">

        {showOthers
          ? `${comparisonPlayers.length} players plotted.`
          : 'Showing the two selected players.'}

        {' '}Select different axes to explore other
        statistical relationships.

      </div>

    </div>
  )
}


// =========================================
// CHART 3 — RADAR PROFILE
// =========================================

function PerformanceRadar({
  matchup,
  players,
  animate
}) {

  const data = useMemo(
    () => getRadarData(matchup),
    [matchup]
  )

  return (
    <div className="cc-chart-block">

      <div className="cc-chart-heading">

        <div>

          <h3>Player performance profile</h3>

          <p>
            Compare each player's relative strengths
            across five statistical dimensions.
          </p>

        </div>

        <PlayerLegend players={players} />

      </div>

      <div className="cc-plot cc-radar-plot">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <RadarChart
            data={data}
            cx="50%"
            cy="50%"
            outerRadius="67%"
            margin={{
              top: 15,
              bottom: 15,
              left: 20,
              right: 20
            }}
          >

            <PolarGrid
              stroke={COLORS.grid}
            />

            <PolarAngleAxis
              dataKey="metric"
              tick={{
                ...axisStyle,
                fontSize: 12
              }}
            />

            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{
                fill: COLORS.text,
                fontSize: 10
              }}
              axisLine={false}
            />

            <Radar
              name={players[0].name}
              dataKey="first"
              stroke={COLORS.first}
              fill={COLORS.first}
              fillOpacity={0.2}
              strokeWidth={2.5}
              dot={{
                r: 3,
                fill: COLORS.first
              }}
              animationDuration={750}
              isAnimationActive={animate}
            />

            <Radar
              name={players[1].name}
              dataKey="second"
              stroke={COLORS.second}
              fill={COLORS.second}
              fillOpacity={0.2}
              strokeWidth={2.5}
              dot={{
                r: 3,
                fill: COLORS.second
              }}
              animationDuration={850}
              isAnimationActive={animate}
            />

            <Tooltip
              content={
                <ChartTooltip mode="radar" />
              }
            />

          </RadarChart>

        </ResponsiveContainer>

      </div>

      <div className="cc-method-note">

        <Info size={17} />

        <p>

          Values represent percentiles relative to
          all {comparisonPlayers.length} players in
          the original dataset. They are not player
          ratings, model fit probabilities or
          position-adjusted scores.

        </p>

      </div>

    </div>
  )
}


// =========================================
// CHART 4 — FEATURE IMPORTANCE
// =========================================

function ModelImportance({ animate }) {

  const combinedImportance =
    featureImportance.reduce(
      (total, item) =>
        total + item.importance,
      0
    )

  return (
    <div className="cc-chart-block">

      <div className="cc-chart-heading">

        <div>

          <h3>What drives the model?</h3>

          <p>
            Top five features from the original
            Random Forest classifier.
          </p>

        </div>

        <div className="cc-importance-total">

          <strong>
            {combinedImportance.toFixed(1)}%
          </strong>

          <span>
            Combined importance
          </span>

        </div>

      </div>

      <div className="cc-plot cc-importance-plot">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <BarChart
            data={featureImportance}
            layout="vertical"
            margin={{
              top: 10,
              right: 25,
              bottom: 15,
              left: 0
            }}
            barCategoryGap="35%"
          >

            <CartesianGrid
              horizontal={false}
              stroke={COLORS.grid}
              strokeDasharray="4 5"
            />

            <XAxis
              type="number"
              domain={[0, 25]}
              tick={axisStyle}
              tickLine={false}
              axisLine={false}
              tickFormatter={value =>
                `${value}%`
              }
            />

            <YAxis
              type="category"
              dataKey="feature"
              width={150}
              tick={axisStyle}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip
              content={
                <ChartTooltip mode="importance" />
              }
              cursor={{
                fill: 'rgba(255,255,255,0.035)'
              }}
            />

            <Bar
              dataKey="importance"
              name="Feature importance"
              fill={COLORS.gold}
              radius={[0, 7, 7, 0]}
              maxBarSize={28}
              animationDuration={750}
              isAnimationActive={animate}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

      <div className="cc-method-note">

        <Info size={17} />

        <p>

          These are impurity-based importance
          values from the original model.
          They describe which features the model
          relied on, not causal relationships
          or the ideal attributes of a Barcelona
          player.

          Only the five verified numerical
          importance values are displayed.

        </p>

      </div>

    </div>
  )
}


// =========================================
// ACCESSIBLE COMPARISON DATA TABLE
// =========================================

function ComparisonTable({ players }) {

  const [expanded, setExpanded] =
    useState(false)

  return (

    <div className="cc-data-panel">

      <button
        type="button"
        className="cc-data-toggle"
        onClick={() =>
          setExpanded(value => !value)
        }
        aria-expanded={expanded}
      >

        <Table2 size={18} />

        <span>View numerical data</span>

        <ChevronDown
          size={17}
          className={
            expanded ? 'is-rotated' : ''
          }
        />

      </button>

      {expanded && (

        <div className="cc-table-scroll">

          <table className="cc-data-table">

            <thead>
              <tr>
                <th scope="col">Metric</th>
                <th scope="col">
                  {players[0].name}
                </th>
                <th scope="col">
                  {players[1].name}
                </th>
              </tr>
            </thead>

            <tbody>

              <tr>
                <th scope="row">Minutes played</th>
                <td>{players[0].minutes}</td>
                <td>{players[1].minutes}</td>
              </tr>

              {metrics.map(metric => (

                <tr key={metric.key}>

                  <th scope="row">
                    {metric.label} / 90
                  </th>

                  <td>
                    {format(players[0][metric.key])}
                  </td>

                  <td>
                    {format(players[1][metric.key])}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>
  )
}


// =========================================
// PUBLIC CHART COMPONENT
// =========================================

export default function ComparisonCharts({
  matchup,
  mode,
  showDataTable = true
}) {

  const animate = useChartAnimation()

  const players = useMemo(
    () => getMatchup(matchup),
    [matchup]
  )

  // Model importance is independent
  // of the selected matchup.

  if (mode === 'importance' || matchup === 'imp') {

    return (
      <div className="cc-root">

        <ModelImportance animate={animate} />

      </div>
    )
  }

  if (players.length !== 2) {

    return (

      <div className="cc-error">

        <Info size={22} />

        <h3>Comparison data unavailable</h3>

        <p>
          Check that both player names exist
          in the original CSV dataset.
        </p>

      </div>
    )
  }

  return (

    <div className="cc-root">

      {mode === 'bar' && (

        <PerformanceBars
          key={matchup}
          matchup={matchup}
          players={players}
          animate={animate}
        />

      )}

      {mode === 'scatter' && (

        <PerformanceScatter
          players={players}
          animate={animate}
        />

      )}

      {mode === 'radar' && (

        <PerformanceRadar
          key={matchup}
          matchup={matchup}
          players={players}
          animate={animate}
        />

      )}

      {showDataTable && (

        <ComparisonTable players={players} />

      )}

    </div>
  )
}