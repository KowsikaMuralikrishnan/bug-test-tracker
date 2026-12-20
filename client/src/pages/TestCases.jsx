
import { useEffect, useMemo, useState } from 'react';
import { testCaseApi } from '../api/api';

const initialForm = {
  title: '',
  description: '',
  module: '',
  steps: '',
  expectedResult: '',
  actualResult: '',
  status: 'Not Run',
  priority: 'Medium',
};

function getRecords(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

export default function TestCases() {
  const [testCases, setTestCases] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  async function loadTestCases() {
    try {
      setLoading(true);
      setError('');
      const response = await testCaseApi.list();
      setTestCases(getRecords(response));
    } catch (err) {
      setError(err.message || 'Unable to load test cases.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTestCases();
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

  function handleEdit(testCase) {
    setForm({
      title: testCase.title || '',
      description: testCase.description || '',
      module: testCase.module || '',
      steps: Array.isArray(testCase.steps)
        ? testCase.steps.join('\n')
        : '',
      expectedResult: testCase.expectedResult || '',
      actualResult: testCase.actualResult || '',
      status: testCase.status || 'Not Run',
      priority: testCase.priority || 'Medium',
    });

    setEditingId(testCase._id);
    setShowForm(true);
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setError('Please enter a test case title.');
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      steps: form.steps
        .split('\n')
        .map(step => step.trim())
        .filter(Boolean),
    };

    try {
      setSaving(true);
      setError('');

      if (editingId) {
        await testCaseApi.update(editingId, payload);
      } else {
        await testCaseApi.create(payload);
      }

      resetForm();
      await loadTestCases();
    } catch (err) {
      setError(err.message || 'Unable to save test case.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this test case?'
    );

    if (!confirmed) return;

    try {
      setError('');
      await testCaseApi.delete(id);
      await loadTestCases();
    } catch (err) {
      setError(err.message || 'Unable to delete test case.');
    }
  }

  const filteredTestCases = useMemo(() => {
    return testCases.filter(testCase => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        testCase.title,
        testCase.description,
        testCase.module,
      ].some(value => (value || '').toLowerCase().includes(searchText));

      const matchesStatus =
        statusFilter === 'All' || testCase.status === statusFilter;

      const matchesPriority =
        priorityFilter === 'All' || testCase.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [testCases, search, statusFilter, priorityFilter]);

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1>Test Cases</h1>
          <p>Manage and track your software test cases.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add Test Case
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <section className="form-card">
          <h2>{editingId ? 'Edit Test Case' : 'Create Test Case'}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Title *
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter test case title"
                  required
                />
              </label>

              <label>
                Module
                <input
                  name="module"
                  value={form.module}
                  onChange={handleChange}
                  placeholder="e.g. Login"
                />
              </label>

              <label className="full-width">
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the test case"
                />
              </label>

              <label className="full-width">
                Test Steps (one step per line)
                <textarea
                  name="steps"
                  value={form.steps}
                  onChange={handleChange}
                  placeholder={'1. Open the application\n2. Enter login details'}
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
                Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option>Not Run</option>
                  <option>Passed</option>
                  <option>Failed</option>
                </select>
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
            </div>

            <div className="form-actions">
              <button className="primary-btn" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Test Case' : 'Save Test Case'}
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
          placeholder="Search test cases..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value)}
        >
          <option>All</option>
          <option>Not Run</option>
          <option>Passed</option>
          <option>Failed</option>
        </select>

        <select
          value={priorityFilter}
          onChange={event => setPriorityFilter(event.target.value)}
        >
          <option>All</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </section>

      <section className="table-card">
        <h2>All Test Cases ({filteredTestCases.length})</h2>

        {loading ? (
          <p>Loading test cases...</p>
        ) : filteredTestCases.length === 0 ? (
          <p className="empty-state">No test cases found. Add your first test case!</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Module</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTestCases.map(testCase => (
                  <tr key={testCase._id}>
                    <td>{testCase.title}</td>
                    <td>{testCase.module || '-'}</td>
                    <td>
                      <span className={`status-badge ${testCase.status?.toLowerCase().replaceAll(' ', '-')}`}>
                        {testCase.status}
                      </span>
                    </td>
                    <td>{testCase.priority}</td>
                    <td className="action-buttons">
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(testCase)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(testCase._id)}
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
