import { useContext, useEffect, useState } from 'react';
import { UserContext } from '../UserContext';
import tasksService from '../services/tasks';

const Tasks = () => {
  const { user } = useContext(UserContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        tasksService.setToken(user.token);
        const initialTasks = await tasksService.getAll();
        setTasks(initialTasks);
      } catch {
        setError('Could not load tasks');
      }
      setLoading(false);
    };
    fetchTasks();
  }, []);

  const addTask = async (event) => {
    event.preventDefault();
    try {
      const createdTask = await tasksService.create({ title: newTitle });
      setTasks(tasks.concat(createdTask));
      setNewTitle('');
      setMessage('');
    } catch {
      setMessage('Could not add the task');
    }
  };

  const toggleDone = async (task) => {
    try {
      const updatedTask = await tasksService.update(task.id, {
        title: task.title,
        done: !task.done,
      });
      setTasks(tasks.map((t) => (t.id === task.id ? updatedTask : t)));
      setMessage('');
    } catch {
      setMessage('Could not update the task');
    }
  };

  const deleteTask = async (id) => {
    try {
      await tasksService.remove(id);
      setTasks(tasks.filter((t) => t.id !== id));
      setMessage('');
    } catch {
      setMessage('Could not delete the task');
    }
  };

  if (loading) {
    return <p>Loading tasks...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div>
      <h2>Tasks</h2>
      <form onSubmit={addTask}>
        <input
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          required
        />
        <button type="submit">add</button>
      </form>
      {message !== '' && <p>{message}</p>}
      <ul>
        {tasks.map((task) => (
          <li key={task.id} className={task.done ? 'done' : ''}>
            <span>{task.title}</span>
            <button onClick={() => toggleDone(task)}>
              {task.done ? 'undo' : 'done'}
            </button>
            <button onClick={() => deleteTask(task.id)}>delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Tasks;
