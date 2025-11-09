import { Link, NavLink } from 'react-router-dom';
import './Navigation.css';

export default function Navigation() {
  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          Event Manager
        </Link>
        <div className="nav-links">
          <NavLink
            to="/events"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            Events
          </NavLink>
          <NavLink
            to="/participants"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            Participants
          </NavLink>
          <NavLink
            to="/tags"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            Tags
          </NavLink>
        </div>
      </div>
    </nav>
  );
}

