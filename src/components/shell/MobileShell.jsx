/*
 * Mobile app chrome (Figma "Mobile - …" frames, 390px): the blue navigation
 * bar at the top, the dark tab bar at the bottom with the "+" action button,
 * and the "+" sheet that holds the Place order options.
 */
import { useState } from 'react';
import { money, signed } from '../../lib/format.js';
import { useAccount } from '../../state/store.jsx';
import { placeOrderItems } from './Shell.jsx';
import mBack from '../../assets/icons/m-back.svg';
import mSearch from '../../assets/icons/m-search.svg';
import mChevronWhite from '../../assets/icons/m-chevron-white.svg';
import mNavMarket from '../../assets/icons/m-nav-market.svg';
import mNavFavourites from '../../assets/icons/m-nav-favourites.svg';
import mNavPlus from '../../assets/icons/m-nav-plus.svg';
import mNavPortfolio from '../../assets/icons/m-nav-portfolio.svg';
import mNavInbox from '../../assets/icons/m-nav-inbox.svg';
import mNavInboxOn from '../../assets/icons/m-nav-inbox-on.svg';
import mNavPortfolioOff from '../../assets/icons/m-nav-portfolio-off.svg';
import './mobileShell.css';

/** Blue bar with account value. `onBack` shows the back chevron (always shown in the designs). */
export function MobileNavBar({ onBack }) {
  const account = useAccount();
  return (
    <header className="m-navbar">
      <button type="button" className="m-navbar__icon" onClick={onBack} aria-label="Back">
        <img src={mBack} alt="" width="32" height="32" />
      </button>
      <div className="m-navbar__center">
        <div className="m-navbar__value">
          <span>{money(account.balance)}</span>
          <span className={`m-navbar__chip ${account.totalPL < 0 ? 'neg' : 'pos'}`}>€ {signed(account.totalPL)}</span>
          <img src={mChevronWhite} alt="" width="20" height="20" />
        </div>
        <p className="m-navbar__orders">
          {account.outstandingOrders} Outstanding , {account.latestTransactions} Executed
        </p>
      </div>
      <span className="m-navbar__icon">
        <img src={mSearch} alt="Search" width="32" height="32" />
      </span>
    </header>
  );
}

const tabs = [
  { id: 'market', label: 'Market', icon: mNavMarket },
  { id: 'favourites', label: 'Favourites', icon: mNavFavourites },
  { id: 'plus' },
  { id: 'portfolio', label: 'Portfolio', icon: mNavPortfolioOff, activeIcon: mNavPortfolio },
  { id: 'inbox', label: 'Inbox', icon: mNavInbox, activeIcon: mNavInboxOn },
];

/** Bottom tab bar. The "+" opens the Place order sheet; Portfolio and Inbox navigate. */
export function MobileTabBar({ onPlaceOrder, active = 'portfolio', onNavigate, badges = {} }) {
  const [sheet, setSheet] = useState(false);
  return (
    <>
      <nav className="m-tabbar" aria-label="Main">
        {tabs.map((t) =>
          t.id === 'plus' ? (
            <button key={t.id} type="button" className="m-tabbar__plus" aria-label="New order" onClick={() => setSheet(true)}>
              <img src={mNavPlus} alt="" width="24" height="24" />
            </button>
          ) : (
            <button type="button" key={t.id} className={`m-tabbar__item ${t.id === active ? 'is-active' : ''}`} onClick={() => onNavigate?.(t.id)}>
              <img src={t.id === active && t.activeIcon ? t.activeIcon : t.icon} alt="" width="20" height="20" />
              {t.label}
              {badges[t.id] > 0 && <span className="m-tabbar__badge">{badges[t.id]}</span>}
            </button>
          ),
        )}
      </nav>
      {sheet && (
        <div className="m-sheet-scrim" onClick={() => setSheet(false)}>
          <div className="m-sheet" role="dialog" aria-label="New order" onClick={(e) => e.stopPropagation()}>
            <span className="m-sheet__grabber" />
            {placeOrderItems.map((item) => (
              <button
                type="button"
                key={item.id}
                className="top-dropdown__item"
                onClick={() => {
                  setSheet(false);
                  onPlaceOrder(item.id);
                }}
              >
                <span className="top-dropdown__title">
                  <span className="body-medium">{item.title}</span>
                  {item.isNew && <span className="new-tag">New</span>}
                </span>
                <span className="body-small subdued">{item.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
