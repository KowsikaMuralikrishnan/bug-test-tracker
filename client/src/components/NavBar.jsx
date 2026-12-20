
import { NavLink } from 'react-router-dom';
import './NavBar.css';

export function NavBar() {
  return (
    <nav className="navbar">
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }
      >
        Dashboard
      </NavLink>

      <NavLink
        to="/test-cases"
        className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }
      >
        Test Cases
      </NavLink>

      <NavLink
        to="/bugs"
        className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }
      >
        Bug Tracking
      </NavLink>
    </nav>
  );
}
