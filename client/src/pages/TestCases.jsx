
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

function getStatusClass(value = '') {
  return value.toLowerCase().replace(/\s+/g, '-');
}

export default function TestCases() {
  const [testCases, setTestCases] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [selectedCase, setSelectedCase] = useState(null);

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
    setError('');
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
      ].some(value =>
        (value || '').toLowerCase().includes(searchText)
      );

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

      {/* Search and filters */}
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

      {/* Test cases table */}
      <section className="table-card">
        <h2>All Test Cases ({filteredTestCases.length})</h2>

        {loading ? (
          <p>Loading test cases...</p>
        ) : filteredTestCases.length === 0 ? (
          <p className="empty-state">
            No test cases found. Add your first test case!
          </p>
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
                      <span
                        className={`status-badge ${getStatusClass(testCase.status)}`}
                      >
                        {testCase.status}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`priority-badge ${getStatusClass(testCase.priority)}`}
                      >
                        {testCase.priority}
                      </span>
                    </td>
                    <td className="action-buttons">
                      <button
                        className="view-btn"
                        onClick={() => setSelectedCase(testCase)}
                      >
                        View
                      </button>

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

      {/* Create/Edit modal */}
      {showForm && (
        <div className="modal-overlay">
          <section className="testcase-modal">
            <div className="modal-header">
              <div>
                <h2>{editingId ? 'Edit Test Case' : 'Create Test Case'}</h2>
                <p>
                  {editingId
                    ? 'Update the details of your test case.'
                    : 'Enter the details to create a new test case.'}
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={resetForm}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {error && <div className="error-message">{error}</div>}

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
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Test Case'
                      : 'Save Test Case'}
                </button>

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Test case details modal */}
      {selectedCase && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedCase(null)}
        >
          <section
            className="testcase-modal details-modal"
            onClick={event => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>Test Case Details</h2>
                <p>Complete information about this test case.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedCase(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="details-content">
              <div className="details-title">
                <h3>{selectedCase.title}</h3>
                <div className="details-badges">
                  <span className={`status-badge ${getStatusClass(selectedCase.status)}`}>
                    {selectedCase.status}
                  </span>
                  <span className={`priority-badge ${getStatusClass(selectedCase.priority)}`}>
                    {selectedCase.priority} Priority
                  </span>
                </div>
              </div>

              <DetailField label="Module" value={selectedCase.module} />
              <DetailField label="Description" value={selectedCase.description} />

              <div className="detail-field">
                <strong>Test Steps</strong>
                {selectedCase.steps?.length ? (
                  <ol className="details-steps">
                    {selectedCase.steps.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ol>
                ) : (
                  <p>Not provided</p>
                )}
              </div>

              <DetailField
                label="Expected Result"
                value={selectedCase.expectedResult}
              />
              <DetailField
                label="Actual Result"
                value={selectedCase.actualResult}
              />
            </div>

            <div className="form-actions">
              <button
                className="primary-btn"
                onClick={() => {
                  const currentCase = selectedCase;
                  setSelectedCase(null);
                  handleEdit(currentCase);
                }}
              >
                Edit Test Case
              </button>

              <button
                className="secondary-btn"
                onClick={() => setSelectedCase(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function DetailField({ label, value }) {
  return (
    <div className="detail-field">
      <strong>{label}</strong>
      <p>{value || 'Not provided'}</p>
    </div>
  );
}
