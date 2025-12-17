import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAppContext } from '../context/ContextProvider';
import { useNavigate } from 'react-router-dom';

const ITEMS_PER_PAGE = 10;

function Dashboard() {
  const { API_BASE_URL } = useAppContext();
  const navigate = useNavigate();

  const [quizStatus, setQuizStatus] = useState(0);
  const [users, setUsers] = useState([]);
  const [quizData, setQuizData] = useState([]);
  const [winner, setWinner] = useState(null);
  const [view, setView] = useState('users');
  const [currentPage, setCurrentPage] = useState(1);

  /* ================= FETCH USERS ================= */
  const fetchQuizStatus = async () => {
    try {
      const res = await axios.post(`${API_BASE_URL}webservice.php`, {
        savetype: 'getQuizStatus',
      });
      if (res.data.status === 'success') {
        setQuizStatus(Number(res.data.quizstatus));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}webservice.php`,
        { savetype: 'getAllUsers' },
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (res.data.status === 'success') {
        setUsers(res.data.users);
        calculateWinner(res.data.users);
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ================= FETCH QUIZ DATA ================= */
  const fetchQuizData = async () => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}webservice.php`,
        { savetype: 'getQuizData' },
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (res.data.status === 'success') {
        setQuizData(res.data.data);
      }
    } catch (err) {
      console.error('fetchQuizData error:', err);
    }
  };

  /* ================= CALCULATE WINNER ================= */
  const calculateWinner = (list) => {
    if (!list || list.length === 0) return;
    const top = list.reduce((a, b) =>
      (a.score ?? 0) > (b.score ?? 0) ? a : b
    );
    setWinner(top);
  };

  /* ================= PAGINATION ================= */
  const dataSource = view === 'users' ? users : quizData;
  const totalPages = Math.ceil(dataSource.length / ITEMS_PER_PAGE);
  const paginatedData = dataSource.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const toggleQuiz = async () => {
    const newStatus = quizStatus === 1 ? 0 : 1;
    try {
      await axios.post(`${API_BASE_URL}webservice.php`, {
        savetype: 'updateQuizStatus',
        quizstatus: newStatus,
      });
      setQuizStatus(newStatus);
    } catch (err) {
      console.error(err);
    }
  };

  /* ================= EFFECTS ================= */
  useEffect(() => {
    fetchUsers();
    fetchQuizStatus();
  }, []);

  useEffect(() => {
    setCurrentPage(1); // reset page when switching view
  }, [view]);

  /* ================= RENDER ================= */
  return (
    <div className="dashboard">
      {/* HEADER */}
      <div className="dashboard-header">
        <h2>Admin Dashboard</h2>

        <div className="actions">
          <button
            onClick={toggleQuiz}
            className={quizStatus === 1 ? 'end' : 'start'}
          >
            {quizStatus === 1 ? 'End Quiz' : 'Start Quiz'}
          </button>

          <button onClick={() => navigate('/winners', { replace: true })}>
            Winners
          </button>

          <button
            className={view === 'users' ? 'active' : ''}
            onClick={() => {
              setView('users');
              fetchUsers();
            }}
          >
            User Data
          </button>

          <button
            className={view === 'quiz' ? 'active' : ''}
            onClick={() => {
              setView('quiz');
              fetchQuizData();
            }}
          >
            Quiz Data
          </button>

          {/* Logout button */}
          <button
            className="logout"
            onClick={() => navigate('/', { replace: true })}
          >
            Logout
          </button>
        </div>
      </div>

      {/* USERS TABLE */}
      {view === 'users' && (
        <>
          <h3>Users Data</h3>
          <table>
            <thead>
              <tr>
                <th>UID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((user, index) => (
                <tr key={`${user.uid}-${index}`}>
                  <td>{user.uid}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.company}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* QUIZ TABLE */}
      {view === 'quiz' && (
        <>
          <h3>Quiz Data</h3>
          <table>
            <thead>
              <tr>
                <th>UID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Score</th>
                <th>Try Count</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, index) => (
                <tr key={`${row.uid}-${index}`}>
                  <td>{row.uid}</td>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.company}</td>
                  <td>{row.score}</td>
                  <td>{row.tryCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            «
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .slice(
              Math.max(0, currentPage - 3),
              Math.min(totalPages, currentPage + 2)
            )
            .map((page) => (
              <button
                key={page}
                className={currentPage === page ? 'active' : ''}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            »
          </button>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
