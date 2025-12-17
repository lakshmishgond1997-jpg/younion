import { Routes, Route } from 'react-router-dom';
import Admin from './pages/Admin';
import './scss/main.scss';
import Dashboard from './pages/Dashboard';
import Winners from './pages/Winners';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Admin />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/winners" element={<Winners />} />
    </Routes>
  );
}

export default App;
