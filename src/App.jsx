
import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { api, getToken } from './api';
import {
  LayoutDashboard, Droplets, ClipboardList, MapPin, LogOut,
  Menu, Plus, Search, ShieldCheck, Activity, ArrowUpRight,
  Clock3, CheckCircle2, AlertCircle
} from 'lucide-react';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (getToken()) {
      api('/auth/me')
        .then(d => setUser(d.user))
        .catch(() => localStorage.removeItem('tgs_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const logout = () => {
    localStorage.removeItem('tgs_token');
    setUser(null);
  };

  if (loading) {
    return <div className="loading">Loading Tribal Grama Seva…</div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" /> : <AuthPage onAuth={setUser} />}
      />
      <Route
        path="/*"
        element={
          user
            ? <Shell user={user} onLogout={logout} />
            : <Navigate to="/login" />
        }
      />
    </Routes>
  );
}

function AuthPage({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const d = await api(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(form)
      });

      localStorage.setItem('tgs_token', d.token);
      onAuth(d.user);
      nav('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-art">
        <div className="brand-mark large">TG</div>
        <span className="eyebrow">DIGITAL VILLAGE GOVERNANCE</span>
        <h1>
          Stronger villages.<br />
          <em>Better tomorrow.</em>
        </h1>
        <p>
          A simple digital bridge between tribal communities,
          field officers and development teams.
        </p>
        <div className="art-bottom">PADERU ITDA · DEMO PORTAL</div>
      </div>

      <div className="auth-card">
        <div className="brand-row">
          <div className="brand-mark">TG</div>
          <div>
            <b>Tribal Grama Seva</b>
            <small>Smart Village Development</small>
          </div>
        </div>

        <h2>{mode === 'login' ? 'Welcome back' : 'Create citizen account'}</h2>
        <p className="muted">
          Sign in to access village services and updates.
        </p>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <label>
              Full name
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email address
            <input
              required
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="name@example.com"
            />
          </label>

          <label>
            Password
            <input
              required
              type="password"
              minLength="8"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="At least 8 characters"
            />
          </label>

          {error && <div className="error">{error}</div>}

          <button className="btn primary full" disabled={busy}>
            {busy
              ? 'Please wait…'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>

        <p className="switch">
          {mode === 'login' ? 'New to the portal?' : 'Already registered?'}
          {' '}
          <button
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>

        <div className="demo-note">
          <ShieldCheck size={16} />
          Demo admin/officer credentials are listed in README.md
        </div>
      </div>
    </div>
  );
}

function Shell({ user, onLogout }) {
  const [navOpen, setNavOpen] = useState(false);

  const links = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/complaints', label: 'Complaints', icon: ClipboardList },
    { to: '/new', label: 'Raise a complaint', icon: Plus },
    { to: '/villages', label: 'Villages', icon: MapPin }
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${navOpen ? 'open' : ''}`}>
        <div className="side-brand">
          <div className="brand-mark">TG</div>
          <div>
            <b>Tribal Grama Seva</b>
            <small>DEVELOPMENT PORTAL</small>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>

        <nav>
          {links.map(x => (
            <Link
              key={x.to}
              to={x.to}
              onClick={() => setNavOpen(false)}
            >
              <x.icon size={18} />
              {x.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="secure">
            <ShieldCheck size={17} />
            <span>Community-first<br />digital services</span>
          </div>

          <button className="logout" onClick={onLogout}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setNavOpen(!navOpen)}
          >
            <Menu />
          </button>

          <div>
            <span className="crumb">PADERU ITDA /</span>
            {' '}
            <b>Village Development</b>
          </div>

          <div className="user-chip">
            <div className="avatar">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <span>
              <b>{user.name}</b>
              <small>{user.role}</small>
            </span>
          </div>
        </header>

        <div className="content">
          <div className="welcome">
            <div>
              <span className="eyebrow">COMMUNITY DEVELOPMENT PLATFORM</span>
              <h1>
                Good day, {user.name?.split(' ')[0]} <span>✦</span>
              </h1>
              <p>Track local needs. Coordinate action. Build thriving villages.</p>
            </div>

            <div className="date-pill">
              <Activity size={16} />
              Paderu Agency · Demo workspace
            </div>
          </div>

          <Routes>
            <Route path="/" element={<Dashboard user={user} />} />
            <Route path="/complaints" element={<Complaints user={user} />} />
            <Route path="/new" element={<NewComplaint />} />
            <Route path="/villages" element={<Villages />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>

          <footer>
            TRIBAL GRAMA SEVA <span>•</span>
            Prototype for community development · Not an official government portal
          </footer>
        </div>
      </main>
    </div>
  );
}

function Dashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/complaints')
      .then(setItems)
      .catch(e => setError(e.message));

    if (user.role !== 'citizen') {
      api('/dashboard/stats')
        .then(setStats)
        .catch(() => {});
    }
  }, [user.role]);

  const cards = user.role === 'citizen'
    ? [
        { label: 'My complaints', value: items.length, icon: ClipboardList },
        {
          label: 'In progress',
          value: items.filter(x => x.status === 'In Progress').length,
          icon: Clock3
        },
        {
          label: 'Resolved',
          value: items.filter(x => x.status === 'Resolved').length,
          icon: CheckCircle2
        }
      ]
    : [
        { label: 'Total complaints', value: stats?.total ?? '—', icon: ClipboardList },
        { label: 'Needs attention', value: stats?.submitted ?? '—', icon: AlertCircle },
        { label: 'In progress', value: stats?.progress ?? '—', icon: Clock3 },
        { label: 'Resolved', value: stats?.resolved ?? '—', icon: CheckCircle2 }
      ];

  return (
    <>
      <div className="stats-grid">
        {cards.map(c => (
          <div className="stat-card" key={c.label}>
            <div className="stat-top">
              <span>{c.label}</span>
              <c.icon size={19} />
            </div>
            <strong>{c.value}</strong>
            <small>
              {user.role === 'citizen'
                ? 'Your account activity'
                : 'Live database summary'}
            </small>
          </div>
        ))}
      </div>

      <div className="section-head">
        <div>
          <h2>Recent complaints</h2>
          <p>Latest reports submitted through the portal</p>
        </div>
        <Link className="text-link" to="/complaints">
          View all <ArrowUpRight size={16} />
        </Link>
      </div>

      {error && <div className="error">{error}</div>}

      <ComplaintTable items={items.slice(0, 6)} />

      <div className="info-banner">
        <div className="info-icon"><Droplets /></div>
        <div>
          <b>Every report helps improve village services</b>
          <p>
            Share clear details and the location so the responsible team can
            assess the issue.
          </p>
        </div>
        <Link to="/new" className="btn light">
          Report an issue <ArrowUpRight size={16} />
        </Link>
      </div>
    </>
  );
}

/* Build the full photo URL from the backend's evidenceImage field */
function getPhotoUrl(evidenceImage) {
  if (!evidenceImage) return null;

  const value = String(evidenceImage).trim();
  if (!value) return null;

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  const apiBase = (
    import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
  ).replace(/\/+$/, '');

  const apiOrigin = apiBase.replace(/\/api$/i, '');
  const imagePath = value.startsWith('/') ? value : `/${value}`;

  return `${apiOrigin}${imagePath}`;
}

function ComplaintTable({ items }) {
  if (!items.length) {
    return (
      <div className="empty">
        <ClipboardList size={30} />
        <b>No complaints yet</b>
        <span>New complaints will appear here once submitted.</span>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Reference</th>
            <th>Issue</th>
            <th>Village</th>
            <th>Date</th>
            <th>Status</th>
            <th>Evidence photo</th>
          </tr>
        </thead>

        <tbody>
          {items.map(x => {
            // IMPORTANT: Backend returns evidenceImage
            const photoSrc = getPhotoUrl(x.evidenceImage);

            return (
              <tr key={x.id}>
                <td className="ref">{x.complaintId}</td>

                <td>
                  <b>{x.title}</b>
                  <small>{x.category}</small>
                </td>

                <td>
                  {x.village?.name || '—'}
                  <small>{x.village?.mandal}</small>
                </td>

                <td>
                  {x.createdAt
                    ? new Date(x.createdAt).toLocaleDateString()
                    : '—'}
                </td>

                <td>
                  <Status value={x.status} />
                </td>

                <td>
                  {photoSrc ? (
                    <PhotoLink
                      src={photoSrc}
                      complaintId={x.complaintId}
                    />
                  ) : (
                    <span className="no-evidence">
                      No photo uploaded
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function PhotoLink({ src, complaintId }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="no-evidence">
        Photo could not be loaded
      </span>
    );
  }

  return (
    <a
      href={src}
      target="_blank"
      rel="noopener noreferrer"
      className="evidence-link"
      title="Open full-size complaint photo"
    >
      <img
        src={src}
        alt={`Evidence for ${complaintId}`}
        className="evidence-thumbnail"
        loading="lazy"
        onError={() => setFailed(true)}
      />
      <small>View full photo</small>
    </a>
  );
}

function Status({ value }) {
  return (
    <span className={`status ${value?.toLowerCase().replaceAll(' ', '-')}`}>
      {value}
    </span>
  );
}

function Complaints({ user }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  const load = () => {
    api('/complaints')
      .then(setItems)
      .catch(e => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const change = async (id, status) => {
    try {
      await api(`/complaints/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          note: `Status updated to ${status}`
        })
      });

      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const shown = items.filter(
    x => filter === 'All' || x.status === filter
  );

  return (
    <>
      <div className="section-head">
        <div>
          <h2>Complaint register</h2>
          <p>Review and track submitted village issues</p>
        </div>
        <Link className="btn primary" to="/new">
          <Plus size={17} /> New complaint
        </Link>
      </div>

      <div className="filters">
        <Search size={17} />
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option>All</option>
          {['Submitted', 'Verified', 'In Progress', 'Resolved', 'Rejected'].map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <span>{shown.length} records</span>
      </div>

      {error && <div className="error">{error}</div>}

      <ComplaintTable items={shown} />

      {user.role !== 'citizen' && (
        <div className="manage-list">
          <h3>Quick status management</h3>

          {shown.map(x => (
            <div className="manage-row" key={x.id}>
              <div>
                <b>{x.complaintId} · {x.title}</b>
                <small>{x.village?.name} · {x.category}</small>
              </div>

              <select
                value={x.status}
                onChange={e => change(x.id, e.target.value)}
              >
                <option>Submitted</option>
                <option>Verified</option>
                <option>In Progress</option>
                <option>Resolved</option>
                <option>Rejected</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function NewComplaint() {
  const [villages, setVillages] = useState([]);

  const [form, setForm] = useState({
    title: '',
    category: 'Drinking Water',
    description: '',
    village: '',
    priority: 'Medium',
    locationText: ''
  });

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/villages')
      .then(v => {
        setVillages(v);
        if (v[0]) {
          setForm(f => ({ ...f, village: v[0].id }));
        }
      })
      .catch(e => setError(e.message));
  }, []);

  useEffect(() => {
    if (!photo) {
      setPreview('');
      return;
    }

    const imageUrl = URL.createObjectURL(photo);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [photo]);

  const update = e => {
    setForm(f => ({
      ...f,
      [e.target.name]: e.target.value
    }));
  };

  const handlePhoto = e => {
    const file = e.target.files?.[0];

    setError('');
    setMessage('');

    if (!file) {
      setPhoto(null);
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      setPhoto(null);
      e.target.value = '';
      setError('Only JPG, PNG and WEBP images are allowed.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhoto(null);
      e.target.value = '';
      setError('Photo size must be less than 5 MB.');
      return;
    }

    setPhoto(file);
  };

  const submit = async e => {
    e.preventDefault();

    if (!form.village) {
      setError('Please select a village.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const data = new FormData();

      data.append('title', form.title);
      data.append('category', form.category);
      data.append('description', form.description);
      data.append('village', form.village);
      data.append('priority', form.priority);
      data.append('locationText', form.locationText);

      if (photo) {
        data.append('photo', photo);
      }

      const result = await api('/complaints', {
        method: 'POST',
        body: data
      });

      setMessage(
        `Complaint registered successfully. Reference: ${result.complaintId}`
      );

      setForm({
        title: '',
        category: 'Drinking Water',
        description: '',
        village: villages[0]?.id || '',
        priority: 'Medium',
        locationText: ''
      });

      setPhoto(null);

      const fileInput = document.getElementById('complaint-photo');
      if (fileInput) fileInput.value = '';

    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="form-layout">
      <div className="form-card">
        <div className="section-head">
          <div>
            <h2>Report a village issue</h2>
            <p>
              Provide accurate information to help the field team respond.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="complaint-form">
          <label>
            Complaint title
            <input
              name="title"
              required
              maxLength="120"
              value={form.title}
              onChange={update}
              placeholder="e.g. Community hand pump not working"
            />
          </label>

          <div className="form-grid">
            <label>
              Issue category
              <select
                name="category"
                value={form.category}
                onChange={update}
              >
                {[
                  'Drinking Water',
                  'Road',
                  'Electricity',
                  'Drainage',
                  'Public Facility',
                  'Other'
                ].map(x => <option key={x}>{x}</option>)}
              </select>
            </label>

            <label>
              Priority
              <select
                name="priority"
                value={form.priority}
                onChange={update}
              >
                {['Low', 'Medium', 'High', 'Urgent'].map(x => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Village
            <select
              name="village"
              required
              value={form.village}
              onChange={update}
            >
              <option value="">Choose village</option>
              {villages.map(v => (
                <option key={v.id} value={v.id}>
                  {v.name} — {v.mandal} Mandal
                </option>
              ))}
            </select>
          </label>

          <label>
            Specific location (optional)
            <input
              name="locationText"
              value={form.locationText}
              onChange={update}
              placeholder="Landmark / hamlet / street"
            />
          </label>

          <label>
            Describe the problem
            <textarea
              name="description"
              required
              minLength="10"
              maxLength="2000"
              rows="5"
              value={form.description}
              onChange={update}
              placeholder="What is the issue? Since when? Who is affected?"
            />
          </label>

          <label htmlFor="complaint-photo">
            Upload problem photo (optional)
            <input
              id="complaint-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhoto}
            />
            <small>JPG, PNG or WEBP · Maximum size 5 MB</small>
          </label>

          {preview && (
            <div className="photo-preview">
              <p>Selected photo preview</p>
              <img
                src={preview}
                alt="Complaint evidence preview"
                style={{
                  width: '100%',
                  maxWidth: '320px',
                  maxHeight: '240px',
                  objectFit: 'contain',
                  borderRadius: '12px'
                }}
              />

              <button
                type="button"
                className="btn"
                onClick={() => {
                  setPhoto(null);
                  const input = document.getElementById('complaint-photo');
                  if (input) input.value = '';
                }}
              >
                Remove photo
              </button>
            </div>
          )}

          {error && <div className="error">{error}</div>}

          {message && (
            <div className="success">
              <CheckCircle2 size={18} />
              {message}
            </div>
          )}

          <button className="btn primary" disabled={busy}>
            {busy ? 'Submitting…' : 'Submit complaint'}
            <ArrowUpRight size={17} />
          </button>
        </form>
      </div>

      <aside className="side-tip">
        <div className="tip-icon"><ShieldCheck /></div>
        <h3>Before you submit</h3>

        <ul>
          <li>Choose the correct village and issue type.</li>
          <li>Describe the location clearly.</li>
          <li>Upload a clear photo of the problem if available.</li>
          <li>
            Do not include Aadhaar, bank details or sensitive personal information.
          </li>
          <li>Keep your complaint reference to track progress.</li>
        </ul>

        <div className="tip-foot">
          Your report is visible only according to your account role
          and access permissions.
        </div>
      </aside>
    </div>
  );
}

function Villages() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/villages')
      .then(setItems)
      .catch(e => setError(e.message));
  }, []);

  const groups = items.reduce((a, v) => {
    (a[v.mandal] ??= []).push(v);
    return a;
  }, {});

  return (
    <>
      <div className="section-head">
        <div>
          <h2>Village directory</h2>
          <p>Demo directory grouped by the 11 target mandals</p>
        </div>
        <span className="count-pill">{items.length} demo entries</span>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="village-grid">
        {Object.entries(groups).map(([m, vs]) => (
          <div className="village-card" key={m}>
            <div className="village-icon"><MapPin /></div>
            <div>
              <b>{m}</b>
              <small>{vs.length} sample village record</small>
            </div>
            <span className="demo-tag">DEMO</span>
          </div>
        ))}
      </div>

      <p className="muted footnote">
        These are placeholder demo village records, not a verified official
        village directory. Replace them with validated data before real use.
      </p>
    </>
  );
}

export default App;
