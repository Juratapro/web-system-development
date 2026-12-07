import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { UserContext } from '../UserContext';

const ProtectedRoute = ({ children }) => {
  const { user } = useContext(UserContext);

  if (!user) {
    return (
      <p>
        You must <Link to="/login">log in</Link> to see your tasks.
      </p>
    );
  }

  return children;
};

export default ProtectedRoute;
