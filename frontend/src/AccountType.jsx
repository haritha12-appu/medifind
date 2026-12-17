import { Link } from 'react-router-dom'

function AccountType() {
  return (
    <div className="register-page">
      <div className="register-container">

        <Link to="/" className="register-back">
          ← Back to Home
        </Link>

        <div className="register-logo">
          ✚ MediFind
        </div>

        <h2 className="register-heading">
          Create Your MediFind Account
        </h2>

        <p className="register-description">
          Choose your account type to get started.
        </p>

        <div className="account-type-grid">

          <div className="account-type-card">
            <div className="account-type-icon">👤</div>

            <h3>General User</h3>

            <p>
              Search for available medicines at nearby pharmacies
              and check blood availability at hospitals.
            </p>

            <Link to="/register/user">
              <button type="button">Register as User</button>
            </Link>
          </div>

          <div className="account-type-card">
            <div className="account-type-icon">💊</div>

            <h3>Pharmacy</h3>

            <p>
              Register your pharmacy and manage your medicine
              inventory for users to discover.
            </p>

            <Link to="/register/pharmacy">
              <button type="button">Register as Pharmacy</button>
            </Link>
          </div>

          <div className="account-type-card">
            <div className="account-type-icon">🏥</div>

            <h3>Hospital / Blood Bank</h3>

            <p>
              Register your organization and manage available
              blood group stock.
            </p>

            <Link to="/register/hospital">
              <button type="button">Register as Hospital</button>
            </Link>
          </div>

        </div>

        <p className="register-login-link">
          Already have an account?
          <Link to="/" style={{ marginLeft: '6px' }}>
            Login
          </Link>
        </p>

      </div>
    </div>
  )
}

export default AccountType