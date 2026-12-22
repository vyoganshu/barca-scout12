import Papa from 'papaparse'
import rawData from './comparison-data.csv?raw'

// =========================================
// AVAILABLE PERFORMANCE METRICS
// =========================================

export const metrics = [
  {
    key: 'carries',
    label: 'Progressive carries',
    short: 'Prg. carries',
    radar: 'Carrying'
  },
  {
    key: 'passes',
    label: 'Progressive passes',
    short: 'Prg. passes',
    radar: 'Passing'
  },
  {
    key: 'receptions',
    label: 'Progressive receptions',
    short: 'Prg. receptions',
    radar: 'Receiving'
  },
  {
    key: 'goals',
    label: 'Goals + assists',
    short: 'G+A',
    radar: 'Output'
  },
  {
    key: 'expected',
    label: 'Expected goals + assists',
    short: 'xG+xAG',
    radar: 'Expected G+A'
  }
]

// =========================================
// PARSE THE ORIGINAL CSV
// =========================================

const parsed = Papa.parse(rawData, {
  header: true,
  dynamicTyping: true,
  skipEmptyLines: 'greedy',
  transformHeader: header => header.trim()
})

if (parsed.errors.length) {
  throw new Error(
    `Comparison CSV error: ${parsed.errors[0].message}`
  )
}

const requiredColumns = [
  'Player',
  'Squad',
  'Pos',
  'Age',
  'Min',
  'PrgC',
  'PrgP',
  'PrgR',
  'G+A',
  'xG+xAG'
]

for (const column of requiredColumns) {
  if (!parsed.meta.fields.includes(column)) {
    throw new Error(`Missing CSV column: ${column}`)
  }
}

export const comparisonPlayers = parsed.data

  .filter(row =>
    row.Player &&
    Number(row.Min) > 0
  )

  .map(row => {

    const minutes = Number(row.Min)

    const per90 = value =>
      Number(value) * 90 / minutes

    return {
      name: row.Player,
      club: row.Squad,
      position: row.Pos,
      age: Number(row.Age),
      minutes,

      carries: per90(row.PrgC),
      passes: per90(row.PrgP),
      receptions: per90(row.PrgR),
      goals: per90(row['G+A']),

      // Already per 90 in the original CSV.
      expected: Number(row['xG+xAG'])
    }
  })

// =========================================
// EXISTING MATCHUPS
// =========================================

export const matchupNames = {
  pedvfra: [
    'Pedri',
    'Davide Frattesi'
  ],

  lewvabraham: [
    'Robert Lewandowski',
    'Tammy Abraham'
  ],

  jongvbelli: [
    'Frenkie de Jong',
    'Jude Bellingham'
  ],

  harryvraphinha: [
    'Harry Kane',
    'Raphinha'
  ],

  mbappevyamal: [
    'Kylian Mbappé',
    'Lamine Yamal'
  ]
}

// =========================================
// PLAYER LOOKUP
// =========================================

export function getPlayer(name) {
  return comparisonPlayers.find(
    player => player.name === name
  )
}

export function getMatchup(key) {
  const names = matchupNames[key] ?? []

  return names
    .map(getPlayer)
    .filter(Boolean)
}

// =========================================
// GROUPED BAR CHART
// =========================================

export function getBarData(key) {
  const [first, second] = getMatchup(key)

  if (!first || !second) return []

  return metrics.map(metric => ({
    metric: metric.short,
    fullMetric: metric.label,
    first: first[metric.key],
    second: second[metric.key]
  }))
}

// =========================================
// PERCENTILE NORMALIZATION
// =========================================

// Midrank percentile against all dataset players.
// Tied values receive the same percentile.

export function getPercentile(value, metricKey) {

  const values = comparisonPlayers
    .map(player => player[metricKey])
    .filter(Number.isFinite)

  if (!values.length || !Number.isFinite(value)) {
    return 0
  }

  const below = values.filter(
    item => item < value
  ).length

  const equal = values.filter(
    item => item === value
  ).length

  return (
    (below + equal * 0.5) /
    values.length
  ) * 100
}

// =========================================
// RADAR CHART
// =========================================

export function getRadarData(key) {

  const [first, second] = getMatchup(key)

  if (!first || !second) return []

  return metrics.map(metric => ({

    metric: metric.radar,

    fullMetric: metric.label,

    first: getPercentile(
      first[metric.key],
      metric.key
    ),

    second: getPercentile(
      second[metric.key],
      metric.key
    )
  }))
}

// =========================================
// ORIGINAL MODEL FEATURE IMPORTANCE
// =========================================

// Exact top-five values recovered from the saved
// Random Forest notebook output.
//
// Do not normalize these to sum to 100.
// They are shares of the entire model importance.

export const featureImportance = [
  {
    feature: 'Minutes played',
    originalFeature: 'Min',
    importance: 22.5423
  },
  {
    feature: 'Progressive carries',
    originalFeature: 'PrgC',
    importance: 14.9919
  },
  {
    feature: 'Progressive passes',
    originalFeature: 'PrgP',
    importance: 12.4102
  },
  {
    feature: 'Progressive receptions',
    originalFeature: 'PrgR',
    importance: 8.7512
  },
  {
    feature: 'Goals + assists per 90',
    originalFeature: 'Goals_per_min',
    importance: 7.1764
  }
]