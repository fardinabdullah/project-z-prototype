import { experiments } from "../../experiments";
import { formatNumber, t } from "../../i18n";
import { BADGES, localDay, streak } from "./progress";
import { dismissToast, useProgress, useToasts } from "./store";

/** XP and streak in the header; a link to the full progress page. */
export function ProgressChip() {
  const progress = useProgress();
  const days = streak(progress.days, localDay());
  return (
    <a
      className="progress-chip"
      href="#/progress"
      aria-label={t("progress.chipLabel", {
        xp: formatNumber(progress.xp, 0),
        days: formatNumber(days, 0),
      })}
    >
      <b>{formatNumber(progress.xp, 0)}</b> XP
      {days > 0 && (
        <span> · {t("progress.days", { n: formatNumber(days, 0) })}</span>
      )}
    </a>
  );
}

export function ProgressPage() {
  const progress = useProgress();
  const days = streak(progress.days, localDay());
  return (
    <main className="page" id="main" tabIndex={-1}>
      <h1>{t("progress.title")}</h1>
      <p className="lead">{t("progress.lead")}</p>
      <dl className="stats">
        <div>
          <dt>XP</dt>
          <dd>{formatNumber(progress.xp, 0)}</dd>
        </div>
        <div>
          <dt>{t("progress.streak")}</dt>
          <dd>{t("progress.days", { n: formatNumber(days, 0) })}</dd>
        </div>
        <div>
          <dt>{t("progress.badgeCount")}</dt>
          <dd>
            {formatNumber(progress.badges.length, 0)} /{" "}
            {formatNumber(BADGES.length, 0)}
          </dd>
        </div>
      </dl>

      <h2>{t("progress.badges")}</h2>
      <ul className="badges">
        {[...BADGES]
          .sort(
            (a, b) =>
              Number(progress.badges.includes(b.id)) -
              Number(progress.badges.includes(a.id)),
          )
          .map((badge) => {
            const earned = progress.badges.includes(badge.id);
            return (
              <li key={badge.id} className={earned ? "earned" : undefined}>
                <span className="badge-mark" aria-hidden="true">
                  {earned ? "★" : "☆"}
                </span>
                <div>
                  <b>{t(badge.name)}</b>
                  <span className="muted">
                    {earned ? t("progress.earned") : t("progress.locked")} ·{" "}
                    {t(badge.description)}
                  </span>
                </div>
              </li>
            );
          })}
      </ul>

      <h2>{t("progress.questions")}</h2>
      <ul className="done-list">
        {experiments.map((e) => {
          const finished = e.questions.filter((q) =>
            progress.done.includes(`${e.id}/${q.id}`),
          ).length;
          return (
            <li key={e.id}>
              <a href={`#/${e.id}`}>{t(e.title)}</a>
              <span className="meter" aria-hidden="true">
                <span
                  style={{ width: `${(100 * finished) / e.questions.length}%` }}
                />
              </span>
              <span className="muted">
                {formatNumber(finished, 0)} /{" "}
                {formatNumber(e.questions.length, 0)}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="note">{t("progress.private")}</p>
    </main>
  );
}

/** Short messages for XP and new badges, read out by screen readers too. */
export function Toasts() {
  const toasts = useToasts();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          className="toast"
          onClick={() => dismissToast(toast.id)}
        >
          {toast.xp > 0 && <b>+{formatNumber(toast.xp, 0)} XP</b>}
          {toast.badges.map((id) => {
            const badge = BADGES.find((b) => b.id === id)!;
            return (
              <span key={id}>
                ★ {t("progress.newBadge", { name: t(badge.name) })}
              </span>
            );
          })}
        </button>
      ))}
    </div>
  );
}
