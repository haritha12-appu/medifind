import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

function Register() {
  const { role } = useParams()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [address, setAddress] = useState('')
  const [location, setLocation] = useState('')

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const accountTypes = {
    user: {
      title: 'General User Registration',
      description: 'Create an account to search for medicines and blood availability.',
      nameLabel: 'Full Name',
      icon: '👤'
    },
    pharmacy: {
      title: 'Pharmacy Registration',
      description: 'Register your pharmacy and manage your medicine inventory.',
      nameLabel: 'Pharmacy Name',
      icon: '💊'
    },
    hospital: {
      title: 'Hospital / Blood Bank Registration',
      description: 'Register your organization and manage blood availability.',
      nameLabel: 'Hospital / Blood Bank Name',
      icon: '🏥'
    }
  }

  const account = accountTypes[role]

  if (!account) {
    return (
      <div className="register-page">
        <div className="register-container">
          <h2>Invalid Registration Page</h2>
          <Link to="/register">Choose Account Type</Link>
        </div>
      </div>
    )
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setMessage('')

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    if (password.length < 6) {
      setMessage('Password must contain at least 6 characters.')
      return
    }

    setLoading(true)

    const endpoints = {
      user: '/api/auth/register',
      pharmacy: '/api/auth/register/pharmacy',
      hospital: '/api/auth/register/hospital'
    }

    const data = {
      name,
      email,
      phone,
      password
    }

    if (role !== 'user') {
      data.address = address
      data.location = location
    }

    try {
      const response = await fetch(
        `https://medifind-backend-0zxj.onrender.com${endpoints[role]}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Registration failed.')
      }

      localStorage.setItem('medifindToken', result.token)
      localStorage.setItem('medifindUser', JSON.stringify(result.user))

      alert('Registration successful! Welcome to MediFind.')
      navigate('/')

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">
      <div className="register-container">

        <Link to="/" className="register-back">
          ← Back to Home
        </Link>

        <div className="register-logo">
          ✚ MediFind
        </div>

        <div className="register-form-card">

          <div className="account-type-icon">
            {account.icon}
          </div>

          <h2 className="register-heading">
            {account.title}
          </h2>

          <p className="register-description">
            {account.description}
          </p>

          <form onSubmit={handleRegister}>

            <input
              type="text"
              placeholder={account.nameLabel}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="tel"
              placeholder="10-digit Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              pattern="[6-9][0-9]{9}"
              maxLength="10"
              required
            />

            {role !== 'user' && (
              <>
                <input
                  type="text"
                  placeholder="Complete Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />

                <input
                  type="text"
                  placeholder="City / Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </>
            )}

            <input
              type="password"
              placeholder="Create Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength="6"
              required
            />

            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            {message && (
              <p className="register-error">{message}</p>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

          </form>

          <p className="register-login-link">
            Already have an account?
            <button onClick={() => navigate('/')}>
              Go to Login
            </button>
          </p>

        </div>
      </div>
    </div>
  )
}

export default Register