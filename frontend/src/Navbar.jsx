import { NavLink } from 'react-router-dom'

import {
  LayoutDashboard,
  ScanSearch,
  ArrowLeftRight,
  Vote,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react'

import logo from './images/barca_final_logo.png'
import './Navbar.css'

const links = [
  {
    to: '/',
    label: 'Overview',
    Icon: LayoutDashboard
  },
  {
    to: '/view-players',
    label: 'Discover players',
    Icon: ScanSearch
  },
  {
    to: '/compare',
    label: 'Compare players',
    Icon: ArrowLeftRight
  },
  {
    to: '/vote',
    label: 'Who fits Barça?',
    Icon: Vote
  }
]

export default function Navbar({ collapsed, onToggle }) {
  const ToggleIcon = collapsed
    ? PanelLeftOpen
    : PanelLeftClose

  return (
    <aside className="scout-sidebar scout-glass">

      {/* Brand */}

      <NavLink
        to="/"
        className="scout-brand"
        aria-label="Barça Scout home"
      >
        <div className="scout-brand-mark">
          <img src={logo} alt="FC Barcelona" />
        </div>

        <div className="scout-brand-copy">
          <strong>BARÇA SCOUT.</strong>
          <small>Football intelligence</small>
        </div>
      </NavLink>

      <div className="scout-nav-divider" />

      {/* Navigation */}

      <span className="scout-nav-heading">
        Workspace
      </span>

      <nav
        className="scout-nav"
        aria-label="Main navigation"
      >
        {links.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className="scout-nav-link"
            aria-label={label}
          >
            <Icon
              size={22}
              strokeWidth={1.75}
              aria-hidden="true"
            />

            <span className="scout-nav-label">
              {label}
            </span>

            <span
              className="scout-nav-tooltip"
              aria-hidden="true"
            >
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom controls */}

      <div className="scout-sidebar-bottom">

        <div className="scout-club-signature">
          <span>Més que un club.</span>
          <small>Independent fan project</small>
        </div>

        <div className="scout-nav-divider" />

        <button
          type="button"
          className="scout-collapse"
          onClick={onToggle}
          aria-label={
            collapsed ? 'Expand sidebar' : 'Collapse sidebar'
          }
          aria-expanded={!collapsed}
        >
          <ToggleIcon size={21} strokeWidth={1.75} />

          <span className="scout-nav-label">
            Collapse sidebar
          </span>

          <span
            className="scout-nav-tooltip"
            aria-hidden="true"
          >
            {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          </span>
        </button>

      </div>

    </aside>
  )
}