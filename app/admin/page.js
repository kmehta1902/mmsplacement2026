"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { SPECIALISATIONS } from "@/lib/constants";
import { fmtDateTime, fmtDay, toLocalInput } from "@/lib/format";

const EMPTY = {
  company: "", role: "", stipend: "", deadline: "",
  specialisations: [], requiresForm: false, applyLink: "", elearnLink: "", description: "", placementDate: "", handlingCommittee: "",
};

const CEMPTY = { course: "", psecName: "", psecContact: "", depPsec1Name: "", depPsec1Contact: "", depPsec2Name: "", depPsec2Contact: "" };

function Person({ role, name, phone }) {
  if (!name) return null;
  return (
    <li>
      <strong>{role}</strong> {name}{" "}
      <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a>
    </li>
  );
}

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [tab, setTab] = useState("opps");
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [adminForm, setAdminForm] = useState({ name: "", username: "", password: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [committees, setCommittees] = useState([]);
  const [approveNew, setApproveNew] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [cForm, setCForm] = useState(CEMPTY);
  const [editCid, setEditCid] = useState(null);

  const load = useCallback(async () => {
    try {
      const d = await api("/api/opportunities");
      setData(d);
      if (d.user?.role === "admin") {
        setAdmins((await api("/api/admin/create-admin")).admins);
        setCommittees((await api("/api/admin/committees")).committees);
      }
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
      handlingCommittee: o.handlingCommittee?._id || "",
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
      const r = await api("/api/admin/create-admin", { method: "POST", body: { ...adminForm, canEditCompanies: approveNew } });
      setMsg({ type: "ok", text: r.promoted ? "Existing account is now an admin." : "Admin created." });
      setAdminForm({ name: "", username: "", password: "" });
      setApproveNew(false);
      await load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function updateAdmin(a, patch) {
    setMsg(null);
    try {
      await api(`/api/admin/admins/${a._id}`, { method: "PATCH", body: patch });
      setMsg({ type: "ok", text: patch.canEditCompanies ? `${a.username} can now add, edit and delete companies.` : `${a.username} is now view only.` });
      await load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  }

  async function removeAdmin(a) {
    if (!confirm(`Remove admin access for ${a.username}? Their account stays as a normal student account.`)) return;
    setMsg(null);
    try {
      await api(`/api/admin/admins/${a._id}`, { method: "DELETE" });
      setMsg({ type: "ok", text: `${a.username} is no longer an admin.` });
      await load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setMsg(null);
    if (pw.next !== pw.confirm) return setMsg({ type: "error", text: "The new password and its confirmation do not match." });
    setBusy(true);
    try {
      await api("/api/auth/change-password", { method: "POST", body: { currentPassword: pw.current, newPassword: pw.next } });
      setMsg({ type: "ok", text: "Password changed." });
      setPw({ current: "", next: "", confirm: "" });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function saveCommittee(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (editCid) await api(`/api/admin/committees/${editCid}`, { method: "PUT", body: cForm });
      else await api("/api/admin/committees", { method: "POST", body: cForm });
      setMsg({ type: "ok", text: editCid ? "Committee updated." : "Committee saved." });
      setCForm(CEMPTY);
      setEditCid(null);
      await load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  function editCommittee(c) {
    setCForm({
      course: c.course, psecName: c.psecName, psecContact: c.psecContact,
      depPsec1Name: c.depPsec1Name || "", depPsec1Contact: c.depPsec1Contact || "",
      depPsec2Name: c.depPsec2Name || "", depPsec2Contact: c.depPsec2Contact || "",
    });
    setEditCid(c._id);
    setMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeCommittee(c) {
    if (!confirm(`Delete the ${c.course} committee? Companies assigned to it will become unassigned.`)) return;
    try {
      await api(`/api/admin/committees/${c._id}`, { method: "DELETE" });
      setMsg({ type: "ok", text: "Committee deleted." });
      await load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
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
  const canEdit = !!data.user.canEdit;
  const isSuper = !!data.user.isSuper;
  return (
    <>
      <section className="hero">
        <h1>Admin</h1>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === "opps"} className="chip" aria-pressed={tab === "opps"} onClick={() => setTab("opps")}>Opportunities</button>
          <button role="tab" aria-selected={tab === "admins"} className="chip" aria-pressed={tab === "admins"} onClick={() => setTab("admins")}>Admins</button>
          <button role="tab" aria-selected={tab === "committees"} className="chip" aria-pressed={tab === "committees"} onClick={() => setTab("committees")}>Committees</button>
          <button role="tab" aria-selected={tab === "account"} className="chip" aria-pressed={tab === "account"} onClick={() => setTab("account")}>My password</button>
        </div>
      </section>

      {msg && <p className={`msg ${msg.type === "ok" ? "msg-ok" : "msg-error"}`} role="status">{msg.text}</p>}

      {tab === "opps" && (
        <div className={`admin-grid ${canEdit ? "" : "single"}`}>
          {canEdit && (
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
              <label htmlFor="handler">Course handling this company (admin only)</label>
              <select id="handler" value={form.handlingCommittee} onChange={set("handlingCommittee")}>
                <option value="">Not assigned</option>
                {committees.map((c) => (
                  <option key={c._id} value={c._id}>{c.course}</option>
                ))}
              </select>
              <p className="hint">Students never see this. Add courses in the Committees tab.</p>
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
          )}

          <section aria-labelledby="all-h">
            {!canEdit && (
              <p className="msg msg-warn">You can view companies and admin-only details, but you are not approved to add, edit or delete companies. Ask a super admin for approval.</p>
            )}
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
                      {o.handlingCommittee && (
                        <details className="more">
                          <summary>Handled by {o.handlingCommittee.course} (admin only)</summary>
                          <ul className="contacts">
                            <Person role="PSEC" name={o.handlingCommittee.psecName} phone={o.handlingCommittee.psecContact} />
                            <Person role="DepPSec-1" name={o.handlingCommittee.depPsec1Name} phone={o.handlingCommittee.depPsec1Contact} />
                            <Person role="DepPSec-2" name={o.handlingCommittee.depPsec2Name} phone={o.handlingCommittee.depPsec2Contact} />
                          </ul>
                        </details>
                      )}
                      <p className="role">
                        Marked applied by students: eLearn {st.elearn}{o.requiresForm ? `, Google Form ${st.form}` : ""}
                      </p>
                    </div>
                    {canEdit && (
                      <div className="actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => edit(o)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(o)}>Delete</button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}

      {tab === "committees" && (
        <div className="admin-grid">
          <form onSubmit={saveCommittee} className="form panel">
            <h2>{editCid ? "Edit committee" : "Add a course committee"}</h2>
            <p className="hint">Only admins can see these details.</p>
            <div className="field">
              <label htmlFor="c-course">Course</label>
              <input id="c-course" value={cForm.course} onChange={(e) => setCForm({ ...cForm, course: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="c-pn">PSEC name</label>
              <input id="c-pn" value={cForm.psecName} onChange={(e) => setCForm({ ...cForm, psecName: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="c-pc">PSEC contact number</label>
              <input id="c-pc" type="tel" value={cForm.psecContact} onChange={(e) => setCForm({ ...cForm, psecContact: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="c-d1n">DepPSec-1 name</label>
              <input id="c-d1n" value={cForm.depPsec1Name} onChange={(e) => setCForm({ ...cForm, depPsec1Name: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="c-d1c">DepPSec-1 contact number</label>
              <input id="c-d1c" type="tel" value={cForm.depPsec1Contact} onChange={(e) => setCForm({ ...cForm, depPsec1Contact: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="c-d2n">DepPSec-2 name</label>
              <input id="c-d2n" value={cForm.depPsec2Name} onChange={(e) => setCForm({ ...cForm, depPsec2Name: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="c-d2c">DepPSec-2 contact number</label>
              <input id="c-d2c" type="tel" value={cForm.depPsec2Contact} onChange={(e) => setCForm({ ...cForm, depPsec2Contact: e.target.value })} />
            </div>
            <div className="actions">
              <button className="btn btn-primary" disabled={busy}>{editCid ? "Save changes" : "Save committee"}</button>
              {editCid && <button type="button" className="btn btn-ghost" onClick={() => { setEditCid(null); setCForm(CEMPTY); }}>Cancel edit</button>}
            </div>
          </form>
          <section>
            <h2 className="section-title">Course committees <span className="count">{committees.length}</span></h2>
            {committees.length === 0 && <p className="empty">No committees added yet.</p>}
            <ul className="admin-list">
              {committees.map((c) => (
                <li key={c._id} className="admin-item">
                  <div>
                    <strong>{c.course}</strong>
                    <ul className="contacts">
                      <Person role="PSEC" name={c.psecName} phone={c.psecContact} />
                      <Person role="DepPSec-1" name={c.depPsec1Name} phone={c.depPsec1Contact} />
                      <Person role="DepPSec-2" name={c.depPsec2Name} phone={c.depPsec2Contact} />
                    </ul>
                  </div>
                  <div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => editCommittee(c)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => removeCommittee(c)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {tab === "admins" && (
        <div className={`admin-grid ${isSuper ? "" : "single"}`}>
          {isSuper && (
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
                <label htmlFor="ap">Password (for a new account, min 8 characters)</label>
                <input id="ap" type="password" value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} minLength={8} />
              </div>
              <label className="check-row">
                <input type="checkbox" checked={approveNew} onChange={(e) => setApproveNew(e.target.checked)} />
                Approve to add, edit and delete companies
              </label>
              <button className="btn btn-primary" disabled={busy}>Add admin</button>
            </form>
          )}
          <section>
            <h2 className="section-title">Current admins <span className="count">{admins.length}</span></h2>
            {!isSuper && (
              <p className="hint">Only a super admin can add or remove admins and approve who can edit companies.</p>
            )}
            <ul className="admin-list">
              {admins.map((a) => (
                <li key={a._id} className="admin-item">
                  <div>
                    <strong>{a.name || a.username}</strong>
                    {a.isSuper && <span className="pill pill-next">Super admin</span>}
                    <p className="role">{a.username}</p>
                    <p className="role">{a.isSuper || a.canEditCompanies ? "Can add, edit and delete companies" : "View only"}</p>
                  </div>
                  {isSuper && !a.isSuper && (
                    <div className="actions">
                      <label className="check-row">
                        <input type="checkbox" checked={!!a.canEditCompanies} onChange={(e) => updateAdmin(a, { canEditCompanies: e.target.checked })} />
                        Can edit companies
                      </label>
                      <button className="btn btn-danger btn-sm" onClick={() => removeAdmin(a)}>Remove admin</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {tab === "account" && (
        <div className="admin-grid single">
          <form onSubmit={changePassword} className="form panel">
            <h2>Change your password</h2>
            <p className="hint">Enter your current password first. You cannot reuse any of your last 5 passwords.</p>
            <div className="field">
              <label htmlFor="pw-cur">Current password</label>
              <input id="pw-cur" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="pw-new">New password (min 8 characters)</label>
              <input id="pw-new" type="password" autoComplete="new-password" minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="pw-conf">Confirm new password</label>
              <input id="pw-conf" type="password" autoComplete="new-password" minLength={8} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />
            </div>
            <button className="btn btn-primary" disabled={busy}>Change password</button>
          </form>
        </div>
      )}
    </>
  );
}
