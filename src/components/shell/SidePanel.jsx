/*
 * Side panel (Figma Core Library "Place order panel"). On desktop it opens
 * beside the page, below the search bar, and pushes the page content to the
 * left: there is no overlay. Every panel renders into the panel column that
 * App.jsx puts next to the page (PanelSlot). On mobile it is a full-screen page.
 */
import { createContext, useContext } from 'react';
import { createPortal } from 'react-dom';

export const PanelSlot = createContext(null);

export default function SidePanel({ label, children }) {
  const slot = useContext(PanelSlot);
  if (!slot) return null;
  return createPortal(
    <aside className="side-panel" aria-label={label}>
      {children}
    </aside>,
    slot,
  );
}
