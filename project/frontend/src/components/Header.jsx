import { Link } from 'react-router-dom';

const Header = () => {
  return (
    <header>
      <h1>Task List</h1>
      <nav>
        <Link to="/">Tasks</Link> <Link to="/register">Register</Link>
      </nav>
    </header>
  );
};

export default Header;
