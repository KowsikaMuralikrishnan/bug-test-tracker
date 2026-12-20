
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { NavBar } from './components/NavBar';
import Dashboard from './pages/Dashboard';
import TestCases from './pages/TestCases';
import Bugs from './pages/Bugs';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="app-header">
          <div className="brand">
            <div className="brand-icon">QA</div>
            <div>
              <h1>Bug & Test Case Tracker</h1>
              <p>Quality Assurance Management</p>
            </div>
          </div>
        </header>

        <NavBar />

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/test-cases" element={<TestCases />} />
          <Route path="/bugs" element={<Bugs />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <footer className="app-footer">
          Bug & Test Case Tracker · Built with MERN Stack
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
