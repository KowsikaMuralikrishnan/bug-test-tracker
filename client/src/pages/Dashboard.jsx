
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
  const passed = testCases.filter(c => c.status === 'Passed').length;
  const failed = testCases.filter(c => c.status === 'Failed').length;
  const notRun = testCases.filter(c => c.status === 'Not Run').length;

  const totalBugs = bugs.length;
  const openBugs = bugs.filter(b => b.status === 'Open').length;
  const inProgressBugs = bugs.filter(b => b.status === 'In Progress').length;
  const resolvedBugs = bugs.filter(b => b.status === 'Resolved').length;
  const closedBugs = bugs.filter(b => b.status === 'Closed').length;

  const passRate = totalTestCases
    ? ((passed / totalTestCases) * 100).toFixed(1)
    : '0.0';

  const getPercentage = count =>
    totalTestCases ? (count / totalTestCases) * 100 : 0;

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h2>QA Dashboard</h2>
          <p>Monitor your testing progress and application quality.</p>
        </div>
        <span className="dashboard-date">Live project overview</span>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        <StatCard title="Total Test Cases" value={totalTestCases} color="blue" />
        <StatCard title="Passed Test Cases" value={passed} color="green" />
        <StatCard title="Failed Test Cases" value={failed} color="red" />
        <StatCard title="Total Bugs" value={totalBugs} color="purple" />
        <StatCard title="Open Bugs" value={openBugs} color="orange" />
        <StatCard title="Test Pass Rate" value={`${passRate}%`} color="teal" />
      </div>

      {/* Test execution progress */}
      <section className="dashboard-panel">
        <div className="section-heading">
          <div>
            <h3>Test Execution Overview</h3>
            <p>Current execution status of all test cases</p>
          </div>
          <strong>{totalTestCases} Total</strong>
        </div>

        <div className="execution-bar">
          <div
            className="execution-segment passed-segment"
            style={{ width: `${getPercentage(passed)}%` }}
          />
          <div
            className="execution-segment failed-segment"
            style={{ width: `${getPercentage(failed)}%` }}
          />
          <div
            className="execution-segment notrun-segment"
            style={{ width: `${getPercentage(notRun)}%` }}
          />
        </div>

        <div className="legend-grid">
          <LegendItem label="Passed" count={passed} color="green" />
          <LegendItem label="Failed" count={failed} color="red" />
          <LegendItem label="Not Run" count={notRun} color="gray" />
        </div>
      </section>

      {/* Bug overview */}
      <section className="dashboard-panel">
        <div className="section-heading">
          <div>
            <h3>Bug Status Overview</h3>
            <p>Track bugs across their current lifecycle</p>
          </div>
          <strong>{totalBugs} Total</strong>
        </div>

        <div className="bug-status-grid">
          <BugStatus label="Open" count={openBugs} color="orange" />
          <BugStatus label="In Progress" count={inProgressBugs} color="blue" />
          <BugStatus label="Resolved" count={resolvedBugs} color="green" />
          <BugStatus label="Closed" count={closedBugs} color="gray" />
        </div>
      </section>

      {/* Recent activity */}
      <div className="dashboard-columns">
        <section className="dashboard-panel">
          <div className="section-heading">
            <div>
              <h3>Recent Test Cases</h3>
              <p>Latest test case records</p>
            </div>
            <Link to="/test-cases" className="view-all-link">View all →</Link>
          </div>

          {testCases.length === 0 ? (
            <p className="empty-state">No test cases available yet.</p>
          ) : (
            <div className="recent-list">
              {testCases.slice(0, 5).map(tc => (
                <div className="recent-item" key={tc._id}>
                  <div>
                    <strong>{tc.title}</strong>
                    <span>{tc.module || 'General'}</span>
                  </div>
                  <StatusBadge status={tc.status} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="section-heading">
            <div>
              <h3>Recent Bugs</h3>
              <p>Latest reported bugs</p>
            </div>
            <Link to="/bugs" className="view-all-link">View all →</Link>
          </div>

          {bugs.length === 0 ? (
            <p className="empty-state">No bugs reported yet.</p>
          ) : (
            <div className="recent-list">
              {bugs.slice(0, 5).map(bug => (
                <div className="recent-item" key={bug._id}>
                  <div>
                    <strong>{bug.title}</strong>
                    <span>{bug.severity} Severity</span>
                  </div>
                  <StatusBadge status={bug.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Quick actions */}
      <section className="quick-actions">
        <div>
          <h3>Quick Actions</h3>
          <p>Manage your testing activities</p>
        </div>
        <div className="quick-action-links">
          <Link to="/test-cases" className="primary-action">
            + Add Test Case
          </Link>
          <Link to="/bugs" className="secondary-action">
            + Report Bug
          </Link>
        </div>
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

function LegendItem({ label, count, color }) {
  return (
    <div className="legend-item">
      <span className={`legend-dot ${color}`} />
      <span>{label}</span>
      <strong>{count}</strong>
    </div>
  );
}

function BugStatus({ label, count, color }) {
  return (
    <div className="bug-status-card">
      <span className={`legend-dot ${color}`} />
      <span>{label}</span>
      <strong>{count}</strong>
    </div>
  );
}

function StatusBadge({ status }) {
  const className = status.toLowerCase().replace(/\s+/g, '-');

  return (
    <span className={`status-badge ${className}`}>
      {status}
    </span>
  );
}
