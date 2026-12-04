/*
 * Small building blocks that mirror Core Library components in Figma
 * (Button/Primary, Button/Secondary, Icon button, Selection Dropdown,
 * Dropdown Menu, Alert, Type badge, Modal).
 */
import { useEffect, useRef, useState } from 'react';
import chevronDown from '../../assets/icons/chevron-down.svg';
import './ui.css';

export function Button({ variant = 'primary', size, full, icon, children, className = '', ...rest }) {
  const cls = ['btn', `btn--${variant}`, size && `btn--${size}`, full && 'btn--full', className]
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={cls} {...rest}>
      <span>{children}</span>
      {icon && <img src={icon} alt="" width="20" height="20" />}
    </button>
  );
}

/*
 * Figma exports icon buttons as a 92px graphic (circle + shadow + glyph)
 * that overflows its 44px box; we keep that graphic as-is.
 */
export function IconButton({ src, label, className = '', ...rest }) {
  return (
    <button type="button" className={`icon-btn ${className}`} aria-label={label} title={label} {...rest}>
      <img src={src} alt="" width="92" height="92" />
    </button>
  );
}

export function TypeBadge({ size = 24 }) {
  return (
    <span className="type-badge" style={{ width: size, height: size }} title="Basic product">
      B
    </span>
  );
}

export function Alert({ icon, children, className = '' }) {
  return (
    <div className={`alert ${className}`}>
      {icon && <img src={icon} alt="" width="24" height="24" className="alert__icon" />}
      <div className="alert__body">{children}</div>
    </div>
  );
}

function useOutsideClose(open, setOpen) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, setOpen]);
  return ref;
}

/** A floating list of items: [{ label, icon?, onSelect, selected? }] */
export function DropdownMenu({ items, className = '' }) {
  return (
    <div className={`dropdown-menu ${className}`} role="listbox">
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="option"
          aria-selected={!!item.selected}
          className={`dropdown-item ${item.selected ? 'is-selected' : ''}`}
          onClick={item.onSelect}
        >
          <span className="body-medium">{item.label}</span>
          {item.icon && <img src={item.icon} alt="" width="20" height="20" />}
        </button>
      ))}
    </div>
  );
}

/** Row showing one setting ("Frequency · Monthly") that opens a menu of options. */
export function SelectionDropdown({ icon, label, value, options, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose(open, setOpen);
  return (
    <div className="selection-dropdown-wrap" ref={ref}>
      <button
        type="button"
        className={`selection-dropdown ${open ? 'is-open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}, ${options.find((o) => o.value === value)?.label ?? value}`}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
      >
        <img src={icon} alt="" width="32" height="32" aria-hidden="true" />
        <span className="selection-dropdown__label body-medium">{label}</span>
        <span className="selection-dropdown__value body-medium">
          {options.find((o) => o.value === value)?.label ?? value}
        </span>
        <img src={chevronDown} alt="" width="20" height="20" className="selection-dropdown__chevron" />
      </button>
      {open && (
        <DropdownMenu
          className="selection-dropdown__menu"
          items={options.map((o) => ({
            label: o.label,
            selected: o.value === value,
            onSelect: () => {
              onChange(o.value);
              setOpen(false);
            },
          }))}
        />
      )}
    </div>
  );
}

/** "⋯"-style trigger with a menu anchored to its right edge. */
export function MenuButton({ trigger, label, items }) {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose(open, setOpen);
  return (
    <div className="menu-button" ref={ref}>
      <button type="button" className="menu-button__trigger" aria-label={label} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <img src={trigger} alt="" width="20" height="20" />
      </button>
      {open && (
        <DropdownMenu
          className="menu-button__menu"
          items={items.map((i) => ({ ...i, onSelect: () => (setOpen(false), i.onSelect()) }))}
        />
      )}
    </div>
  );
}

export function Modal({ children, onClose, width = 600 }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal" role="dialog" aria-modal="true" style={{ width }}>
        {children}
      </div>
    </div>
  );
}
