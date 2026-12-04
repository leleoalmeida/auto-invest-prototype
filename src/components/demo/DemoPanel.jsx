/*
 * Demo panel (bottom left): switches that turn on the states from the designs,
 * a clock you can fast-forward, and Reset demo. It is not part of the product;
 * it is there so you can show every state without editing code.
 * To add a switch: add a key to `demo` in state/store.jsx, list it below,
 * then read `state.demo.yourKey` where it matters.
 */
import { useState } from 'react';
import { useStore } from '../../state/store.jsx';
import { dateLong, toISO, today } from '../../lib/format.js';
import './demo.css';

const switches = [
  { key: 'fees', label: 'Fees', hint: '€ 1,00 per order in setup and Portfolio' },
  { key: 'lowBalance', label: 'Low balance', hint: '“Add funds” alerts when cash is short' },
  { key: 'creationError', label: 'Creation error', hint: 'Setting up or saving a plan fails' },
  { key: 'maintenance', label: 'Maintenance', hint: 'Setup is closed for maintenance' },
  { key: 'planLimit', label: 'Plan limit reached', hint: 'User already has 100 active plans' },
  { key: 'noFunds', label: 'No funds for orders', hint: 'From today, Auto Invest orders fail. 3 in a row cancel the plan' },
];

/* Most switches are booleans. "No funds" stores the date it was turned on, so only later orders fail. */
const isOn = (demo, key) => (key === 'noFunds' ? Boolean(demo.noFundsFrom) : demo[key]);
const changeFor = (key, on) => (key === 'noFunds' ? { noFundsFrom: on ? toISO(today()) : null } : { [key]: on });

export default function DemoPanel({ onReset }) {
  const { state, dispatch } = useStore();
  const [open, setOpen] = useState(false);
  const { demo } = state;
  const set = (changes) => dispatch({ type: 'setDemo', changes });
  const activeCount = switches.filter((s) => isOn(demo, s.key) !== (s.key === 'lowBalance')).length + (demo.monthsAhead ? 1 : 0);

  return (
    <div className="demo">
      {open && (
        <div className="demo__card" role="dialog" aria-label="Demo settings">
          <div className="demo__head">
            <span className="body-medium">Demo settings</span>
            <span className="demo__note">Not part of the product</span>
          </div>
          {switches.map((s) => (
            <label key={s.key} className="demo__row">
              <span className="demo__text">
                <span className="body-medium">{s.label}</span>
                <span className="demo__hint">{s.hint}</span>
              </span>
              <input
                type="checkbox"
                role="switch"
                className="demo__switch"
                checked={isOn(demo, s.key)}
                onChange={(e) => set(changeFor(s.key, e.target.checked))}
              />
            </label>
          ))}
          <div className="demo__row demo__row--clock">
            <span className="demo__text">
              <span className="body-medium">Today is {dateLong(toISO(today()))}</span>
              <span className="demo__hint">Move time forward so plans execute: Portfolio, Orders, Transactions and Inbox fill up</span>
            </span>
            <div className="demo__stepper">
              <button type="button" disabled={!demo.monthsAhead} onClick={() => set({ monthsAhead: demo.monthsAhead - 1 })} aria-label="One month back">
                −
              </button>
              <span>{demo.monthsAhead ? `+${demo.monthsAhead} mo` : 'Now'}</span>
              <button type="button" onClick={() => set({ monthsAhead: demo.monthsAhead + 1 })} aria-label="One month forward">
                +
              </button>
            </div>
          </div>
          <button
            type="button"
            className="demo__reset"
            onClick={() => {
              onReset();
              setOpen(false);
            }}
          >
            Reset demo (plans and settings)
          </button>
        </div>
      )}
      <button type="button" className={`demo__toggle ${open ? 'is-open' : ''}`} onClick={() => setOpen((o) => !o)}>
        Demo{activeCount > 0 && <span className="demo__badge">{activeCount}</span>}
      </button>
    </div>
  );
}
