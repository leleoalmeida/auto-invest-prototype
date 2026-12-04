/*
 * "Set up Auto Invest" banner at the top of the Markets sidebar
 * (Figma: Desktop - Markets › Banner).
 *
 * Rule from the design notes: closing it hides it straight away, without a
 * confirmation. It comes back after a week, at most N times (N = 2), so it is
 * shown 1 + N times in all. The numbers live in `marketsBanner` in
 * data/mockData.js; the dates it was closed are kept in the store, so the
 * Demo panel's fast-forward brings it back and Reset demo clears them.
 */
import { marketsBanner } from '../../data/mockData.js';
import { fromISO, toISO, today } from '../../lib/format.js';
import { useStore } from '../../state/store.jsx';
import calendar from '../../assets/markets/banner-calendar.svg';
import closeIcon from '../../assets/markets/banner-close.svg';
import chevron from '../../assets/markets/link-chevron.svg';

const DAY = 24 * 60 * 60 * 1000;

/** Whether the banner shows, given the dates it was closed and today's date. */
export function bannerVisible(dismissals, now = today(), rule = marketsBanner) {
  if (dismissals.length === 0) return true;
  if (dismissals.length > rule.reappearTimes) return false;
  const last = fromISO(dismissals[dismissals.length - 1]);
  return now - last >= rule.reappearAfterDays * DAY;
}

export default function MarketsBanner({ onSetup }) {
  const { state, dispatch } = useStore();
  if (!bannerVisible(state.bannerDismissals)) return null;

  return (
    <section className="mk-banner" aria-label="Auto Invest">
      <div className="mk-banner__top">
        <img src={calendar} alt="" width="58" height="58" />
        <div className="mk-banner__actions">
          <span className="mk-banner__new">New</span>
          <button
            type="button"
            className="mk-banner__close"
            aria-label="Close banner"
            onClick={() => dispatch({ type: 'dismissBanner', on: toISO(today()) })}
          >
            <img src={closeIcon} alt="" width="20" height="20" />
          </button>
        </div>
      </div>
      <p className="mk-banner__title">Set up Auto Invest with an amount and a schedule you choose.</p>
      <button type="button" className="mk-banner__link" onClick={() => onSetup()}>
        Set up Auto Invest
        <img src={chevron} alt="" width="20" height="20" />
      </button>
    </section>
  );
}
