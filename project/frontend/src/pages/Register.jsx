import { useState } from 'react';
import { Link } from 'react-router-dom';
import userService from '../services/users';

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [registered, setRegistered] = useState(false);

  const handleRegister = async (event) => {
    event.preventDefault();

    try {
      await userService.register({ username, password });
      console.log('usuario creado:', username);
      setRegistered(true);
      setMessage('');
      setUsername('');
      setPassword('');
    } catch (error) {
      console.log(error);
      setMessage(error.response.data.error);
    }
  };

  if (registered) {
    return (
      <p>
        User created. Now you can <Link to="/login">log in</Link>.
      </p>
    );
  }

  return (
    <div>
      <h2>Register</h2>
      <form onSubmit={handleRegister}>
        <div>
          username
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            minLength={3}
            required
          />
        </div>
        <div>
          password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            required
          />
        </div>
        <button type="submit">register</button>
      </form>
      {message !== '' && <p>{message}</p>}
    </div>
  );
};

export default Register;
