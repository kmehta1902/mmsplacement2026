"use client";
import Link from "next/link";
import { dayOf, monthOf, timeOf, fmtDateTime, fmtDay, timeLeft } from "@/lib/format";
import { getStatus } from "@/lib/status";

export default function OpportunityCard({ opp, mine, user, elearnUrl, now, past, isNext, onToggle }) {
  const left = timeLeft(opp.deadline, now);
  const status = getStatus(opp, mine);
  const elearn = opp.elearnLink || elearnUrl;

  return (
    <article className={`card ${past ? "card-past" : ""} ${isNext ? "card-next" : ""}`}>
      <div className="date" aria-label={`Deadline ${fmtDateTime(opp.deadline)}`}>
        <span className="date-day">{dayOf(opp.deadline)}</span>
        <span className="date-month">{monthOf(opp.deadline)}</span>
        <span className="date-time">{timeOf(opp.deadline)}</span>
      </div>

      <div className="card-body">
        <div className="card-head">
          <div>
            <h3>{opp.company}</h3>
            {opp.role && <p className="role">{opp.role}</p>}
          </div>
          <div className="pills">
            {isNext && !past && <span className="pill pill-next">Closes next</span>}
            <span className={`pill ${past ? "pill-muted" : left.urgent ? "pill-urgent" : "pill-ok"}`}>{left.text}</span>
          </div>
        </div>

        <p className="stipend">{opp.stipend}</p>
        <ul className="tags" aria-label="Specialisations">
          {opp.specialisations.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>

        <p className="needs">
          Needs {opp.requiresForm ? "eLearn and the Google Form" : "eLearn only"}
        </p>
        <p className="needs">
          Placement process: {opp.placementDate ? fmtDay(opp.placementDate) : "To be decided"}
        </p>

        {opp.description && (
          <details className="more">
            <summary>More details</summary>
            <p>{opp.description}</p>
          </details>
        )}

        {!past && (
          <div className="actions">
            {elearn ? (
              <a className="btn btn-primary" href={elearn} target="_blank" rel="noopener noreferrer">
                Apply on eLearn
              </a>
            ) : null}
            {opp.applyLink && (
              <a className="btn btn-ghost" href={opp.applyLink} target="_blank" rel="noopener noreferrer">
                {opp.requiresForm ? "Open Google Form" : "Extra info link"}
              </a>
            )}
          </div>
        )}

        {user ? (
          <div className="tracker">
            <span className={`status status-${status.key}`}>{status.label}</span>
            {!past && (
              <div className="checks">
                <label>
                  <input
                    type="checkbox"
                    checked={!!mine?.elearnApplied}
                    onChange={(e) => onToggle(opp._id, { elearnApplied: e.target.checked })}
                  />
                  I applied on eLearn
                </label>
                {opp.requiresForm && (
                  <label>
                    <input
                      type="checkbox"
                      checked={!!mine?.formApplied}
                      onChange={(e) => onToggle(opp._id, { formApplied: e.target.checked })}
                    />
                    I submitted the Google Form
                  </label>
                )}
              </div>
            )}
          </div>
        ) : (
          !past && (
            <p className="hint">
              <Link href="/login">Sign in</Link> to track whether you have applied.
            </p>
          )
        )}
      </div>
    </article>
  );
}
