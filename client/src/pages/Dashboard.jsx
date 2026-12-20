import { useEffect, useState } from 'react';
import { testCaseApi, bugApi } from '../api/api.js';

export default function Dashboard() {
  const [testCases, setTestCases] = useState([]);
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  
async function loadData() {
  setLoading(true);
  setError(null);

  try {
    const [tcRes, bugRes] = await Promise.all([
      testCaseApi.list(),
      bugApi.list(),
    ]);

    setTestCases(tcRes.data || []);
    setBugs(bugRes.data || []);
  } catch (err) {
    setError(err.message || 'Unable to load dashboard data.');
  } finally {
    setLoading(false);
  }
}


  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="error">Failed to load data: {error}</div>;

  const totalTestCases = testCases.length;
  const passedTestCases = testCases.filter(c => c.status === 'Passed').length;
  const failedTestCases = testCases.filter(c => c.status === 'Failed').length;
  const totalBugs = bugs.length;
  const openBugs = bugs.filter(b => b.status === 'Open').length;
  const passRate = totalTestCases > 0 ? ((passedTestCases / totalTestCases) * 100).toFixed(1) : '0';

  return (
    <div className="dashboard">
      <h2>QA Dashboard</h2>
      <div className="stats-grid">
        <StatCard title="Total Test Cases" value={totalTestCases} color="blue" />
        <StatCard title="Passed Test Cases" value={passedTestCases} color="green" />
        <StatCard title="Failed Test Cases" value={failedTestCases} color="red" />
        <StatCard title="Total Bugs" value={totalBugs} color="purple" />
        <StatCard title="Open Bugs" value={openBugs} color="orange" />
        <StatCard title="Test Pass Rate" value={`${passRate}%`} color="teal" />
      </div>
      <section className="panel">
        <h3>Test Cases Summary</h3>
        {testCases.length === 0 ? <p>No test cases yet.</p> : (
          <ul>
            {testCases.slice(0, 5).map(tc => (
              <li key={tc._id}>{tc.title} — {tc.status}</li>
            ))}
          </ul>
        )}
      </section>
      <section className="panel">
        <h3>Bugs Summary</h3>
        {bugs.length === 0 ? <p>No bugs yet.</p> : (
          <ul>
            {bugs.slice(0, 5).map(b => (
              <li key={b._id}>{b.title} — {b.status}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatCard({ title, value, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <h3>{title}</h3>
      <p className="value">{value}</p>
    </div>
  );
}
