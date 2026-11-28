"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { SPECIALISATIONS } from "@/lib/constants";
import { fmtDateTime, fmtDay, toLocalInput } from "@/lib/format";

const EMPTY = {
  company: "", role: "", stipend: "", deadline: "",
  specialisations: [], requiresForm: false, applyLink: "", elearnLink: "", description: "", placementDate: "",
};

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [tab, setTab] = useState("opps");
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [adminForm, setAdminForm] = useState({ name: "", username: "", password: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = await api("/api/opportunities");
      setData(d);
      if (d.user?.role === "admin") setAdmins((await api("/api/admin/create-admin")).admins);
    } catch (e) {
      setMsg({ type: "error", text: e.message });
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toggleSpec = (s) =>
    setForm((f) => ({
      ...f,
      specialisations: f.specialisations.includes(s) ? f.specialisations.filter((x) => x !== s) : [...f.specialisations, s],
    }));

  async function saveOpp(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const body = { ...form, deadline: form.deadline ? new Date(form.deadline).toISOString() : "" };
      if (editId) await api(`/api/opportunities/${editId}`, { method: "PUT", body });
      else await api("/api/opportunities", { method: "POST", body });
      setMsg({ type: "ok", text: editId ? "Opportunity updated." : "Opportunity published." });
      setForm(EMPTY);
      setEditId(null);
      await load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  function edit(o) {
    setForm({
      company: o.company, role: o.role || "", stipend: o.stipend, deadline: toLocalInput(o.deadline),
      specialisations: o.specialisations, requiresForm: o.requiresForm,
      applyLink: o.applyLink || "", elearnLink: o.elearnLink || "", description: o.description || "",
      placementDate: o.placementDate || "",
    });
    setEditId(o._id);
    setMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(o) {
    if (!confirm(`Delete ${o.company}? Student application records for it will be removed too.`)) return;
    try {
      await api(`/api/opportunities/${o._id}`, { method: "DELETE" });
      setMsg({ type: "ok", text: "Opportunity deleted." });
      await load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  }

  async function addAdmin(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const r = await api("/api/admin/create-admin", { method: "POST", body: adminForm });
      setMsg({ type: "ok", text: r.promoted ? "Existing account is now an admin." : "Admin created." });
      setAdminForm({ name: "", username: "", password: "" });
      await load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <p className="hint">{msg ? msg.text : "Loading"}</p>;
  if (data.user?.role !== "admin")
    return (
      <section className="auth">
        <h1>Admins only</h1>
        <p className="lede">
          {data.user ? "Your account does not have admin access." : <>Please <Link href="/login">sign in</Link> with an admin account.</>}
        </p>
      </section>
    );

  const now = Date.now();
  return (
    <>
      <section className="hero">
        <h1>Admin</h1>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === "opps"} className="chip" aria-pressed={tab === "opps"} onClick={() => setTab("opps")}>Opportunities</button>
          <button role="tab" aria-selected={tab === "admins"} className="chip" aria-pressed={tab === "admins"} onClick={() => setTab("admins")}>Admins</button>
        </div>
      </section>

      {msg && <p className={`msg ${msg.type === "ok" ? "msg-ok" : "msg-error"}`} role="status">{msg.text}</p>}

      {tab === "opps" && (
        <div className="admin-grid">
          <form onSubmit={saveOpp} className="form panel">
            <h2>{editId ? "Edit opportunity" : "Post an opportunity"}</h2>
            <div className="field">
              <label htmlFor="company">Company name</label>
              <input id="company" value={form.company} onChange={set("company")} required />
            </div>
            <div className="field">
              <label htmlFor="role">Role (optional)</label>
              <input id="role" value={form.role} onChange={set("role")} placeholder="Investment & Client Operations Intern" />
            </div>
            <div className="field">
              <label htmlFor="stipend">Stipend</label>
              <input id="stipend" value={form.stipend} onChange={set("stipend")} placeholder="₹25,000 per month" required />
            </div>
            <div className="field">
              <label htmlFor="deadline">Deadline</label>
              <input id="deadline" type="datetime-local" value={form.deadline} onChange={set("deadline")} required />
            </div>
            <fieldset className="field">
              <legend>Specialisation</legend>
              <div className="chips wrap">
                {SPECIALISATIONS.map((s) => (
                  <button type="button" key={s} className="chip" aria-pressed={form.specialisations.includes(s)} onClick={() => toggleSpec(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="check-row">
              <input type="checkbox" checked={form.requiresForm} onChange={(e) => setForm({ ...form, requiresForm: e.target.checked })} />
              Google Form is required as well as eLearn
            </label>
            <div className="field">
              <label htmlFor="applyLink">Google Form / apply link{form.requiresForm ? "" : " (optional)"}</label>
              <input id="applyLink" type="url" value={form.applyLink} onChange={set("applyLink")} placeholder="https://forms.gle/..." required={form.requiresForm} />
            </div>
            <div className="field">
              <label htmlFor="elearnLink">Specific eLearn link (optional)</label>
              <input id="elearnLink" type="url" value={form.elearnLink} onChange={set("elearnLink")} placeholder="Leave empty to use the default eLearn site" />
            </div>
            <div className="field">
              <label htmlFor="placementDate">Placement process date (optional)</label>
              <input id="placementDate" type="date" value={form.placementDate} onChange={set("placementDate")} />
              <p className="hint">Leave empty if not decided. Students will see "To be decided". The company is deleted automatically after this date passes.</p>
            </div>
            <div className="field">
              <label htmlFor="description">Details (optional)</label>
              <textarea id="description" rows={4} value={form.description} onChange={set("description")} />
            </div>
            <div className="actions">
              <button className="btn btn-primary" disabled={busy}>{editId ? "Save changes" : "Publish"}</button>
              {editId && <button type="button" className="btn btn-ghost" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancel edit</button>}
            </div>
          </form>

          <section aria-labelledby="all-h">
            <h2 id="all-h" className="section-title">All opportunities <span className="count">{data.items.length}</span></h2>
            {data.items.length === 0 && <p className="empty">Nothing posted yet. Use the form to add the first one.</p>}
            <ul className="admin-list">
              {data.items.map((o) => {
                const live = new Date(o.deadline).getTime() >= now;
                const st = data.stats?.[o._id] || { elearn: 0, form: 0 };
                return (
                  <li key={o._id} className="admin-item">
                    <div>
                      <strong>{o.company}</strong>
                      <span className={`pill ${live ? "pill-ok" : "pill-muted"}`}>{live ? "Live" : "Closed"}</span>
                      <p className="role">{fmtDateTime(o.deadline)} · {o.stipend}</p>
                      <p className="role">Placement process: {o.placementDate ? fmtDay(o.placementDate) : "To be decided"}</p>
                      <p className="role">
                        Marked applied by students: eLearn {st.elearn}{o.requiresForm ? `, Google Form ${st.form}` : ""}
                      </p>
                    </div>
                    <div className="actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => edit(o)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(o)}>Delete</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}

      {tab === "admins" && (
        <div className="admin-grid">
          <form onSubmit={addAdmin} className="form panel">
            <h2>Add an admin</h2>
            <p className="hint">Enter a username that already has an account to promote it, or fill in all fields to create a new admin.</p>
            <div className="field">
              <label htmlFor="an">Full name</label>
              <input id="an" value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="au">Username</label>
              <input id="au" value={adminForm.username} onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="ap">Password (for a new account)</label>
              <input id="ap" type="password" value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} minLength={6} />
            </div>
            <button className="btn btn-primary" disabled={busy}>Add admin</button>
          </form>
          <section>
            <h2 className="section-title">Current admins <span className="count">{admins.length}</span></h2>
            <ul className="admin-list">
              {admins.map((a) => (
                <li key={a._id} className="admin-item">
                  <div>
                    <strong>{a.name || a.username}</strong>
                    <p className="role">{a.username}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}
