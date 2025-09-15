import AboutSection from './About'
import './App.css'
import CtaSection from './Cta'
import DestinationsSection from './Destinations'
import Header from './Header'
import HeroSection from './Hero'
import HowToWork from './HowToWork'
import LoginPage from './Login'
import TripsPage from './Trips'
import TripsDetailsPage from './TripsDetails'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

function App() {

  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={
          <>
            <div className="page-wrapper">
              <HeroSection />
              <AboutSection />
              <DestinationsSection />
              <HowToWork />
              <CtaSection />
            </div>
          </>
        } />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/trips" element={<TripsPage />} />
        <Route path="/trips-details/:id" element={<TripsDetailsPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
