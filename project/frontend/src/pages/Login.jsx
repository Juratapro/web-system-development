import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserContext } from '../UserContext';
import userService from '../services/users';

const Login = () => {
  const { user, login } = useContext(UserContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const loggedUser = await userService.login({ username, password });
      login(loggedUser);
      setMessage('');
      setUsername('');
      setPassword('');
    } catch (error) {
      console.log(error);
      setMessage('Wrong username or password');
    }
  };

  if (user) {
    return (
      <p>
        Hello {user.username}. Go to <Link to="/">your tasks</Link>.
      </p>
    );
  }

  return (
    <div>
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <div>
          username
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </div>
        <div>
          password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
        <button type="submit">login</button>
      </form>
      {message !== '' && <p>{message}</p>}
    </div>
  );
};

export default Login;
