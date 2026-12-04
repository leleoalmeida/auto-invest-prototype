/*
 * Markets page (Figma: "Desktop - Markets"), opened from Market in the side
 * nav or the mobile tab bar. Market / News / Agenda tabs; only Market is built.
 *
 * Desktop: main column (indices + chart, news) and a sidebar (Auto Invest
 * banner, Winners & Losers, Top 10 lists, note blocks), then Currency /
 * Futures / Commodities across the full width. Mobile (no design yet) stacks
 * everything in one column, banner first.
 * Everything here is static content from marketsData.js, except the banner
 * (MarketsBanner.jsx) and "Most Held ETFs", which opens the Top list page.
 */
import { useRef, useState } from 'react';
import { PortfolioTabs } from '../../components/shell/Shell.jsx';
import { IconButton } from '../../components/ui/ui.jsx';
import MarketsBanner from './MarketsBanner.jsx';
import {
  chartX,
  chartY,
  commodities,
  currencies,
  futures,
  indices,
  latestNews,
  losers,
  periods,
  top10Examples,
  top10Lists,
  topNewsItems,
  winners,
} from './marketsData.js';
import indicesIcon from '../../assets/markets/indices-icon.svg';
import scrollLeft from '../../assets/markets/scroll-left.svg';
import scrollRight from '../../assets/markets/scroll-right.svg';
import chartGraphic from '../../assets/markets/chart-graphic.svg';
import highDot from '../../assets/markets/chart-high-dot.svg';
import lowDot from '../../assets/markets/chart-low-dot.svg';
import hoverDot from '../../assets/markets/chart-hover-dot.svg';
import legendLine from '../../assets/markets/chart-legend-line.svg';
import tooltipArrow from '../../assets/markets/chart-tooltip-arrow.svg';
import configuration from '../../assets/markets/configuration.svg';
import candlesticks from '../../assets/markets/candlesticks.svg';
import rangeDot from '../../assets/markets/range-dot.svg';
import question from '../../assets/markets/question.svg';
import documentIcon from '../../assets/markets/document-icon.svg';
import speakerIcon from '../../assets/markets/speaker-icon.svg';
import dropdownChevron from '../../assets/markets/dropdown-chevron.svg';
import filterButton from '../../assets/markets/filter-button.svg';
import linkChevronRight from '../../assets/markets/link-chevron-right.svg';
import newsHero from '../../assets/markets/news-hero.jpg';
import newsThumb from '../../assets/markets/news-thumb.jpg';
import heartIcon from '../../assets/markets/heart-icon.svg';
import topListIcon from '../../assets/markets/top-list-icon.svg';
import listChevron from '../../assets/markets/list-chevron.svg';
import writingIcon from '../../assets/markets/writing-icon.svg';
import thumbsupIcon from '../../assets/markets/thumbsup-icon.svg';
import infoButton from '../../assets/markets/info-button.svg';
import noteDivider from '../../assets/markets/note-divider.svg';
import buttonArrow from '../../assets/markets/button-arrow.svg';
import coinIcon from '../../assets/markets/coin-icon.svg';
import clockIcon from '../../assets/markets/clock-icon.svg';
import commodityIcon from '../../assets/markets/commodity-icon.svg';
import flagUs from '../../assets/markets/flag-us.png';
import flagUk from '../../assets/markets/flag-uk.svg';
import './markets.css';

const marketTabs = [
  { id: 'market', label: 'Market' },
  { id: 'news', label: 'News' },
  { id: 'agenda', label: 'Agenda' },
];

const pct = (n) => `${n > 0 ? '+' : ''}${n.toFixed(2).replace('.', ',')}%`;
const tone = (n) => (n < 0 ? 'neg' : 'pos');

/* NL, BE, DE are stripes as in the Figma flags; the EU flag is a ring of stars. */
function Flag({ code }) {
  if (code === 'us') return <img className="mk-flag" src={flagUs} alt="" width="16" height="12" />;
  if (code === 'uk') return <img className="mk-flag" src={flagUk} alt="" width="16" height="12" />;
  if (code === 'eu') {
    return (
      <svg className="mk-flag" width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
        <rect width="16" height="12" fill="#039" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <circle key={i} cx={8 + Math.cos(a) * 3.6} cy={6 + Math.sin(a) * 3.6} r="0.6" fill="#fc0" />;
        })}
      </svg>
    );
  }
  return <span className={`mk-flag mk-flag--${code}`} aria-hidden="true" />;
}

function TradeButtons() {
  return (
    <span className="mk-trade">
      <button type="button" className="tiny-trade tiny-trade--buy" aria-label="Buy">B</button>
      <button type="button" className="tiny-trade tiny-trade--sell" aria-label="Sell">S</button>
    </span>
  );
}

function SectionTitle({ icon, children, size = 32, action }) {
  return (
    <div className="mk-section-title">
      <img src={icon} alt="" width={size} height={size} />
      <h2 className="mk-h3">{children}</h2>
      {action}
    </div>
  );
}

/* Indices --------------------------------------------------------------- */

function Indices() {
  const [selected, setSelected] = useState(indices[0].id);
  const [period, setPeriod] = useState('3Y');
  const stripRef = useRef(null);
  const current = indices.find((i) => i.id === selected);
  const scroll = (dir) => stripRef.current?.scrollBy({ left: dir * 220, behavior: 'smooth' });

  return (
    <section className="mk-indices">
      <SectionTitle icon={indicesIcon}>Indices</SectionTitle>

      <div className="mk-selector">
        <IconButton src={scrollLeft} label="Scroll left" className="mk-selector__btn" onClick={() => scroll(-1)} />
        <div className="mk-selector__strip" ref={stripRef} role="tablist" aria-label="Index">
          {indices.map((i) => (
            <button
              type="button"
              role="tab"
              key={i.id}
              aria-selected={i.id === selected}
              className={`mk-index ${i.id === selected ? 'is-active' : ''}`}
              onClick={() => setSelected(i.id)}
            >
              <span className="mk-index__name">
                <Flag code={i.flag} />
                {i.name}
              </span>
              <span className="mk-index__value">
                {i.value} <span className={tone(i.change)}>{pct(i.change)}</span>
              </span>
            </button>
          ))}
        </div>
        <IconButton src={scrollRight} label="Scroll right" className="mk-selector__btn" onClick={() => scroll(1)} />
      </div>

      <div className="mk-chart">
        <div className="mk-chart__plot">
          <img className="mk-chart__graphic" src={chartGraphic} alt={`${current.name} price chart`} width="996" height="329" />
          <span className="mk-chart__line mk-chart__line--high" />
          <span className="mk-chart__line mk-chart__line--low" />
          <span className="mk-chart__pill mk-chart__pill--high">15,67</span>
          <span className="mk-chart__pill mk-chart__pill--low">15,67</span>
          <img className="mk-chart__dot mk-chart__dot--high" src={highDot} alt="" width="96" height="96" />
          <img className="mk-chart__dot mk-chart__dot--low" src={lowDot} alt="" width="96" height="96" />
          <span className="mk-chart__hover" />
          <img className="mk-chart__hover-dot" src={hoverDot} alt="" width="112" height="112" />
          <div className="mk-chart__tooltip">
            <p className="mk-tiny subdued-strong">Dinsdag 7 mei 2024</p>
            <p className="mk-tiny">
              <img src={legendLine} alt="" width="10" height="2" /> <span className="subdued">{current.name}:</span> <strong>897,21</strong>
            </p>
            <img className="mk-chart__tooltip-arrow" src={tooltipArrow} alt="" width="24" height="16" />
          </div>
        </div>
        <ul className="mk-chart__y mk-tiny subdued">
          {chartY.map((y) => (
            <li key={y}>{y}</li>
          ))}
        </ul>
        <ul className="mk-chart__x mk-tiny subdued">
          {chartX.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="mk-chart__source mk-micro subdued">Infront Finance</p>
      </div>

      <div className="mk-chart-controls">
        <div className="mk-periods" role="tablist" aria-label="Period">
          {periods.map((p) => (
            <button type="button" role="tab" key={p} aria-selected={p === period} className={`mk-period ${p === period ? 'is-active' : ''}`} onClick={() => setPeriod(p)}>
              {p}
            </button>
          ))}
        </div>
        <div className="mk-chart-links">
          <button type="button" className="mk-chart-link">
            <img src={configuration} alt="" width="20" height="20" /> Chart settings
          </button>
          <button type="button" className="mk-chart-link">
            <img src={candlesticks} alt="" width="20" height="20" /> Interactive graph
          </button>
        </div>
      </div>

      <div className="mk-range">
        <div className="mk-range__end mk-tiny">
          <span><strong>10,72</strong> Low</span>
          <span className="subdued">05/04/2024</span>
        </div>
        <div className="mk-range__track">
          <img className="mk-range__dot" src={rangeDot} alt="" width="96" height="96" />
        </div>
        <div className="mk-range__end mk-range__end--right mk-tiny">
          <span><strong>15,73</strong> High</span>
          <span className="subdued">05/04/2024</span>
        </div>
        <p className="mk-range__caption mk-tiny">
          52W Range / <span className="pos">+36,85%</span> Price change
          <img src={question} alt="" width="20" height="20" />
        </p>
      </div>
    </section>
  );
}

/* News ------------------------------------------------------------------ */

function GoToNews() {
  return (
    <button type="button" className="mk-go-news">
      Go to News <img src={linkChevronRight} alt="" width="20" height="20" />
    </button>
  );
}

function LatestNews() {
  return (
    <section className="mk-news">
      <SectionTitle
        icon={documentIcon}
        action={
          <span className="mk-news__tools">
            <button type="button" className="mk-dropdown">
              <Flag code="nl" /> NL <img src={dropdownChevron} alt="" width="20" height="20" />
            </button>
            <IconButton src={filterButton} label="Filter news" />
          </span>
        }
      >
        Latest News
      </SectionTitle>
      <ul className="mk-news__list">
        {latestNews.map((title) => (
          <li key={title}>
            <p className="mk-body">{title}</p>
            <p className="mk-tiny subdued">05/04/2024</p>
          </li>
        ))}
      </ul>
      <GoToNews />
    </section>
  );
}

function TopNews() {
  return (
    <section className="mk-news">
      <SectionTitle icon={speakerIcon} action={<IconButton src={filterButton} label="Filter news" />}>
        Top News
      </SectionTitle>
      <article className="mk-hero">
        <img className="mk-hero__img" src={newsHero} alt="" />
        <p className="mk-tiny subdued">Global markets</p>
        <p className="mk-news-title">US STOCKS-Futures tread higher after big gains on Friday</p>
        <p className="mk-tiny subdued">16:22 &nbsp; 55m ago</p>
      </article>
      <ul className="mk-news__items">
        {topNewsItems.map((n) => (
          <li key={n.id} className="mk-news-item">
            <img src={newsThumb} alt="" />
            <div>
              <p className="mk-tiny subdued mk-tags">
                {n.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </p>
              <p className="mk-body-medium">{n.title}</p>
              {n.quote && (
                <p className="mk-quote mk-body-small">
                  <span>{n.quote.symbol}</span> <span>{n.quote.price}</span> <span className={tone(n.quote.change)}>{pct(n.quote.change)}</span>
                </p>
              )}
              <p className="mk-tiny subdued">16:22 &nbsp; 55m ago</p>
            </div>
          </li>
        ))}
      </ul>
      <GoToNews />
    </section>
  );
}

/* Sidebar --------------------------------------------------------------- */

function QuoteRow({ name, flags = [], price = '56,789', change, trade = true }) {
  return (
    <li className="mk-quote-row">
      <span className="mk-quote-row__name">
        {flags.map((f) => (
          <Flag key={f} code={f} />
        ))}
        <span>{name}</span>
      </span>
      <span className="mk-quote-row__price">{price}</span>
      <span className={`mk-quote-row__change ${tone(change)}`}>{pct(change)}</span>
      {trade && <TradeButtons />}
    </li>
  );
}

function WinnersLosers() {
  return (
    <section className="mk-card">
      <SectionTitle
        icon={heartIcon}
        action={
          <button type="button" className="mk-dropdown mk-dropdown--wide">
            AEX <img src={dropdownChevron} alt="" width="20" height="20" />
          </button>
        }
      >
        Winners &amp; Losers
      </SectionTitle>
      <ul className="mk-quotes">
        {winners.map((n) => (
          <QuoteRow key={n} name={n} change={2.9} />
        ))}
      </ul>
      <hr className="mk-divider" />
      <ul className="mk-quotes">
        {losers.map((n) => (
          <QuoteRow key={n} name={n} change={-1.82} />
        ))}
      </ul>
      <button type="button" className="mk-view-all">
        View all AEX products <img src={linkChevronRight} alt="" width="20" height="20" />
      </button>
    </section>
  );
}

function Top10({ onTopList }) {
  return (
    <section className="mk-card">
      <SectionTitle icon={topListIcon}>Top 10 lists</SectionTitle>
      <p className="mk-body-small subdued">
        Looking for inspiration? These lists include the top 10 products ranked by different criteria in the following categories:
      </p>
      <ul className="mk-top10">
        {top10Lists.map((l) => (
          <li key={l.id}>
            <button
              type="button"
              className="mk-top10__item"
              onClick={() => l.topList && onTopList(l.topList)}
              title={l.topList ? undefined : 'Not part of this prototype'}
            >
              <span>
                <span className="mk-body-small">{l.title}</span>
                <span className="mk-tiny subdued">{top10Examples}</span>
              </span>
              <img src={listChevron} alt="" width="24" height="24" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NoteBlock({ icon, iconSize, title, children, action }) {
  return (
    <section className="mk-note">
      <div className="mk-note__head">
        <img src={icon} alt="" width={iconSize[0]} height={iconSize[1]} className="mk-note__icon" />
        <p className="mk-body">{title}</p>
        <IconButton src={infoButton} label="More information" />
      </div>
      <p className="mk-body-small">{children}</p>
      <img className="mk-note__divider" src={noteDivider} alt="" width="458" height="1" />
      <button type="button" className="mk-note__btn">
        {action} <img src={buttonArrow} alt="" width="20" height="20" />
      </button>
    </section>
  );
}

/* Bottom row ------------------------------------------------------------ */

function QuoteColumn({ icon, title, rows, flags, trade }) {
  return (
    <section className="mk-column">
      <SectionTitle icon={icon}>{title}</SectionTitle>
      <ul className="mk-quotes">
        {rows.map((r) => (
          <QuoteRow key={r.name} name={r.name} flags={flags} price={r.price ?? '1,0768'} change={r.change} trade={trade} />
        ))}
      </ul>
    </section>
  );
}

function MarketTab({ onSetup, onTopList }) {
  return (
    <div className="mk-page">
      <div className="mk-page__inner">
        <div className="mk-grid">
          {/* The banner sits atop the sidebar; when the sidebar drops below the page (narrow screens), it moves to the top instead */}
          <div className="mk-banner-slot mk-banner-slot--top">
            <MarketsBanner onSetup={onSetup} />
          </div>
          <div className="mk-main">
            <Indices />
            <hr className="mk-divider" />
            <div className="mk-news-row">
              <LatestNews />
              <TopNews />
            </div>
          </div>
          <aside className="mk-side">
            <div className="mk-banner-slot mk-banner-slot--side">
              <MarketsBanner onSetup={onSetup} />
            </div>
            <WinnersLosers />
            <Top10 onTopList={onTopList} />
            <NoteBlock icon={writingIcon} iconSize={[48, 44]} title="Refer and earn" action="Share link">
              Enjoying our services? Invite a friend and earn €50 cash. See the full <a href="#tcs" onClick={(e) => e.preventDefault()}>T&amp;Cs</a>.
            </NoteBlock>
            <NoteBlock icon={thumbsupIcon} iconSize={[64, 64]} title="Rate your experience" action="Give feedback">
              Share your thoughts and help us improve our services.
            </NoteBlock>
          </aside>
        </div>

        <div className="mk-bottom">
          <QuoteColumn icon={coinIcon} title="Currency" rows={currencies} flags={['be', 'nl']} trade={false} />
          <QuoteColumn icon={clockIcon} title="Futures" rows={futures} flags={['nl']} />
          <QuoteColumn icon={commodityIcon} title="Commodities" rows={commodities} />
        </div>

        <p className="mk-disclaimer mk-micro subdued">
          © 2024 - flatexDEGIRO Bank Dutch Branch - Data sourced by LSEG Data &amp; Analytics | Price data from: Infront Financial Technology; Euronext Chi-X Bats
        </p>
      </div>
    </div>
  );
}

export default function MarketsPage({ onSetup, onTopList }) {
  const [tab, setTab] = useState('market');
  return (
    <>
      <PortfolioTabs active={tab} onChange={setTab} tabs={marketTabs} />
      {tab === 'market' ? (
        <MarketTab onSetup={onSetup} onTopList={onTopList} />
      ) : (
        <div className="placeholder">
          <p className="h2">{tab === 'news' ? 'News' : 'Agenda'}</p>
          <p className="body-regular subdued">Not part of this prototype.</p>
        </div>
      )}
    </>
  );
}
