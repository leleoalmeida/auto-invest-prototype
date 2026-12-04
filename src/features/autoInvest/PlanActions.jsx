/*
 * Row actions from the "⋯" menu on the Auto Invest page:
 * pause (side panel), resume and cancel (confirmation modals), and the
 * success modal shown after each one.
 */
import { useState } from 'react';
import { dateLong, dateShort, toISO, today } from '../../lib/format.js';
import { productById, useStore } from '../../state/store.jsx';
import { Button, IconButton, Modal, SelectionDropdown, TypeBadge } from '../../components/ui/ui.jsx';
import closeButton from '../../assets/icons/close-button.svg';
import modalCloseButton from '../../assets/icons/modal-close-button.svg';
import modalCheck from '../../assets/icons/modal-check.svg';
import visualCalendar from '../../assets/icons/visual-calendar.svg';
import '../setup/setup.css';
import SidePanel from '../../components/shell/SidePanel.jsx';

/* Dates offered for pausing: today + the next 12 months, month by month. */
function pauseOptions(from) {
  const out = [];
  const d = new Date(from);
  for (let i = 0; i < 13; i++) {
    out.push(toISO(d));
    d.setMonth(d.getMonth() + 1);
  }
  return out;
}

export function PausePanel({ plan, onClose, onDone }) {
  const { dispatch } = useStore();
  const product = productById(plan.productId);
  const start = toISO(today());
  const [from, setFrom] = useState(plan.pauseFrom ?? start);
  const [until, setUntil] = useState(plan.pauseUntil ?? pauseOptions(today())[2]);
  const fromOptions = pauseOptions(today());
  const untilOptions = pauseOptions(new Date(from)).slice(1);
  const editing = plan.status === 'paused';

  const save = () => {
    dispatch({ type: 'pausePlan', id: plan.id, from, until });
    onDone({
      title: editing ? 'Pause dates updated' : 'Auto Invest plan paused',
      text: `Your Auto Invest plan for “${product.name}” is paused from ${dateShort(from)} until ${dateShort(until)}. It will resume automatically after that.`,
    });
  };

  return (
    <SidePanel label="Pause plan">
      <div className="panel-header">
        <p className="panel-header__title body-medium">{editing ? 'Edit pause dates' : 'Pause plan'}</p>
        <IconButton src={closeButton} label="Close" onClick={onClose} />
      </div>
      <div className="panel-block">
        <div className="product-line">
          <span className="h4">{product.name}</span>
          <TypeBadge />
        </div>
        <hr className="divider" />
        <p className="h4 center">Choose when you want to pause your plan</p>
        <div className="stack-12">
          <SelectionDropdown
            icon={visualCalendar}
            label="Pause from"
            value={from}
            options={fromOptions.map((iso) => ({ value: iso, label: dateLong(iso) }))}
            onChange={(v) => {
              setFrom(v);
              if (until <= v) setUntil(pauseOptions(new Date(v))[1]);
            }}
          />
          <SelectionDropdown
            icon={visualCalendar}
            label="Pause until"
            value={until}
            options={untilOptions.map((iso) => ({ value: iso, label: dateLong(iso) }))}
            onChange={setUntil}
          />
        </div>
        <p className="body-regular subdued">No investments are made while your plan is paused. Your plan resumes automatically on the next execution day after the pause.</p>
        <Button full onClick={save}>
          {editing ? 'Save pause dates' : 'Pause plan'}
        </Button>
      </div>
    </SidePanel>
  );
}

export function ConfirmModal({ title, text, cancelLabel, confirmLabel, onCancel, onConfirm }) {
  return (
    <Modal onClose={onCancel}>
      <h3 className="h3">{title}</h3>
      <p className="body-regular">{text}</p>
      <div className="modal__divider" />
      <div className="modal__actions">
        <Button variant="secondary" size="sm" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button size="sm" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export function CancelPlanModal({ plan, onClose, onDone }) {
  const { dispatch } = useStore();
  const name = productById(plan.productId).name;
  return (
    <ConfirmModal
      title="Cancel this Auto Invest plan?"
      text={`Your Auto Invest plan for “${name}” will be cancelled. This action can’t be undone. Any investment scheduled for today will still be processed.`}
      cancelLabel="Keep plan"
      confirmLabel="Cancel plan"
      onCancel={onClose}
      onConfirm={() => {
        dispatch({ type: 'cancelPlan', id: plan.id });
        onDone({
          title: 'Auto Invest plan cancelled',
          text: `Your Auto Invest plan for “${name}” is cancelled. You can set up a new Auto Invest plan for this product at any time.`,
        });
      }}
    />
  );
}

export function ResumePlanModal({ plan, onClose, onDone }) {
  const { dispatch } = useStore();
  const name = productById(plan.productId).name;
  return (
    <ConfirmModal
      title="Resume this Auto Invest plan?"
      text={`Your Auto Invest plan for “${name}” will resume and invest again on the next execution day.`}
      cancelLabel="Keep paused"
      confirmLabel="Resume plan"
      onCancel={onClose}
      onConfirm={() => {
        dispatch({ type: 'resumePlan', id: plan.id });
        onDone({
          title: 'Auto Invest plan resumed',
          text: `Your Auto Invest plan for “${name}” is active again.`,
        });
      }}
    />
  );
}

export function SuccessModal({ title, text, onClose }) {
  return (
    <Modal onClose={onClose}>
      <div className="success-modal__head">
        <IconButton src={modalCloseButton} label="Close" onClick={onClose} />
      </div>
      <img src={modalCheck} alt="" width="42" height="42" className="success-check" style={{ marginTop: -32 }} />
      <h3 className="h3">{title}</h3>
      <p className="body-regular">{text}</p>
      <div className="modal__divider" />
      <div className="modal__actions">
        <Button variant="secondary" size="sm" style={{ minWidth: 120 }} onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
}
