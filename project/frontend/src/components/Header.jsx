import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { UserContext } from '../UserContext';

const Header = () => {
  const { user, logout } = useContext(UserContext);

  return (
    <header>
      <h1>Task List</h1>
      <nav>
        <Link to="/">Tasks</Link>{' '}
        {user && (
          <>
            {user.username} logged in <button onClick={logout}>logout</button>
          </>
        )}
        {!user && (
          <>
            <Link to="/login">Login</Link> <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;
