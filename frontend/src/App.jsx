import { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Register from './Register'
import AccountType from './AccountType'
import PharmacyDashboard from './PharmacyDashboard'
import HospitalDashboard from './HospitalDashboard'
import './App.css'

import {
  Pill,
  Droplet,
  Hospital,
  Search,
  MapPin,
  HeartHandshake
} from 'lucide-react'

// Backend URL: uses the .env value if present, otherwise localhost
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Builds a Google Maps link: user's location -> destination
function getDirectionsUrl(origin, destLat, destLng) {
  const base = 'https://www.google.com/maps/dir/?api=1'
  const destination = `&destination=${destLat},${destLng}&travelmode=driving`

  if (origin) {
    return `${base}&origin=${origin.latitude},${origin.longitude}${destination}`
  }

  return `${base}${destination}`
}


// MediFind logo
function MediFindLogo() {
  return (
    <Link to="/" className="logo">
      <img
        src="/medifind-logo.png"
        alt="MediFind"
        className="logo-image"
      />
    </Link>
  )
}


// Home Page
function HomePage() {
  const navigate = useNavigate()

  // Medicine search
  const [medicineName, setMedicineName] = useState('')
  const [medicines, setMedicines] = useState([])
  const [medicineMessage, setMedicineMessage] = useState('')

  // Blood search
  const [bloodGroup, setBloodGroup] = useState('')
  const [bloodLocation, setBloodLocation] = useState('')
  const [bloodData, setBloodData] = useState([])
  const [bloodMessage, setBloodMessage] = useState('')

  // Authentication
  const [showAuth, setShowAuth] = useState(false)
  const [authMode, setAuthMode] = useState('login')

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('medifindUser')) || null
    } catch {
      return null
    }
  })

  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [userLocation, setUserLocation] = useState(null)

  // Nearby pharmacies (asks for location when the page opens)
  const [nearbyPharmacies, setNearbyPharmacies] = useState([])
  const [nearbyMessage, setNearbyMessage] = useState('Getting your location...')

  useEffect(() => {
    if (!navigator.geolocation) {
      setNearbyMessage('Location is not supported by this browser.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          setUserLocation({ latitude, longitude })

          const response = await fetch(
            `${API_URL}/api/pharmacies?latitude=${latitude}&longitude=${longitude}`
          )
          const data = await response.json()

          if (!response.ok) {
            setNearbyMessage(data.message || 'Could not load pharmacies.')
            return
          }

          setNearbyPharmacies(data.pharmacies || [])
          setNearbyMessage('')
        } catch (error) {
          console.error('Nearby pharmacies error:', error)
          setNearbyMessage('Unable to connect to server.')
        }
      },
      (error) => {
        console.error('Location error:', error)
        setNearbyMessage(
          error.code === 1
            ? 'Location permission was denied. Please allow location access.'
            : 'Unable to get your current location.'
        )
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    )
  }, [])

  // =====================================================
  // SEARCH MEDICINES USING CURRENT LOCATION
  // =====================================================

  const searchMedicines = async () => {
    if (!medicineName.trim()) {
      setMedicineMessage('Please enter medicine name.')
      setMedicines([])
      return
    }

    if (!navigator.geolocation) {
      setMedicineMessage('Location is not supported by this browser.')
      setMedicines([])
      return
    }

    setMedicineMessage('Getting your current location...')

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          setUserLocation({ latitude, longitude })

          const response = await fetch(
            `${API_URL}/api/medicines/search?name=${encodeURIComponent(
              medicineName
            )}&latitude=${latitude}&longitude=${longitude}`
          )

          const data = await response.json()

          if (!response.ok) {
            setMedicineMessage(data.message || 'Medicine search failed.')
            setMedicines([])
            return
          }

          const results = data.medicines || []

          // Backend returns results sorted from nearest to farthest
          setMedicines(results)

          if (results.length > 0) {
            setMedicineMessage(
              `${results.length} medicine(s) found, nearest first!`
            )
          } else {
            setMedicineMessage('No medicines found nearby.')
          }
        } catch (error) {
          console.error('Medicine search error:', error)
          setMedicineMessage('Unable to connect to server.')
          setMedicines([])
        }
      },

      // Location error
      (error) => {
        console.error('Location error:', error)

        if (error.code === 1) {
          setMedicineMessage(
            'Location permission was denied. Please allow location access.'
          )
        } else if (error.code === 2) {
          setMedicineMessage('Unable to determine your current location.')
        } else if (error.code === 3) {
          setMedicineMessage('Location request timed out. Please try again.')
        } else {

          setMedicineMessage('Unable to get your current location.')
        }

        setMedicines([])
      },

      // Location options
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    )
  }


  // =====================================================
  // SEARCH BLOOD AVAILABILITY
  // ===========================================
   const searchBlood = async () => {
  if (!bloodGroup) {
    setBloodMessage('Please select a blood group.')
    setBloodData([])
    return
  }

  if (!navigator.geolocation) {
    setBloodMessage('Location is not supported by this browser.')
    setBloodData([])
    return
  }

  setBloodMessage('Getting your current location...')
  setBloodData([])

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude } = position.coords
          setUserLocation({ latitude, longitude })

        const response = await fetch(
          `${API_URL}/api/blood/availability?group=${encodeURIComponent(
            bloodGroup
          )}&latitude=${latitude}&longitude=${longitude}`
        )

        const data = await response.json()

        if (!response.ok) {
          setBloodMessage(
            data.message || 'Blood search failed.'
          )
          setBloodData([])
          return
        }

        const results = data.facilities || []

        setBloodData(results)

        if (results.length > 0) {
          setBloodMessage(
            `${results.length} blood facility(s) found, nearest first!`
          )
        } else {
          setBloodMessage(
            'No blood availability found for this blood group.'
          )
        }

      } catch (error) {
        console.error('Blood search error:', error)
        setBloodMessage('Unable to connect to server.')
        setBloodData([])
      }
    },

    (error) => {
      console.error('Location error:', error)

      if (error.code === 1) {
        setBloodMessage(
          'Location permission was denied. Please allow location access.'
        )
      } else if (error.code === 2) {
        setBloodMessage(
          'Unable to determine your current location.'
        )
      } else if (error.code === 3) {
        setBloodMessage(
          'Location request timed out. Please try again.'
        )
      } else {
        setBloodMessage(
          'Unable to get your current location.'
        )
      }

      setBloodData([])
    },

    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000
    }
  )
}
       
  // =====================================================
  // LOGIN / REGISTRATION
  // =====================================================

  const handleAuth = async (e) => {
    e.preventDefault()

    setAuthMessage('')
    setAuthLoading(true)

    const endpoint = authMode === 'login' ? 'login' : 'register'

    const requestData =
      authMode === 'login'
        ? { email: authEmail, password: authPassword }
        : { name: authName, email: authEmail, password: authPassword }

    try {
      const response = await fetch(`${API_URL}/api/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      })

      const data = await response.json()

      if (!response.ok) {
        setAuthMessage(data.message || 'Something went wrong.')
        return
      }

      localStorage.setItem('medifindToken', data.token || '')
      localStorage.setItem('medifindUser', JSON.stringify(data.user))

      setUser(data.user)
      setShowAuth(false)

      setAuthName('')
      setAuthEmail('')
      setAuthPassword('')

      if (data.user.role === 'pharmacy') {
        navigate('/pharmacy-dashboard')
      } else if (data.user.role === 'hospital') {
        navigate('/hospital-dashboard')
      } else {
        navigate('/')
      }
    } catch (error) {
      console.error('Authentication error:', error)
      setAuthMessage('Unable to connect to server. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }


  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem('medifindToken')
    localStorage.removeItem('medifindUser')

    setUser(null)

    navigate('/')
  }


  // =====================================================
  // OPEN LOGIN / REGISTER POPUP
  // =====================================================

  const openAuth = (mode) => {
    setAuthMode(mode)
    setAuthMessage('')
    setAuthName('')
    setAuthEmail('')
    setAuthPassword('')
    setShowAuth(true)
  }


  // =====================================================
  // MAIN PAGE
  // =====================================================

  return (
    <div className="app">

      {/* NAVIGATION */}

      <nav className="navbar">

        <MediFindLogo />

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#medicine">Medicines</a>
          <a href="#blood">Blood Availability</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-auth">
          {user ? (
            <>
              <span className="welcome-user">Hi, {user.name}</span>

              <button className="login-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="login-btn"
                onClick={() => openAuth('login')}
              >
                Login
              </button>

              <Link to="/register" className="register-nav-btn">
                Register
              </Link>
            </>
          )}
        </div>

      </nav>


      {/* HERO SECTION */}

      <section className="hero" id="home">

        <div className="hero-content">

          <span className="hero-label">
            YOUR HEALTHCARE SEARCH PARTNER
          </span>

          <h1>
            Find What You Need,
            <br />
            <span>Near You.</span>
          </h1>

          <p>
            Find nearby medicine availability and check blood
            availability at hospitals with MediFind.
            Healthcare information, made easier to access.
          </p>

          <div className="hero-actions">
            <a href="#medicine" className="hero-primary-btn">
              Explore Medicines
              <span>→</span>
            </a>

            <a href="#blood" className="hero-secondary-btn">
              Check Blood Availability
            </a>
          </div>

          <div className="hero-trust">
            <span>✓</span>
            Simple searches

            <span>✓</span>
            Location-based results
          </div>

        </div>

        <div className="hero-image">

          <div className="hero-decoration decoration-one"></div>
          <div className="hero-decoration decoration-two"></div>

          <div className="hero-medical-card">

            <div className="hero-medical-icon">
              <img
                src="/medifind-logo.png"
                alt="MediFind Logo"
                className="hero-logo-image"
              />
            </div>

            <h2>Healthcare Within Reach</h2>

            <p>Search. Find. Get Care.</p>

            <div className="hero-card-features">

              <div>
                <Pill
                  size={32}
                  strokeWidth={2}
                  style={{ color: '#0d9488', stroke: '#0d9488' }}
                />
                <strong>Medicines</strong>
              </div>

              <div>
                <Droplet
                  size={32}
                  strokeWidth={2}
                  style={{ color: '#e05268', stroke: '#e05268' }}
                />
                <strong>Blood</strong>
              </div>

              <div>
                <Hospital
                  size={32}
                  strokeWidth={2}
                  style={{ color: '#2563eb', stroke: '#2563eb' }}
                />
                <strong>Hospitals</strong>
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* AVAILABILITY SECTION */}

      <section className="availability-section" id="availability">

        <div className="section-heading">

          <span className="section-label">
            FIND HEALTHCARE RESOURCES
          </span>

          <h2>What Are You Looking For?</h2>

          <p>
            Search for medicines and check blood availability
            in your preferred location.
          </p>

        </div>

        <div className="search-sections">


          {/* MEDICINE SEARCH */}

          <section className="search-panel medicine-panel" id="medicine">

            <div className="search-panel-top">

              <div className="search-panel-icon">
                <Pill size={30} color="#0d9488" strokeWidth={2} />
              </div>

              <span className="availability-tag">MEDICINE SEARCH</span>

            </div>

            <h2>Find Medicines Nearby</h2>

            <p className="section-description">
              Search for medicines and discover pharmacies
              where they are available. Your current location
              is used to show the nearest results first.
            </p>

            <div className="search-box">

              <label>Medicine Name</label>

              <input
                type="text"
                placeholder="e.g. Paracetamol"
                value={medicineName}
                onChange={(e) => setMedicineName(e.target.value)}
              />

              <button onClick={searchMedicines}>
                Search Medicines
                <span>→</span>
              </button>

            </div>

            <p className="search-message">{medicineMessage}</p>

            <div className="search-results">

              {medicines.map((medicine) => (

                <div
                  className="result-card"
                  key={`${medicine.id}-${medicine.pharmacy_id}`}
                >

                  <div className="card-icon">
                    <Pill size={26} color="#0d9488" strokeWidth={2} />
                  </div>

                  <h3>{medicine.name}</h3>

                  <p>
                    <strong>Category:</strong> {medicine.category}
                  </p>

                  <p>
                    <strong>Price:</strong>{' '}
                    {medicine.price
                      ? `₹${medicine.price}`
                      : 'Not available'}
                  </p>

                  <p>
                    <strong>Available:</strong> {medicine.quantity} units
                  </p>

                  <p>
                    <strong>Pharmacy:</strong> {medicine.pharmacy_name}
                  </p>

                  <p>
                    <strong>Location:</strong> {medicine.pharmacy_address}
                  </p>

                  <p>
                    <strong>Distance:</strong>{' '}
                    {medicine.distance_km != null &&
                    !Number.isNaN(Number(medicine.distance_km))
                      ? `${Number(medicine.distance_km).toFixed(1)} km`
                      : 'Distance unavailable'}
                  </p>

                  <a
                    href={getDirectionsUrl(userLocation, medicine.latitude, medicine.longitude)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="map-button"
                  >
                    📍 Get Directions
                  </a>

                </div>

              ))}

            </div>

          </section>


          {/* BLOOD SEARCH */}

          <section className="search-panel blood-panel" id="blood">

            <div className="search-panel-top">

              <div className="search-panel-icon blood-search-icon">
                <Droplet size={30} color="#e05268" strokeWidth={2} />
              </div>

              <span className="availability-tag blood-tag">
                BLOOD SEARCH
              </span>

            </div>

            <h2>Check Blood Availability</h2>

            <p className="section-description">
              Check available blood groups at hospitals
              and blood banks in your location.
            </p>

            <div className="search-box">

              <label>Blood Group</label>

              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>

              <button onClick={searchBlood}>
                Search Blood
                <span>→</span>
              </button>

            </div>

            <p className="search-message">{bloodMessage}</p>

            <div className="search-results">

  {bloodData.map((blood, index) => (

    <div
      className="result-card"
      key={`${blood.id}-${index}`}
    >

      <div className="card-icon">
        <Droplet
          size={26}
          color="#e05268"
          strokeWidth={2}
        />
      </div>

      <h3>{blood.blood_group} Blood</h3>

      <p>
        <strong>Available Units:</strong>{' '}
        {blood.quantity_units ?? 'Not available'}
      </p>

      <p>
        <strong>Hospital / Blood Bank:</strong>{' '}
        {blood.name}
      </p>

      <p>
        <strong>Location:</strong>{' '}
        {blood.address || 'Address not available'}
      </p>

      {blood.phone && (
        <p>
          <strong>Phone:</strong>{' '}
          {blood.phone}
        </p>
      )}
{blood.distance_km !== undefined && (
  <p>
    <strong>Distance:</strong>{' '}
    {blood.distance_km.toFixed(2)} km
  </p>
)}
      <a
        href={getDirectionsUrl(userLocation, blood.latitude, blood.longitude)}
        target="_blank"
        rel="noopener noreferrer"
        className="map-button"
      >
        📍 Get Directions
      </a>

    </div>

  ))}

</div>
          </section>

        </div>

      </section>


      {/* HOW MEDIFIND WORKS */}

      <section className="how-it-works" id="how-it-works">

        <div className="section-heading">

          <span className="section-label">SIMPLE AND CONVENIENT</span>

          <h2>How MediFind Works</h2>

          <p>
            Access healthcare availability information
            through three simple steps.
          </p>

        </div>

        <div className="steps-grid">

          <div className="step-card">
            <div className="step-number">01</div>
            <div className="step-icon">
              <Search size={32} color="#0d9488" strokeWidth={2} />
            </div>
            <h3>Search</h3>
            <p>
              Enter the medicine or blood group you need
              along with your location.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <div className="step-icon">
              <MapPin size={32} color="#2563eb" strokeWidth={2} />
            </div>
            <h3>Discover</h3>
            <p>
              Explore available medicine and blood
              information from listed healthcare providers.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <div className="step-icon">
              <HeartHandshake size={32} color="#0d9488" strokeWidth={2} />
            </div>
            <h3>Connect</h3>
            <p>
              Find the pharmacy or hospital providing
              the availability information.
            </p>
          </div>

        </div>

      </section>


      {/* HEALTHCARE SERVICES */}

      <section className="nearby" id="nearby">

        <div className="nearby-heading">

          <span className="nearby-label">HEALTHCARE SERVICES</span>

          <h2>Healthcare Resources</h2>

          <p>
            Explore healthcare facilities and resources
            that help make essential information accessible.
          </p>

        </div>

        <div className="nearby-grid">

          <div className="nearby-card">
            <div className="step-icon">
              <Hospital size={32} color="#2563eb" strokeWidth={2} />
            </div>
            <h3>Hospitals</h3>
            <p>
              Find hospitals providing medical care
              and essential healthcare services.
            </p>
          </div>

          <div className="nearby-card">
            <div className="step-icon">
              <Pill size={32} color="#0d9488" strokeWidth={2} />
            </div>
            <h3>Pharmacies</h3>
            <p>
              Explore pharmacies to find medicines
              and healthcare essentials.
            </p>
          </div>

          <div className="nearby-card">
            <div className="step-icon">
              <Droplet size={32} color="#e05268" strokeWidth={2} />
            </div>
            <h3>Blood Banks</h3>
            <p>
              Access blood availability information
              from blood banks and medical centers.
            </p>
          </div>

        </div>

        {/* PHARMACIES NEAR YOU (nearest first) */}

        <div className="nearby-list">
          <h3>Pharmacies near you</h3>

          {nearbyMessage && <p>{nearbyMessage}</p>}

          {nearbyPharmacies.map((pharmacy) => (
            <div key={pharmacy.id} className="result-card">
              <h3>{pharmacy.name}</h3>
              <p>{pharmacy.address}</p>

              {pharmacy.distance_km != null && (
                <p>
                  <strong>Distance:</strong>{' '}
                  {Number(pharmacy.distance_km).toFixed(1)} km
                </p>
              )}

              <a
                href={getDirectionsUrl(userLocation, pharmacy.latitude, pharmacy.longitude)}
                target="_blank"
                rel="noopener noreferrer"
                className="map-button"
              >
                📍 Get Directions
              </a>
            </div>
          ))}
        </div>

      </section>


      {/* ABOUT */}

      <section className="about" id="about">

        <span className="section-label">ABOUT OUR PLATFORM</span>

        <h2>About MediFind</h2>

        <p>
          MediFind is designed to bridge the gap between patients
          and healthcare resources by making medicine and blood
          availability information easier to access. Our goal is
          to simplify the process of finding essential healthcare
          resources in nearby locations.
        </p>

      </section>


      {/* FOOTER */}

      <footer className="site-footer">

        <div className="footer-content">

          <div className="footer-brand">
            <MediFindLogo />
            <p>Making healthcare accessible, one search at a time.</p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#medicine">Medicines</a>
            <a href="#blood">Blood Availability</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About</a>
          </div>

          <div className="footer-links">
            <h3>Healthcare</h3>
            <a href="#nearby">Hospitals</a>
            <a href="#nearby">Pharmacies</a>
            <a href="#nearby">Blood Banks</a>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© 2026 MediFind. All rights reserved.</p>
          <p>Healthcare, Within Reach.</p>
        </div>

      </footer>


      {/* LOGIN / AUTH POPUP */}

      {showAuth && (

        <div
          className="auth-overlay"
          onClick={() => setShowAuth(false)}
        >

          <div
            className="auth-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="auth-close"
              onClick={() => setShowAuth(false)}
            >
              ×
            </button>

            <div className="auth-logo">
              <MediFindLogo />
            </div>

            <h2>
              {authMode === 'login'
                ? 'Welcome Back!'
                : 'Create Your Account'}
            </h2>

            <p className="auth-subtitle">
              {authMode === 'login'
                ? 'Login to access your MediFind account.'
                : 'Join MediFind and get started.'}
            </p>

            <form onSubmit={handleAuth}>

              {authMode === 'register' && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email Address"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Password (minimum 8 characters)"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                minLength={8}
                required
              />

              <button
                type="submit"
                className="auth-submit"
                disabled={authLoading}
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                  ? 'Login'
                  : 'Create Account'}
              </button>

            </form>

            {authMessage && (
              <p className="auth-message">{authMessage}</p>
            )}

            <p className="auth-switch">

              {authMode === 'login'
                ? "Don't have an account?"
                : 'Already have an account?'}

              <button
                onClick={() => {
                  if (authMode === 'login') {
                    setShowAuth(false)
                    navigate('/register')
                  } else {
                    setAuthMode('login')
                    setAuthMessage('')
                  }
                }}
              >
                {authMode === 'login' ? 'Sign Up' : 'Login'}
              </button>

            </p>

          </div>

        </div>

      )}

    </div>
  )
}


// =====================================================
// APP ROUTES
// =====================================================

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/register" element={<AccountType />} />
      <Route path="/register/:role" element={<Register />} />
      <Route path="/pharmacy-dashboard" element={<PharmacyDashboard />} />
      <Route path="/hospital-dashboard" element={<HospitalDashboard />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  )
}

export default App