import { Link, NavLink } from 'react-router-dom'
import { useBag } from '../context/BagContext.jsx'
import './Navbar.css'

export default function Navbar() {
  const { bagCount } = useBag()

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-logo">
          ✦ Lumière
        </Link>
        <ul className="navbar-links">
          <li>
            <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/bag" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              My Bag
              {bagCount > 0 && (
                <span className="bag-badge">{bagCount}</span>
              )}
            </NavLink>
          </li>
          <li>
            <NavLink to="/orders" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Orders
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  )
}
