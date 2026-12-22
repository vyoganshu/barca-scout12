import { useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'

import Navbar from './Navbar.jsx'
import Home from './Home.jsx'
import Compare from './Compare.jsx'
import ViewPlayers from './ViewPlayers.jsx'
import VotePage from './Votepage.jsx'

import './App.css'

export default function App() {
  const [collapsed, setCollapsed] = useState(true)
  const location = useLocation()

  return (
    <div className={`scout-shell ${collapsed ? 'is-collapsed' : ''}`}>

      {/* Animated background */}
      <div className="scout-ambient" aria-hidden="true" />

      {/* Global sidebar */}
      <Navbar
        collapsed={collapsed}
        onToggle={() => setCollapsed(value => !value)}
      />

      {/* Page content */}
      <main className="scout-main">
        <div className="scout-page" key={location.pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/view-players" element={<ViewPlayers />} />
            <Route path="/vote" element={<VotePage />} />
          </Routes>
        </div>
      </main>

    </div>
  )
}