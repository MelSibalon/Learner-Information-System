import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/dashboard', label: 'Dashboard',  icon: '📊' },
  { path: '/learners',  label: 'Learners',   icon: '🎓' },
  { path: '/academics', label: 'Academics',  icon: '📚' },
  { path: '/grades',    label: 'Grades',     icon: '📝' },
  { path: '/attendance',label: 'Attendance', icon: '📅' },
]

const pageMeta = {
  '/dashboard':  { title: 'Dashboard',  desc: 'Overview & statistics' },
  '/learners':   { title: 'Learners',   desc: 'Manage learner profiles' },
  '/academics':  { title: 'Academics',  desc: 'Subjects, sections & enrollment' },
  '/grades':     { title: 'Grades',     desc: 'Record & view learner grades' },
  '/attendance': { title: 'Attendance', desc: 'Track daily attendance' },
}

export default function Layout({ children }) {
  const location = useLocation()
  const meta = pageMeta[location.pathname] || { title: 'LIS', desc: '' }
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const closeSidebar = () => setSidebarOpen(false)
  const today = new Date().toLocaleDateString('en-PH', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
  })

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay${sidebarOpen ? ' active' : ''}`}
        onClick={closeSidebar}
      />

      {/* Sidebar */}
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-text">
            <h1>🏫 School LIS</h1>
            <p>Learners Info System</p>
          </div>
          <button className="sidebar-close-btn" onClick={closeSidebar} aria-label="Close menu">✕</button>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-label">Main Menu</span>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeSidebar}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div>📆 S.Y. 2025–2026</div>
          <div style={{ marginTop: 2 }}>v1.0.0 • School LIS</div>
        </div>
      </aside>

      {/* Main content */}
      <div className="main-content">
        <header className="page-header">
          <div className="header-left">
            <button
              className="hamburger-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              ☰
            </button>
            <div className="page-header-info">
              <h2>{meta.title}</h2>
              <p>{meta.desc}</p>
            </div>
          </div>
          <span className="header-date">{today}</span>
        </header>

        <main className="page-body">
          {children}
        </main>
      </div>
    </>
  )
}
