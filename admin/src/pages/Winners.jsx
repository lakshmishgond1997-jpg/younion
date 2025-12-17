import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/ContextProvider';

function Winners() {
  const { API_BASE_URL } = useAppContext();
  const navigate = useNavigate();

  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [announcementStatus, setAnnouncementStatus] = useState(0);

  /* ================= FETCH WINNERS ================= */
  const fetchWinners = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}webservice.php`, {
        savetype: 'getWinners',
      });

      if (res.data.status === 'success') {
        setWinners(res.data.data || []);
      } else {
        setWinners([]);
      }
    } catch (err) {
      console.error(err);
      setWinners([]);
    }
    setLoading(false);
  };

  /* ================= FETCH ANNOUNCEMENT STATUS ================= */
  const fetchAnnouncementStatus = async () => {
    try {
      const res = await axios.post(`${API_BASE_URL}webservice.php`, {
        savetype: 'getAnnouncementStatus',
      });

      if (res.data.status === 'success') {
        setAnnouncementStatus(Number(res.data.announcementStatus));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchWinners();
    fetchAnnouncementStatus();
  }, []);

  /* ================= TOGGLE WINNERS ================= */
  const toggleWinnersToUsers = async () => {
    const newStatus = announcementStatus === 1 ? 0 : 1;

    try {
      await axios.post(`${API_BASE_URL}webservice.php`, {
        savetype: 'updateAnnouncementStatus',
        status: newStatus,
      });

      setAnnouncementStatus(newStatus);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard">
      <h2>🏆 Winners Panel</h2>

      {/* ACTION BUTTONS */}
      <div className="actions">
        <button className="primary" onClick={toggleWinnersToUsers}>
          {announcementStatus === 1
            ? 'Hide Winners from Users'
            : 'Display Winners to Users'}
        </button>

        <button
          className="secondary"
          onClick={() => navigate('/dashboard', { replace: true })}
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* LOADING */}
      {loading && <p>Loading winners...</p>}

      {/* NO DATA */}
      {!loading && winners.length === 0 && (
        <p className="no-data">No winners available yet.</p>
      )}

      {/* WINNERS TABLE */}
      {winners.length > 0 && (
        <>
          <h3>Top 10 Winners</h3>
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {winners.map((w, i) => (
                <tr key={w.uid}>
                  <td>{i + 1}</td>
                  <td>{w.name}</td>
                  <td>{w.email}</td>
                  <td>{w.company}</td>
                  <td>{w.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default Winners;
