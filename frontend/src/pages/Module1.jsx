import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { supabase } from '../lib/supabase'
import {
  Camera,
  TrendingUp,
  RefreshCw,
  ArrowLeftRight,
  Calendar,
  BarChart3,
  ChevronRight,
} from 'lucide-react'

const BACKEND_URL = 'http://localhost:8000'

// ─── Helpers ────────────────────────────────────────────────────────────────

const formatMonth = (ym) => {
  if (!ym) return ''
  const [y, m] = ym.split('-')
  return new Date(y, m - 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' })
}

const shortNum = (n) => {
  if (!n) return '0'
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

// ─── Mini bar chart (shown on hover over a metric) ──────────────────────────

const MiniBarChart = ({ history, label, color }) => {
  if (!history || history.length < 2) return null
  const last6 = history.slice(-6)
  const max = Math.max(...last6.map((d) => d.value), 1)
  const barColors = {
    purple: '#7c3aed',
    blue: '#2563eb',
    green: '#16a34a',
    gray: '#6b7280',
    followers: '#002D72',
  }
  const bar = barColors[color] || '#2563eb'

  return (
    <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white border border-gray-200 rounded-xl shadow-2xl p-4 w-60 pointer-events-none">
      <p className="text-xs font-semibold text-gray-700 mb-3">{label} — Monthly</p>
      <div className="flex items-end gap-1.5 h-16">
        {last6.map(({ month, value }) => (
          <div key={month} className="flex flex-col items-center flex-1 gap-1">
            <span className="text-[9px] text-gray-500 leading-none">{shortNum(value)}</span>
            <div
              className="w-full rounded-t-sm"
              style={{
                height: `${Math.max(Math.round((value / max) * 44), 3)}px`,
                backgroundColor: bar,
              }}
            />
            <span className="text-[9px] text-gray-400 leading-none">{month.slice(5)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Stat badge with hover chart ────────────────────────────────────────────

const StatBadge = ({ label, value, compareValue, compareMode, color, history }) => {
  const [hover, setHover] = useState(false)
  const styles = {
    purple: 'bg-purple-50 text-purple-700',
    blue:   'bg-blue-50 text-blue-700',
    green:  'bg-green-50 text-green-700',
    gray:   'bg-gray-50 text-gray-600',
    navy:   'text-white',
  }
  const diff = compareMode && compareValue != null ? value - compareValue : null

  return (
    <div
      className="relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className={`rounded-lg px-3 py-2 text-center cursor-default select-none ${styles[color]}`}>
        <p className="text-xs font-medium mb-0.5">{label}</p>
        <div className="flex items-center justify-center gap-1">
          <p className="text-lg font-bold">{(value || 0).toLocaleString()}</p>
          {history && history.length > 1 && (
            <TrendingUp size={11} className="opacity-30" />
          )}
        </div>
        {/* Compare row */}
        {compareMode && compareValue != null && (
          <div className="mt-1 pt-1 border-t border-current border-opacity-20">
            <p className="text-sm font-semibold text-amber-600">{(compareValue || 0).toLocaleString()}</p>
            {diff !== null && (
              <p className={`text-[10px] font-medium ${diff > 0 ? 'text-green-600' : diff < 0 ? 'text-red-500' : 'text-gray-400'}`}>
                {diff > 0 ? `+${diff.toLocaleString()}` : diff.toLocaleString()}
              </p>
            )}
          </div>
        )}
      </div>
      {hover && history && history.length > 1 && (
        <MiniBarChart history={history} label={label} color={color} />
      )}
    </div>
  )
}

// ─── School card ─────────────────────────────────────────────────────────────

const SchoolCard = ({ snapshot, compareSnapshot, compareMode, history, selectedMonth, compareMonth }) => {
  const [followerHover, setFollowerHover] = useState(false)
  const followerHistory = history?.follower_count || []
  const followerDiff = compareMode && compareSnapshot
    ? (snapshot.follower_count || 0) - (compareSnapshot.follower_count || 0)
    : null

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      {/* School header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Camera size={16} className="text-pink-500" strokeWidth={1.8} />
            <h3 className="font-semibold text-gray-900">{snapshot.school_name}</h3>
            {snapshot.school_type === 'kings' && (
              <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium">
                Kings'
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-0.5">Instagram</p>
        </div>

        {/* Follower count with hover chart */}
        <div
          className="relative text-right cursor-default"
          onMouseEnter={() => setFollowerHover(true)}
          onMouseLeave={() => setFollowerHover(false)}
        >
          <div className="flex items-center justify-end gap-1">
            <p className="text-2xl font-bold text-gray-900">
              {(snapshot.follower_count || 0).toLocaleString()}
            </p>
            {followerHistory.length > 1 && (
              <TrendingUp size={14} className="opacity-25 text-gray-500" />
            )}
          </div>
          <p className="text-xs text-gray-400">followers</p>

          {/* Compare follower count */}
          {compareMode && compareSnapshot && (
            <div className="mt-1 pt-1 border-t border-gray-100">
              <p className="text-lg font-bold text-amber-600">
                {(compareSnapshot.follower_count || 0).toLocaleString()}
              </p>
              {followerDiff !== null && (
                <p className={`text-xs font-medium ${followerDiff > 0 ? 'text-green-600' : followerDiff < 0 ? 'text-red-500' : 'text-gray-400'}`}>
                  {followerDiff > 0 ? `▲ +${followerDiff.toLocaleString()}` : followerDiff < 0 ? `▼ ${followerDiff.toLocaleString()}` : '— no change'}
                </p>
              )}
            </div>
          )}

          {/* Follower history chart */}
          {followerHover && followerHistory.length > 1 && (
            <MiniBarChart history={followerHistory} label="Followers" color="followers" />
          )}
        </div>
      </div>

      {/* Compare month labels */}
      {compareMode && compareSnapshot && (
        <div className="flex gap-3 mb-2 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-sm bg-gray-800" />
            <span className="text-gray-500">{formatMonth(selectedMonth)}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
            <span className="text-amber-600">{formatMonth(compareMonth)}</span>
          </div>
        </div>
      )}

      {/* Post type badges */}
      <div className="grid grid-cols-3 gap-2">
        <StatBadge
          label="Reels"
          value={snapshot.post_count_reel || 0}
          compareValue={compareSnapshot?.post_count_reel}
          compareMode={compareMode}
          color="purple"
          history={history?.post_count_reel}
        />
        <StatBadge
          label="Carousels"
          value={snapshot.post_count_carousel || 0}
          compareValue={compareSnapshot?.post_count_carousel}
          compareMode={compareMode}
          color="blue"
          history={history?.post_count_carousel}
        />
        <StatBadge
          label="Static"
          value={snapshot.post_count_static || 0}
          compareValue={compareSnapshot?.post_count_static}
          compareMode={compareMode}
          color="green"
          history={history?.post_count_static}
        />
      </div>

      {/* Total Posts summary */}
      {(() => {
        const total        = (snapshot.post_count_reel || 0) + (snapshot.post_count_carousel || 0) + (snapshot.post_count_static || 0)
        const compareTotal = compareSnapshot
          ? (compareSnapshot.post_count_reel || 0) + (compareSnapshot.post_count_carousel || 0) + (compareSnapshot.post_count_static || 0)
          : null
        const diff = compareMode && compareTotal != null ? total - compareTotal : null
        return (
          <div
            className="mt-2 rounded-lg px-4 py-2.5 flex items-center justify-between"
            style={{ backgroundColor: '#002D72' }}
          >
            <span className="text-xs font-semibold text-white opacity-80 uppercase tracking-wider">
              Total Posts
            </span>
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-white">{total}</span>
              {compareMode && compareTotal != null && (
                <div className="flex items-center gap-2 border-l border-white border-opacity-20 pl-3">
                  <span className="text-sm font-semibold text-amber-300">{compareTotal}</span>
                  {diff !== null && (
                    <span className={`text-xs font-semibold ${diff > 0 ? 'text-green-300' : diff < 0 ? 'text-red-300' : 'text-white opacity-50'}`}>
                      {diff > 0 ? `+${diff}` : diff === 0 ? '—' : diff}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )
      })()}

      {snapshot.source_url && (
        <a
          href={snapshot.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-500 hover:underline mt-3 block"
        >
          View source →
        </a>
      )}
    </div>
  )
}

// ─── Main page ───────────────────────────────────────────────────────────────

// Build a list of the last 12 months for the scrape picker
const buildMonthOptions = () => {
  const options = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    options.push({ value, label: formatMonth(value) })
  }
  return options
}

const Module1 = () => {
  const [allSnapshots, setAllSnapshots] = useState([])
  const [loading, setLoading] = useState(true)
  const [scraping, setScraping] = useState(false)
  const [scrapeStatus, setScrapeStatus] = useState(null)
  const [availableMonths, setAvailableMonths] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(null)
  const [compareMode, setCompareMode] = useState(false)
  const [compareMonth, setCompareMonth] = useState(null)
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [scrapeMonth, setScrapeMonth] = useState('') // month to scrape (empty = current)

  useEffect(() => {
    fetchAllData()
    fetchScrapeStatus()
  }, [])

  const fetchAllData = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('social_media_snapshots')
      .select('*')
      .eq('platform', 'instagram')
      .order('scraped_at', { ascending: false })
      .limit(500)

    if (data) {
      setAllSnapshots(data)

      // Derive available months from the data
      const months = [...new Set(data.map((s) => s.scraped_at.slice(0, 7)))]
        .sort()
        .reverse()
      setAvailableMonths(months)

      if (months.length > 0) {
        setSelectedMonth((prev) => prev || months[0])
        setCompareMonth((prev) => prev || (months[1] || null))
      }
    }
    setLoading(false)
  }

  // Get the latest snapshot per school for a given month.
  // For Kings' schools, deduplicate by keeping only the one with the highest follower count.
  const getMonthSnapshots = (month) => {
    if (!month) return []
    const monthData = allSnapshots.filter((s) => s.scraped_at.startsWith(month))

    // Deduplicate: keep latest per school_id
    const seenId = new Map()
    monthData.forEach((s) => {
      if (!seenId.has(s.school_id) || s.scraped_at > seenId.get(s.school_id).scraped_at) {
        seenId.set(s.school_id, s)
      }
    })

    // For Kings' type: collapse all 3 school IDs into one entry (use highest followers)
    const rows = Array.from(seenId.values())
    const kingsRows = rows.filter((s) => s.school_type === 'kings')
    const nonKings = rows.filter((s) => s.school_type !== 'kings')

    // Collapse multiple Kings' rows into one (highest follower count wins)
    const bestKings = kingsRows.length > 0
      ? kingsRows.reduce((a, b) => (a.follower_count || 0) >= (b.follower_count || 0) ? a : b)
      : null

    // Sort competitors alphabetically for consistent ordering
    const sortedCompetitors = nonKings.sort((a, b) =>
      (a.school_name || '').localeCompare(b.school_name || '')
    )

    // Kings' Education always first
    return bestKings ? [bestKings, ...sortedCompetitors] : sortedCompetitors
  }

  // Build per-school historical data for charts.
  // Returns: { [school_id]: { follower_count: [{month, value}], ... } }
  const buildHistory = () => {
    const history = {}
    const METRICS = [
      'follower_count',
      'post_count_reel',
      'post_count_carousel',
      'post_count_static',
    ]

    // Group latest snapshot per school per month
    const monthMap = {} // { month: { school_id: snapshot } }
    allSnapshots.forEach((s) => {
      const month = s.scraped_at.slice(0, 7)
      if (!monthMap[month]) monthMap[month] = {}
      const existing = monthMap[month][s.school_id]
      if (!existing || s.scraped_at > existing.scraped_at) {
        monthMap[month][s.school_id] = s
      }
    })

    Object.entries(monthMap).forEach(([month, schoolMap]) => {
      Object.entries(schoolMap).forEach(([schoolId, snap]) => {
        if (!history[schoolId]) {
          history[schoolId] = {}
          METRICS.forEach((m) => (history[schoolId][m] = []))
        }
        METRICS.forEach((m) => {
          history[schoolId][m].push({ month, value: snap[m] || 0 })
        })
      })
    })

    // Sort each metric array by month ascending
    Object.values(history).forEach((schoolH) => {
      METRICS.forEach((m) => {
        schoolH[m].sort((a, b) => a.month.localeCompare(b.month))
      })
    })

    return history
  }

  const fetchScrapeStatus = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/scrape/status`)
      const data = await res.json()
      setScrapeStatus(data.log)
    } catch {
      // backend not running
    }
  }

  const handleRefreshNow = async () => {
    setScraping(true)
    const monthLabel = scrapeMonth ? formatMonth(scrapeMonth) : 'current month'
    try {
      await fetch(`${BACKEND_URL}/api/scrape/module1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: scrapeMonth || null }),
      })
      alert(
        `Scrape started for ${monthLabel}! A browser window will open and visit each Instagram profile. This takes 3–5 minutes. The dashboard will update automatically.`
      )
      const interval = setInterval(async () => {
        await fetchAllData()
        await fetchScrapeStatus()
        const statusRes = await fetch(`${BACKEND_URL}/api/scrape/status`)
        const statusData = await statusRes.json()
        if (
          statusData.log?.status === 'success' ||
          statusData.log?.status === 'failed'
        ) {
          clearInterval(interval)
          setScraping(false)
        }
      }, 15000)
    } catch {
      alert('Could not connect to the backend. Make sure it is running on port 8000.')
      setScraping(false)
    }
  }

  const history = buildHistory()
  const currentSnaps = getMonthSnapshots(selectedMonth).filter(
    (s) => schoolFilter === 'all' || s.school_type === schoolFilter
  )
  const compareSnaps = compareMode ? getMonthSnapshots(compareMonth) : []

  return (
    <Layout>
      <div className="p-8">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Social Media Dashboard</h1>
            <p className="text-gray-500 mt-1 text-sm">
              Instagram followers and post breakdown — Kings' and competitors
            </p>
          </div>
          {/* Scrape controls: month picker + button */}
          <div className="flex items-center gap-2">
            <div className="flex flex-col items-end gap-1">
              <select
                value={scrapeMonth}
                onChange={(e) => setScrapeMonth(e.target.value)}
                disabled={scraping}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="">Current month</option>
                {buildMonthOptions().slice(1).map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              {scrapeMonth && (
                <span className="text-xs text-amber-600 font-medium">Historical scrape</span>
              )}
            </div>
            <button
              onClick={handleRefreshNow}
              disabled={scraping}
              className="text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
              style={{ backgroundColor: '#002D72' }}
              onMouseEnter={e => { if (!scraping) e.currentTarget.style.backgroundColor = '#001E50' }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#002D72' }}
            >
              {scraping ? (
                <><RefreshCw size={14} className="animate-spin" /> Scraping...</>
              ) : (
                <><RefreshCw size={14} /> Refresh Now</>
              )}
            </button>
          </div>
        </div>

        {/* ── Status bar ──────────────────────────────────────────────────── */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl px-5 py-3 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-500">
              Viewing:{' '}
              <span className="text-gray-800 font-medium">
                {selectedMonth ? formatMonth(selectedMonth) : 'No data yet'}
              </span>
            </span>
            {scrapeStatus && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  scrapeStatus.status === 'success'
                    ? 'bg-green-100 text-green-700'
                    : scrapeStatus.status === 'running'
                    ? 'bg-blue-100 text-blue-700 animate-pulse'
                    : 'bg-red-100 text-red-600'
                }`}
              >
                {scrapeStatus.status}
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400">
            {availableMonths.length} month{availableMonths.length !== 1 ? 's' : ''} of data
          </span>
        </div>

        {/* ── Controls row ────────────────────────────────────────────────── */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">

          {/* Month picker */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500 font-medium whitespace-nowrap flex items-center gap-1.5"><Calendar size={14} /> Month:</label>
            <select
              value={selectedMonth || ''}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonth(m)}
                </option>
              ))}
              {availableMonths.length === 0 && (
                <option value="">No data yet</option>
              )}
            </select>
          </div>

          {/* Compare toggle */}
          <button
            onClick={() => setCompareMode((v) => !v)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
              compareMode
                ? 'bg-amber-500 text-white border-amber-500 shadow-md'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
            }`}
          >
            <ArrowLeftRight size={14} strokeWidth={2} />
            Compare
          </button>

          {/* Compare month picker */}
          {compareMode && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-amber-600 font-medium">vs:</span>
              <select
                value={compareMonth || ''}
                onChange={(e) => setCompareMonth(e.target.value)}
                className="border border-amber-300 rounded-lg px-3 py-1.5 text-sm text-amber-700 bg-amber-50 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {availableMonths
                  .filter((m) => m !== selectedMonth)
                  .map((m) => (
                    <option key={m} value={m}>
                      {formatMonth(m)}
                    </option>
                  ))}
                {availableMonths.length <= 1 && (
                  <option value="">Only 1 month available</option>
                )}
              </select>
            </div>
          )}

          {/* School type filter */}
          <div className="flex bg-gray-100 rounded-lg p-1 gap-1 ml-auto">
            {['all', 'kings', 'competitor'].map((f) => (
              <button
                key={f}
                onClick={() => setSchoolFilter(f)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  schoolFilter === f
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {f === 'kings' ? "Kings'" : f === 'competitor' ? 'Competitors' : 'All Schools'}
              </button>
            ))}
          </div>
        </div>

        {/* ── Content ─────────────────────────────────────────────────────── */}
        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading data...</div>
        ) : currentSnaps.length === 0 ? (
          <div className="text-center py-16">
            <BarChart3 size={48} className="text-gray-300 mb-4 mx-auto" strokeWidth={1.2} />
            <h3 className="text-gray-700 font-semibold mb-2">No data yet</h3>
            <p className="text-gray-400 text-sm mb-6">
              Click "Refresh Now" above to run the first scrape.
            </p>
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 max-w-md mx-auto text-left">
              <p className="text-blue-700 text-sm font-medium mb-2">To start collecting data:</p>
              <ol className="text-blue-600 text-sm space-y-1 list-decimal list-inside">
                <li>Open PowerShell in the <code className="bg-blue-100 px-1 rounded">backend</code> folder</li>
                <li>Run: <code className="bg-blue-100 px-1 rounded">py -3.12 -m uvicorn main:app --reload --port 8000</code></li>
                <li>Come back here and click "Refresh Now"</li>
              </ol>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {currentSnaps.map((snap) => {
              const compareSnap = compareMode
                ? compareSnaps.find((s) => s.school_id === snap.school_id)
                : null
              return (
                <SchoolCard
                  key={snap.school_id}
                  snapshot={snap}
                  compareSnapshot={compareSnap}
                  compareMode={compareMode}
                  history={history[snap.school_id]}
                  selectedMonth={selectedMonth}
                  compareMonth={compareMonth}
                />
              )
            })}
            {currentSnaps.length % 2 !== 0 && (
              <div /> /* empty cell to keep grid balanced */
            )}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default Module1
