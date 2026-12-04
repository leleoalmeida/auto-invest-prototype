/*
 * "Most held shares / ETFs in Auto Invest" top lists (Figma: "Top lists",
 * "Desktop - Top Lists", "Desktop - Top Lists ETF", "Mobile - Top list").
 *
 * - TopListCard: the card on the Auto Invest tab's empty state (first 5 + View all)
 * - TopListMobile: the same as a list on mobile (tap a row to reveal Auto Invest)
 * - TopListPage: the full page (Market › Most held …), desktop and mobile
 * The lists themselves (`topShares`, `etfs`) live in data/mockData.js.
 */
import { useState } from 'react';
import { etfs, topShares } from '../../data/mockData.js';
import { money, signed } from '../../lib/format.js';
import { useIsMobile } from '../../lib/useIsMobile.js';
import { Button, TypeBadge } from '../../components/ui/ui.jsx';
import { TopListDisclaimer } from '../setup/SetupPanel.jsx';
import visualDiversity from '../../assets/icons/visual-diversity.svg';
import autoInvestTiny from '../../assets/icons/auto-invest-tiny.svg';
import graphVisual from '../../assets/icons/graph-visual.svg';
import chevronLeft from '../../assets/icons/chevron-left.svg';
import chevronRight from '../../assets/icons/chevron-right.svg';
import '../autoInvest/autoInvest.css';
import './topLists.css';

export const topLists = {
  shares: {
    title: 'Most held shares in Auto Invest',
    text: 'See the 10 most-held shares among DEGIRO clients using Auto Invest.',
    products: topShares,
  },
  etfs: {
    title: 'Most held ETFs in Auto Invest',
    text: 'See the 10 most-held ETFs among DEGIRO clients using Auto Invest.',
    products: etfs,
  },
};

const tone = (n) => (n < 0 ? 'neg' : 'pos');

function TopListTable({ products, onAutoInvest }) {
  return (
    <table className="ai-table top-list">
      <thead>
        <tr>
          <th className="col-rank">#</th>
          <th className="col-name">Product</th>
          <th>ISIN</th>
          <th>Latest</th>
          <th>Graph</th>
          <th className="align-right">+/-</th>
          <th className="align-right">+/- %</th>
          <th aria-label="Actions" />
        </tr>
      </thead>
      <tbody>
        {products.map((p, i) => (
          <tr key={p.id}>
            <td className="col-rank">{i + 1}</td>
            <td className="col-name">
              <span className="product-cell">
                <span className="product-cell__name">{p.name}</span>
                <TypeBadge size={20} />
              </span>
            </td>
            <td>{p.isin}</td>
            <td>{money(p.price)}</td>
            <td>
              <img src={graphVisual} alt="" width="56" height="23" className="sparkline" />
            </td>
            <td className={`align-right ${tone(p.change)}`}>{signed(p.change)}</td>
            <td className={`align-right ${tone(p.change)}`}>{signed(p.changePct)}</td>
            <td className="col-actions">
              <Button variant="tiny" icon={autoInvestTiny} onClick={() => onAutoInvest(p.id)}>
                Auto Invest
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Card on the Auto Invest empty state: the top 5, with "View all" to the full page. */
export function TopListCard({ kind, onAutoInvest, onViewAll }) {
  const list = topLists[kind];
  return (
    <section className="top-list-card">
      <div className="top-list-card__head">
        <img src={visualDiversity} alt="" width="32" height="32" />
        <p className="text-14">{list.title}</p>
        <button type="button" className="top-list-card__all label-large" onClick={onViewAll}>
          View all
          <img src={chevronRight} alt="" width="20" height="20" />
        </button>
      </div>
      <p className="body-regular">{list.text}</p>
      <TopListTable products={list.products.slice(0, 5)} onAutoInvest={onAutoInvest} />
    </section>
  );
}

function MobileRow({ product, rank, open, onToggle, onAutoInvest }) {
  return (
    <div className={`m-top ${open ? 'is-open' : ''}`}>
      <button type="button" className="m-top__main" onClick={onToggle}>
        <span className="m-top__rank subdued">{rank}</span>
        <span className="m-top__name">{product.name}</span>
        <span className="m-top__price">
          <span className="body-medium">{money(product.price)}</span>
          <span className={tone(product.change)}>
            {signed(product.change)} {signed(product.changePct)}%
          </span>
        </span>
      </button>
      <span className="m-top__action" aria-hidden={!open}>
        <Button variant="tiny" icon={autoInvestTiny} tabIndex={open ? 0 : -1} onClick={() => onAutoInvest(product.id)}>
          Auto Invest
        </Button>
      </span>
    </div>
  );
}

/** Mobile list. `limit` shows the first n rows and a "View all" link. */
export function TopListMobile({ kind, limit, onAutoInvest, onViewAll, withHead = true }) {
  const list = topLists[kind];
  const [openId, setOpenId] = useState(null);
  const products = limit ? list.products.slice(0, limit) : list.products;
  return (
    <section className="m-block">
      {withHead && (
        <>
          <div className="m-toplist__head">
            <img src={visualDiversity} alt="" width="32" height="32" />
            <p className="h4">{list.title}</p>
          </div>
          <p className="body-small subdued">{list.text}</p>
        </>
      )}
      <div>
        {products.map((p, i) => (
          <MobileRow
            key={p.id}
            product={p}
            rank={i + 1}
            open={openId === p.id}
            onToggle={() => setOpenId(openId === p.id ? null : p.id)}
            onAutoInvest={onAutoInvest}
          />
        ))}
      </div>
      {limit && (
        <button type="button" className="top-list-card__all label-large m-top__all" onClick={onViewAll}>
          View all
          <img src={chevronRight} alt="" width="20" height="20" />
        </button>
      )}
    </section>
  );
}

/** Full page: Market › Most held shares / ETFs in Auto Invest. */
export function TopListPage({ kind, onBack, onAutoInvest, onSwitch }) {
  const isMobile = useIsMobile();
  const list = topLists[kind];
  const other = kind === 'shares' ? 'etfs' : 'shares';
  return (
    <div className="ai-page top-page">
      <div className="ai-page__inner">
        <nav className="top-page__crumbs body-small" aria-label="Breadcrumb">
          <button type="button" className="top-page__back" onClick={onBack}>
            <img src={chevronLeft} alt="" width="20" height="20" />
            Back
          </button>
          <span className="subdued">Market</span>
          <img src={chevronRight} alt="" width="16" height="16" />
          <span className="subdued">{list.title}</span>
        </nav>
        <header className="top-page__head">
          <img src={autoInvestTiny} alt="" width="32" height="32" />
          <div>
            <h1 className="ai-title">{list.title}</h1>
            <p className="body-regular">{list.text}</p>
          </div>
        </header>
        {isMobile ? (
          <TopListMobile kind={kind} onAutoInvest={onAutoInvest} withHead={false} />
        ) : (
          <TopListTable products={list.products} onAutoInvest={onAutoInvest} />
        )}
        <button type="button" className="pf-link top-page__switch" onClick={() => onSwitch(other)}>
          {other === 'etfs' ? 'See the most held ETFs' : 'See the most held shares'}
        </button>
        <TopListDisclaimer />
      </div>
    </div>
  );
}
