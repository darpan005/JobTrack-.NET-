import { useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, PlusCircle, Search, Trash2 } from "lucide-react";
import api from "../api/axiosInstance";
import "../styles/Dashboard.css";

const STATUSES = ["Applied", "Interviewing", "Offered", "Rejected"];
const EMPTY_JOB = { companyName: "", roleTitle: "", status: "Applied", salaryPackage: "" };

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newJob, setNewJob] = useState(EMPTY_JOB);
  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All statuses");

  useEffect(() => {
    let active = true;
    api.get("/jobs")
      .then(({ data }) => { if (active) setJobs(Array.isArray(data) ? data : []); })
      .catch(() => { if (active) setPageError("We couldn’t load your applications. Check the API connection and try again."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visibleJobs = useMemo(() => jobs.filter((job) => {
    const term = search.trim().toLowerCase();
    const matchesText = !term || `${job.companyName} ${job.roleTitle}`.toLowerCase().includes(term);
    return matchesText && (filter === "All statuses" || job.status === filter);
  }), [jobs, search, filter]);

  const counts = useMemo(() => ({
    total: jobs.length,
    interviewing: jobs.filter((job) => job.status === "Interviewing").length,
    offered: jobs.filter((job) => job.status === "Offered").length,
  }), [jobs]);

  async function handleCreateJob(event) {
    event.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = { ...newJob, companyName: newJob.companyName.trim(), roleTitle: newJob.roleTitle.trim(), salaryPackage: newJob.salaryPackage ? Number(newJob.salaryPackage) : null };
      const { data } = await api.post("/jobs", payload);
      setJobs((current) => [data, ...current]);
      setNewJob(EMPTY_JOB);
    } catch (error) {
      setFormError(error.response?.data?.message || "Couldn’t add the application. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id, status) {
    const previous = jobs.find((job) => job.id === id)?.status;
    setJobs((current) => current.map((job) => job.id === id ? { ...job, status } : job));
    try {
      await api.put(`/jobs/${id}/status`, { status });
    } catch {
      setJobs((current) => current.map((job) => job.id === id ? { ...job, status: previous } : job));
      setPageError("Status could not be saved. Please try again.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this job application? This can’t be undone.")) return;
    const removed = jobs.find((job) => job.id === id);
    setJobs((current) => current.filter((job) => job.id !== id));
    try {
      await api.delete(`/jobs/${id}`);
    } catch {
      if (removed) setJobs((current) => [...current, removed].sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate)));
      setPageError("Application could not be deleted. Please try again.");
    }
  }

  return (
    <main className="dashboard-container">
      <header className="dashboard-header">
        <div><p className="eyebrow">YOUR CAREER, IN VIEW</p><h1>Applications</h1><p className="dashboard-subtitle">Keep every opportunity moving forward.</p></div>
        <div className="dashboard-mark"><BriefcaseBusiness size={22} /><span>{counts.total} tracked</span></div>
      </header>

      <section className="summary-grid" aria-label="Application summary">
        <article className="summary-card"><span>Total applications</span><strong>{counts.total}</strong><small>Opportunities you’re tracking</small></article>
        <article className="summary-card"><span>Interviewing</span><strong>{counts.interviewing}</strong><small>Conversations in progress</small></article>
        <article className="summary-card"><span>Offers</span><strong>{counts.offered}</strong><small>New possibilities</small></article>
      </section>

      <section className="card-form" aria-labelledby="add-job-title">
        <h2 className="card-form-title" id="add-job-title"><PlusCircle size={19} /> Add an application</h2>
        {formError && <div className="alert-message alert-error" role="alert">{formError}</div>}
        <form onSubmit={handleCreateJob} className="job-form-grid">
          <div className="input-field"><label htmlFor="company">Company</label><input id="company" required maxLength={120} value={newJob.companyName} onChange={(event) => setNewJob({ ...newJob, companyName: event.target.value })} placeholder="e.g. Northstar Labs" /></div>
          <div className="input-field"><label htmlFor="role">Role</label><input id="role" required maxLength={120} value={newJob.roleTitle} onChange={(event) => setNewJob({ ...newJob, roleTitle: event.target.value })} placeholder="e.g. Software Engineer" /></div>
          <div className="input-field"><label htmlFor="salary">Annual salary</label><input id="salary" type="number" min="0" step="0.01" value={newJob.salaryPackage} onChange={(event) => setNewJob({ ...newJob, salaryPackage: event.target.value })} placeholder="Optional" /></div>
          <div className="input-field"><label htmlFor="new-status">Status</label><select id="new-status" value={newJob.status} onChange={(event) => setNewJob({ ...newJob, status: event.target.value })}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></div>
          <button type="submit" className="btn-add-job" disabled={saving}>{saving ? "Adding…" : "Add application"}</button>
        </form>
      </section>

      <section className="applications-section" aria-labelledby="list-title">
        <div className="list-heading"><div><h2 id="list-title">Your pipeline</h2><p>Search and update your applications as you go.</p></div><span className="result-count">{visibleJobs.length} {visibleJobs.length === 1 ? "application" : "applications"}</span></div>
        <div className="toolbar"><label className="search-box"><Search size={17} /><span className="sr-only">Search applications</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search company or role" /></label><label className="filter-control"><span className="sr-only">Filter by status</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All statuses</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label></div>
        {pageError && <div className="alert-message alert-error" role="alert">{pageError}<button type="button" className="dismiss-error" onClick={() => setPageError("")} aria-label="Dismiss error">×</button></div>}
        {loading ? <div className="empty-state"><p>Loading your applications…</p></div> : visibleJobs.length === 0 ? <div className="empty-state"><div className="empty-icon"><BriefcaseBusiness size={23} /></div><h3>{jobs.length ? "No matches found" : "Your next opportunity starts here"}</h3><p>{jobs.length ? "Try another search or status filter." : "Add an application above to start building your pipeline."}</p></div> : (
          <div className="table-wrapper"><table className="jobs-table"><thead><tr><th>COMPANY &amp; ROLE</th><th>PACKAGE</th><th>STATUS</th><th>APPLIED</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{visibleJobs.map((job) => <tr key={job.id}><td><strong className="company-name">{job.companyName}</strong><span className="role-name">{job.roleTitle}</span></td><td>{job.salaryPackage != null ? `₹${Number(job.salaryPackage).toLocaleString("en-IN")}` : <span className="muted">Not specified</span>}</td><td><select aria-label={`Status for ${job.companyName}`} className={`status-select status-${job.status.toLowerCase()}`} value={job.status} onChange={(event) => handleStatusChange(job.id, event.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></td><td>{job.appliedDate ? new Date(job.appliedDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "—"}</td><td><button type="button" onClick={() => handleDelete(job.id)} className="btn-delete" title={`Delete ${job.companyName}`} aria-label={`Delete ${job.companyName} application`}><Trash2 size={17} /></button></td></tr>)}</tbody></table></div>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
