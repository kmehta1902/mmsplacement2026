"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { SPECIALISATIONS, OPEN_TO_ALL } from "@/lib/constants";
import { timeLeft, todayIST, fmtDay, dayNum, monthStr } from "@/lib/format";
import { getStatus } from "@/lib/status";
import OpportunityCard from "@/components/OpportunityCard";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [spec, setSpec] = useState("All");
  const [now, setNow] = useState(Date.now());
  const [mine, setMine] = useState({});

  const load = useCallback(async () => {
    try {
      const d = await api("/api/opportunities");
      setData(d);
      setMine(d.mine || {});
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => setNow(Date.now()), 30000); // keeps countdowns fresh, moves cards live -> past
    return () => clearInterval(t);
  }, [load]);

  async function toggle(opportunityId, patch) {
    const before = mine[opportunityId];
    setMine((m) => ({ ...m, [opportunityId]: { ...(m[opportunityId] || {}), ...patch } })); // optimistic
    try {
      await api("/api/applications", { method: "POST", body: { opportunityId, ...patch } });
    } catch (e) {
      setMine((m) => ({ ...m, [opportunityId]: before }));
      setError(e.message);
    }
  }

  const { live, past, schedule } = useMemo(() => {
    if (!data) return { live: [], past: [], schedule: [] };
    const needle = q.trim().toLowerCase();
    const match = (o) =>
      (spec === "All" || o.specialisations.includes(spec) || o.specialisations.includes(OPEN_TO_ALL)) &&
      (!needle || `${o.company} ${o.role}`.toLowerCase().includes(needle));
    const items = data.items.filter(match);
    const today = todayIST(now);
    // Placement process still to happen: no date yet (to be decided) or the date is today/later.
    // Included whether the eLearn deadline is still live or already closed.
    const schedule = items
      .filter((o) => !o.placementDate || o.placementDate >= today)
      .sort((a, b) => {
        if (a.placementDate && b.placementDate) return a.placementDate.localeCompare(b.placementDate);
        if (a.placementDate) return -1;
        if (b.placementDate) return 1;
        return new Date(a.deadline) - new Date(b.deadline);
      });
    return {
      schedule,
      live: items.filter((o) => new Date(o.deadline).getTime() >= now), // nearest deadline first
      past: items.filter((o) => new Date(o.deadline).getTime() < now).reverse(), // most recently closed first
    };
  }, [data, q, spec, now]);

  const user = data?.user;
  const allLive = data ? data.items.filter((o) => new Date(o.deadline).getTime() >= now) : [];
  const doneCount = allLive.filter((o) => getStatus(o, mine[o._id]).key === "applied").length;

  return (
    <>
      <section className="hero">
        <h1>Placement notifications for MMS 2026–2028</h1>
        {data && (
          <p className="lede">
            {allLive.length === 0
              ? "No opportunities are open right now. Check back soon."
              : `${allLive.length} open ${allLive.length === 1 ? "opportunity" : "opportunities"}. Next deadline: ${allLive[0].company}, ${timeLeft(allLive[0].deadline, now).text}.`}
            {user && allLive.length > 0 && ` You have applied to ${doneCount} of ${allLive.length}.`}
          </p>
        )}
      </section>

      <section className="elearn" aria-labelledby="elearn-h">
        <div>
          <h2 id="elearn-h">Apply on eLearn</h2>
          <p>Every application is submitted on eLearn. Some companies also ask for a Google Form, which is marked on the card.</p>
        </div>
        {data?.elearnUrl ? (
          <a className="btn btn-mark" href={data.elearnUrl} target="_blank" rel="noopener noreferrer">
            Open eLearn
          </a>
        ) : (
          <span className="hint on-dark">eLearn link not set yet</span>
        )}
      </section>

      <section className="filters" aria-label="Filter opportunities">
        <input
          type="search"
          placeholder="Search company or role"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search company or role"
        />
        <div className="chips" role="group" aria-label="Specialisation">
          {["All", ...SPECIALISATIONS.filter((s) => s !== OPEN_TO_ALL)].map((s) => (
            <button key={s} className="chip" aria-pressed={spec === s} onClick={() => setSpec(s)}>
              {s}
            </button>
          ))}
        </div>
      </section>

      {error && <p className="msg msg-error" role="alert">{error}</p>}
      {!data && !error && <p className="hint">Loading opportunities</p>}

      {data && (
        <>
          <section aria-labelledby="live-h">
            <h2 id="live-h" className="section-title">Live opportunities <span className="count">{live.length}</span></h2>
            {live.length === 0 ? (
              <p className="empty">Nothing live{spec !== "All" || q ? " for this filter" : " right now"}.</p>
            ) : (
              <div className="grid">
                {live.map((o, i) => (
                  <OpportunityCard
                    key={o._id}
                    opp={o}
                    mine={mine[o._id]}
                    user={user}
                    elearnUrl={data.elearnUrl}
                    now={now}
                    isNext={i === 0}
                    onToggle={toggle}
                  />
                ))}
              </div>
            )}
          </section>

          <section aria-labelledby="sched-h">
            <h2 id="sched-h" className="section-title">Placement process schedule <span className="count">{schedule.length}</span></h2>
            <p className="hint">Companies whose placement process is still to happen, including those where the eLearn deadline has passed.</p>
            {schedule.length === 0 ? (
              <p className="empty">No pending placement processes.</p>
            ) : (
              <ul className="schedule">
                {schedule.map((o) => {
                  const open = new Date(o.deadline).getTime() >= now;
                  return (
                    <li key={o._id} className="sched-row">
                      <div className={`sched-date ${o.placementDate ? "" : "tbd"}`}>
                        {o.placementDate ? (
                          <>
                            <span className="date-day">{dayNum(o.placementDate)}</span>
                            <span className="date-month">{monthStr(o.placementDate)}</span>
                          </>
                        ) : (
                          <span className="tbd-text">TBD</span>
                        )}
                      </div>
                      <div className="sched-main">
                        <h3>{o.company}</h3>
                        {o.role && <p className="role">{o.role}</p>}
                        <p className="sched-when">
                          Placement date: {o.placementDate ? fmtDay(o.placementDate) : "To be decided"}
                        </p>
                      </div>
                      <span className={`pill ${open ? "pill-ok" : "pill-muted"}`}>
                        {open ? `eLearn open, ${timeLeft(o.deadline, now).text}` : "eLearn closed"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="past-h">
            <h2 id="past-h" className="section-title">Past opportunities <span className="count">{past.length}</span></h2>
            {past.length === 0 ? (
              <p className="empty">No closed opportunities yet.</p>
            ) : (
              <div className="grid">
                {past.map((o) => (
                  <OpportunityCard
                    key={o._id}
                    opp={o}
                    mine={mine[o._id]}
                    user={user}
                    elearnUrl={data.elearnUrl}
                    now={now}
                    past
                    onToggle={toggle}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
