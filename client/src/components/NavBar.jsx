import { NavLink } from 'react-router-dom';
import './NavBar.css';

export function NavBar() {
  return (
    <nav className="flex gap-4 p-4 border-b border-gray-200 bg-gray-50">
      <NavLink to="/" className="text-gray-800 hover:text-gray-600" style={{ color: 'var(--accent)' }}>
        Dashboard
      </NavLink>
      <NavLink to="/test-cases" className="text-gray-800 hover:text-gray-600" style={{ color: 'var(--accent)' }}>
        Test Cases
      </NavLink>
      <NavLink to="/bugs" className="text-gray-800 hover:text-gray-600" style={{ color: 'var(--accent)' }}>
        Bugs
      </NavLink>
    </nav>
  );
}