/*
 * Push notifications (Figma "Push notifications + Inbox messages + Email").
 * Shown as phone-style banners when something new happens: a new Inbox message,
 * or orders executing after you move the clock forward in the Demo panel.
 * Clicking a banner opens the Inbox. Banners close themselves after 8 seconds.
 */
import { useEffect, useRef, useState } from 'react';
import { dateShort, money } from '../../lib/format.js';
import { useActivity } from '../../lib/activity.js';
import { useStore } from '../../state/store.jsx';
import logo from '../../assets/icons/logo.svg';
import './push.css';

const MAX = 3;

function fromMessage(m) {
  if (m.type === 'reminder')
    return { title: 'Upcoming Auto Invest reminder', text: `You have scheduled orders for ${dateShort(m.runDate)}. Make sure you have enough funds before then.` };
  if (m.type === 'failed')
    return { title: 'Auto Invest order didn’t go through', text: `Your order for ${m.order.product.name} didn’t go through. Go to your account for more information.` };
  if (m.type === 'cancelled')
    return { title: 'Auto Invest plan cancelled', text: `We’ve cancelled your Auto Invest plan for ${m.product.name}. Go to your account for more information.` };
  return {
    title: 'Auto Invest plan ending soon',
    text: `Your Auto Invest plan for ${m.product.name} is expiring on ${dateShort(m.plan.lastExecution)}. You can change the end date at any time.`,
  };
}

export default function PushNotifications({ onOpen }) {
  const { state } = useStore();
  const { executions, messages } = useActivity();
  const months = state.demo.monthsAhead;
  const [toasts, setToasts] = useState([]);
  const seen = useRef(null);

  useEffect(() => {
    const executedIds = executions.filter((e) => e.status === 'executed').map((e) => e.id);
    const messageIds = messages.map((m) => m.id);
    const prev = seen.current;
    seen.current = { months, executed: new Set(executedIds), messages: new Set(messageIds) };
    if (!prev) return; // first render: nothing is "new"

    const fresh = [];
    if (months > prev.months) {
      for (const e of executions) {
        if (e.status === 'executed' && !prev.executed.has(e.id)) {
          fresh.push({
            id: `x-${e.id}`,
            date: e.date,
            target: 'orders',
            title: 'Auto Invest order executed',
            text: `Your ${money(e.amount)} plan for ${e.product.name} executed. Go to your account for more information.`,
          });
        }
      }
    }
    for (const m of messages) {
      if (!prev.messages.has(m.id)) fresh.push({ id: `m-${m.id}`, date: m.date, target: 'messages', ...fromMessage(m) });
    }
    if (!fresh.length) return;
    fresh.sort((a, b) => b.date.localeCompare(a.date));
    const stamp = Date.now();
    const banners = fresh.slice(0, MAX).map((f) => ({ ...f, key: `${f.id}-${stamp}`, more: 0 }));
    if (fresh.length > MAX) banners[MAX - 1].more = fresh.length - MAX;
    setToasts((t) => [...banners, ...t].slice(0, MAX));
  }, [executions, messages, months]);

  useEffect(() => {
    if (!toasts.length) return;
    const timer = setTimeout(() => setToasts((t) => t.slice(0, -1)), 8000);
    return () => clearTimeout(timer);
  }, [toasts]);

  if (!toasts.length) return null;
  return (
    <div className="push-stack" aria-live="polite">
      {toasts.map((t) => (
        <button
          type="button"
          key={t.key}
          className="push"
          onClick={() => {
            setToasts((all) => all.filter((x) => x.key !== t.key));
            onOpen(t.target);
          }}
        >
          <span className="push__icon">
            <img src={logo} alt="" width="22" height="14" />
          </span>
          <span className="push__body">
            <span className="push__head">
              <span className="push__title">{t.title}</span>
              <span className="push__time">now</span>
            </span>
            <span className="push__text">{t.text}</span>
            {t.more > 0 && <span className="push__more">+{t.more} more notifications</span>}
          </span>
        </button>
      ))}
    </div>
  );
}
