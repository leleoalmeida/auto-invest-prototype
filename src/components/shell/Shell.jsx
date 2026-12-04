/*
 * The DEGIRO web trader frame: side navigation, search bar with the
 * "Place order" entry point, account overview bar and the Portfolio tabs.
 */
import { useEffect, useRef, useState } from 'react';
import { money } from '../../lib/format.js';
import { IconButton } from '../ui/ui.jsx';
import { useAccount } from '../../state/store.jsx';
import logo from '../../assets/icons/logo.svg';
import navMarket from '../../assets/icons/nav-market.svg';
import navFavourites from '../../assets/icons/nav-favourites.svg';
import navPortfolio from '../../assets/icons/nav-portfolio.svg';
import navInbox from '../../assets/icons/nav-inbox.svg';
import navProducts from '../../assets/icons/nav-products.svg';
import navProfile from '../../assets/icons/nav-profile.svg';
import navSettings from '../../assets/icons/nav-settings.svg';
import navTheme from '../../assets/icons/nav-theme.svg';
import navLogoff from '../../assets/icons/nav-logoff.svg';
import magnifyingGlass from '../../assets/icons/magnifying-glass.svg';
import info from '../../assets/icons/info.svg';
import dropdownChevron from '../../assets/icons/dropdown-chevron.svg';
import infoButton from '../../assets/icons/overview-info-button.svg';
import swapButton from '../../assets/icons/overview-swap-button.svg';
import positionButton from '../../assets/icons/overview-position-button.svg';
import unfoldButton from '../../assets/icons/overview-unfold-button.svg';
import eye from '../../assets/icons/eye.svg';
import './shell.css';

const topNav = [
  { id: 'market', label: 'Market', icon: navMarket },
  { id: 'favourites', label: 'Favourites', icon: navFavourites, badge: 13 },
  { id: 'portfolio', label: 'Portfolio', icon: navPortfolio },
  { id: 'inbox', label: 'Inbox', icon: navInbox },
  { id: 'products', label: 'Products', icon: navProducts },
];
const bottomNav = [
  { id: 'profile', label: 'Profile', icon: navProfile },
  { id: 'settings', label: 'Settings', icon: navSettings },
  { id: 'theme', label: 'Theme', icon: navTheme },
  { id: 'logoff', label: 'Log off', icon: navLogoff },
];

function NavItem({ item, active, onClick }) {
  return (
    <button type="button" className={`nav-item ${active ? 'is-active' : ''}`} onClick={onClick}>
      <img src={item.icon} alt="" width="20" height="20" />
      <span>{item.label}</span>
      {item.badge && <span className="nav-item__badge">{item.badge}</span>}
    </button>
  );
}

export function SideNav({ active, onNavigate, badges = {} }) {
  return (
    <nav className="side-nav" aria-label="Main">
      <div className="side-nav__logo">
        <img src={logo} alt="DEGIRO" width="32" height="20" />
      </div>
      <div className="side-nav__group side-nav__group--grow">
        {topNav.map((item) => (
          <NavItem key={item.id} item={badges[item.id] ? { ...item, badge: badges[item.id] } : item} active={active === item.id} onClick={() => onNavigate(item.id)} />
        ))}
      </div>
      <div className="side-nav__group">
        {bottomNav.map((item) => (
          <NavItem key={item.id} item={item} />
        ))}
      </div>
    </nav>
  );
}

export const placeOrderItems = [
  { id: 'order', title: 'Place order', text: 'Place an order fast and easily' },
  { id: 'autoInvest', title: 'Auto Invest', text: 'Set up recurring investments', isNew: true },
  { id: 'combination', title: 'Combination order', text: 'Combine multiple option contracts' },
  { id: 'currency', title: 'Currency transaction', text: 'Manually convert currecies' },
];

function PlaceOrderDropdown({ onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  return (
    <div className="top-dropdown" ref={ref}>
      <button type="button" className={`top-dropdown__trigger ${open ? 'is-open' : ''}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="body-medium">Place order</span>
        <img src={dropdownChevron} alt="" width="20" height="20" />
      </button>
      {open && (
        <div className="top-dropdown__menu">
          {placeOrderItems.map((item) => (
            <button
              type="button"
              key={item.id}
              className="top-dropdown__item"
              onClick={() => {
                setOpen(false);
                onSelect(item.id);
              }}
            >
              <span className="top-dropdown__title body-medium">
                {item.title}
                {item.isNew && <span className="new-tag">New</span>}
              </span>
              <span className="body-regular subdued">{item.text}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SearchBar({ onPlaceOrder }) {
  return (
    <header className="search-bar">
      <label className="search-input">
        <img src={magnifyingGlass} alt="" width="20" height="20" />
        <input placeholder="Search by name, ISIN or symbol" className="body-regular" />
      </label>
      <div className="search-bar__actions">
        <button type="button" className="help-btn label-large">
          <img src={info} alt="" width="20" height="20" />
          Help
        </button>
        <button type="button" className="top-dropdown__trigger top-dropdown__trigger--wide">
          <span className="body-medium">Deposit / withdraw</span>
          <img src={dropdownChevron} alt="" width="20" height="20" />
        </button>
        <PlaceOrderDropdown onSelect={onPlaceOrder} />
      </div>
    </header>
  );
}

function Stat({ label, value, underline, negative, width = 164, children }) {
  return (
    <div className="stat" style={{ width }}>
      <div className="stat__text">
        <p className={`body-regular subdued ${underline ? 'stat__label--link' : ''}`}>{label}</p>
        <p className="h4" style={negative ? { color: 'var(--negative)' } : undefined}>
          {value}
        </p>
      </div>
      {children}
    </div>
  );
}

export function AccountOverview() {
  const account = useAccount();
  return (
    <section className="overview" aria-label="Account overview">
      <div className="overview__inner">
        <div className="overview__list">
          <Stat label="Balance" value={money(account.balance)} />
          <Stat label="Portfolio" value={money(account.portfolio)} underline />
          <Stat label="EUR" value={money(account.cashEur)}>
            <IconButton src={infoButton} label="Cash details" />
          </Stat>
          <span className="overview__divider" />
          <Stat label="Available to trade" value={money(account.availableToTrade)} width={180}>
            <IconButton src={infoButton} label="Available to trade details" />
          </Stat>
          <span className="overview__divider" />
          <Stat label="Total P/L" value={money(account.totalPL).replace('€ ', '€ ')} negative>
            <IconButton src={swapButton} label="Switch P/L view" />
          </Stat>
          <span className="overview__divider" />
          <div className="overview__orders">
            <img src={eye} alt="" width="20" height="20" />
            <span className="body-regular subdued overview__orders-label">Outstanding orders</span>
            <span className="h4">{account.outstandingOrders}</span>
            <span className="body-regular subdued overview__orders-label">Latest transactions</span>
            <span className="h4">{account.latestTransactions}</span>
          </div>
        </div>
        <div className="overview__settings">
          <IconButton src={positionButton} label="Move overview" />
          <IconButton src={unfoldButton} label="Collapse overview" />
        </div>
      </div>
    </section>
  );
}

const portfolioTabs = [
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'autoInvest', label: 'Auto Invest', isNew: true },
  { id: 'lending', label: 'Securities Lending' },
];

/** Tab bar under the account overview. Defaults to the Portfolio tabs; the Inbox passes its own. */
export function PortfolioTabs({ active, onChange, tabs = portfolioTabs }) {
  return (
    <div className="tabbar" role="tablist">
      <div className="tabbar__inner">
        {tabs.map((t) => (
          <button
            type="button"
            role="tab"
            key={t.id}
            aria-selected={active === t.id}
            className={`tab ${active === t.id ? 'is-active' : ''}`}
            onClick={() => onChange(t.id)}
          >
            {t.label}
            {t.isNew && <span className="new-tag">New</span>}
            {t.badge > 0 && <span className="tab__badge">{t.badge}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
