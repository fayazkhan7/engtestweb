import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import TestIntroduction from './pages/TestIntroduction'
import Assessment from './pages/Assessment'
import Results from './pages/Results'
import Review from './pages/Review'
import Header from './components/Header'

function App() {
  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/introduction" element={<TestIntroduction />} />
          <Route path="/assessment" element={<Assessment />} />
          <Route path="/results" element={<Results />} />
          <Route path="/review" element={<Review />} />
        </Routes>
      </main>
    </div>
  )
}

export default App