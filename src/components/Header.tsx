import { Link, useLocation } from 'react-router-dom'
import './Header.css'

function Header() {
  const location = useLocation()
  const isHome = location.pathname === '/'

  return (
    <header className="header" role="banner">
      <div className="header-container">
        <Link to="/" className="header-brand" aria-label="English Proficiency Test - Home">
          <svg className="header-logo" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="currentColor"/>
            <path d="M8 12h16M8 16h12M8 20h16" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
          <span className="header-title">English Proficiency Test</span>
        </Link>

        <nav className="header-nav" aria-label="Main navigation">
          {!isHome && (
            <Link to="/" className="header-link">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              <span>Home</span>
            </Link>
          )}
        </nav>

        <div className="header-attribution">
          English Level Test Organized by FayyazKhan
        </div>
      </div>
    </header>
  )
}

export default Header