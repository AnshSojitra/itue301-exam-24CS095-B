import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { customer, role, logout } = useAuth();

  return (
    <header className="site-header">
      <Link className="brand" to="/">SwiftParcel</Link>
      <nav aria-label="Main navigation">
        {customer ? (
          <>
            <Link to="/book">Book a parcel</Link>
            <Link to="/my-parcels">My parcels</Link>
            {role === 'agent' && <Link to="/agent">Agent panel</Link>}
            <button className="link-button" type="button" onClick={logout}>Log out</button>
          </>
        ) : (
          <Link to="/">Log in</Link>
        )}
      </nav>
    </header>
  );
}
