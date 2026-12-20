
import { useEffect, useMemo, useState } from 'react';
import { bugApi } from '../api/api';

const initialForm = {
  title: '',
  description: '',
  stepsToReproduce: '',
  expectedResult: '',
  actualResult: '',
  severity: 'Medium',
  priority: 'Medium',
  status: 'Open',
};

function getRecords(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

export default function Bugs() {
  const [bugs, setBugs] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  async function loadBugs() {
    try {
      setLoading(true);
      setError('');
      const response = await bugApi.list();
      setBugs(getRecords(response));
    } catch (err) {
      setError(err.message || 'Unable to load bugs.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBugs();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(bug) {
    setForm({
      title: bug.title || '',
      description: bug.description || '',
      stepsToReproduce: Array.isArray(bug.stepsToReproduce)
        ? bug.stepsToReproduce.join('\n')
        : '',
      expectedResult: bug.expectedResult || '',
      actualResult: bug.actualResult || '',
      severity: bug.severity || 'Medium',
      priority: bug.priority || 'Medium',
      status: bug.status || 'Open',
    });

    setEditingId(bug._id);
    setShowForm(true);
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      setError('Title and description are required.');
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      stepsToReproduce: form.stepsToReproduce
        .split('\n')
        .map(step => step.trim())
        .filter(Boolean),
    };

    try {
      setSaving(true);
      setError('');

      if (editingId) {
        await bugApi.update(editingId, payload);
      } else {
        await bugApi.create(payload);
      }

      resetForm();
      await loadBugs();
    } catch (err) {
      setError(err.message || 'Unable to save bug.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this bug?'
    );

    if (!confirmed) return;

    try {
      setError('');
      await bugApi.delete(id);
      await loadBugs();
    } catch (err) {
      setError(err.message || 'Unable to delete bug.');
    }
  }

  const filteredBugs = useMemo(() => {
    return bugs.filter(bug => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        bug.title,
        bug.description,
      ].some(value => (value || '').toLowerCase().includes(searchText));

      const matchesStatus =
        statusFilter === 'All' || bug.status === statusFilter;

      const matchesSeverity =
        severityFilter === 'All' || bug.severity === severityFilter;

      return matchesSearch && matchesStatus && matchesSeverity;
    });
  }, [bugs, search, statusFilter, severityFilter]);

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1>Bug Tracking</h1>
          <p>Report, manage and track application bugs.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Report Bug
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <section className="form-card">
          <h2>{editingId ? 'Edit Bug' : 'Report New Bug'}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Bug Title *
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter bug title"
                  required
                />
              </label>

              <label>
                Severity
                <select
                  name="severity"
                  value={form.severity}
                  onChange={handleChange}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </label>

              <label className="full-width">
                Description *
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the issue"
                  required
                />
              </label>

              <label className="full-width">
                Steps to Reproduce (one step per line)
                <textarea
                  name="stepsToReproduce"
                  value={form.stepsToReproduce}
                  onChange={handleChange}
                  placeholder={'1. Open the application\n2. Click the login button'}
                />
              </label>

              <label>
                Expected Result
                <textarea
                  name="expectedResult"
                  value={form.expectedResult}
                  onChange={handleChange}
                />
              </label>

              <label>
                Actual Result
                <textarea
                  name="actualResult"
                  value={form.actualResult}
                  onChange={handleChange}
                />
              </label>

              <label>
                Priority
                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>

              <label>
                Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option>Open</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                  <option>Closed</option>
                </select>
              </label>
            </div>

            <div className="form-actions">
              <button className="primary-btn" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Bug' : 'Save Bug'}
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="filter-bar">
        <input
          type="search"
          placeholder="Search bugs..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value)}
        >
          <option>All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
          <option>Closed</option>
        </select>

        <select
          value={severityFilter}
          onChange={event => setSeverityFilter(event.target.value)}
        >
          <option>All</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
        </select>
      </section>

      <section className="table-card">
        <h2>All Bugs ({filteredBugs.length})</h2>

        {loading ? (
          <p>Loading bugs...</p>
        ) : filteredBugs.length === 0 ? (
          <p className="empty-state">No bugs found. Report your first bug!</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Bug Title</th>
                  <th>Severity</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredBugs.map(bug => (
                  <tr key={bug._id}>
                    <td>{bug.title}</td>
                    <td>
                      <span className={`severity-badge ${bug.severity?.toLowerCase()}`}>
                        {bug.severity}
                      </span>
                    </td>
                    <td>{bug.priority}</td>
                    <td>{bug.status}</td>
                    <td className="action-buttons">
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(bug)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(bug._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
