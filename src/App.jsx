/*
 * App frame + navigation state. Which tab is open, and which panel or modal
 * is showing, lives here; plan data lives in state/store.jsx.
 */
import { useRef, useState } from 'react';
import { AccountOverview, PortfolioTabs, SearchBar, SideNav } from './components/shell/Shell.jsx';
import SetupPanel from './features/setup/SetupPanel.jsx';
import AutoInvestPage from './features/autoInvest/AutoInvestPage.jsx';
import PortfolioPage from './features/portfolio/PortfolioPage.jsx';
import PortfolioMobile from './features/portfolio/PortfolioMobile.jsx';
import AutoInvestMobile from './features/autoInvest/AutoInvestMobile.jsx';
import { CancelPlanModal, PausePanel, ResumePlanModal, SuccessModal } from './features/autoInvest/PlanActions.jsx';
import { useStore } from './state/store.jsx';
import DemoPanel from './components/demo/DemoPanel.jsx';
import { MobileNavBar, MobileTabBar } from './components/shell/MobileShell.jsx';
import { useIsMobile } from './lib/useIsMobile.js';
import SellPanel from './features/sell/SellPanel.jsx';
import InboxPage, { useUnreadCount } from './features/inbox/InboxPage.jsx';
import PushNotifications from './features/inbox/PushNotifications.jsx';
import { TopListPage } from './features/topLists/TopLists.jsx';
import { PanelSlot } from './components/shell/SidePanel.jsx';
import MarketsPage from './features/markets/MarketsPage.jsx';

function Placeholder({ title, note }) {
  return (
    <div className="placeholder">
      <p className="h2">{title}</p>
      <p className="body-regular subdued">{note}</p>
    </div>
  );
}

export default function App() {
  const { dispatch } = useStore();
  const isMobile = useIsMobile();
  const unread = useUnreadCount();
  // section: 'portfolio' | 'inbox' | 'markets' | 'topList' (Market › Most held … in Auto Invest)
  const [section, setSection] = useState('portfolio');
  // Where a top list was opened from, so its back link returns there
  const [topListFrom, setTopListFrom] = useState('portfolio');
  const [tab, setTab] = useState('autoInvest'); // Portfolio tabs
  const [inboxTab, setInboxTab] = useState('messages');
  const [topListKind, setTopListKind] = useState('shares'); // 'shares' | 'etfs'
  // panel: null | { type: 'setup', productId? } | { type: 'edit', plan } | { type: 'pause', plan } | { type: 'sell', productId }
  const [panel, setPanel] = useState(null);
  // modal: null | { type: 'cancel' | 'resume', plan } | { type: 'success', title, text }
  const [modal, setModal] = useState(null);
  // The column next to the page that side panels render into (see SidePanel.jsx)
  const [panelSlot, setPanelSlot] = useState(null);
  const contentRef = useRef(null);
  const scrollTop = () => {
    window.scrollTo(0, 0);
    contentRef.current?.scrollTo(0, 0);
  };

  const openSetup = (productId) => setPanel({ type: 'setup', productId, key: Date.now() });
  const closePanel = () => setPanel(null);
  const showSuccess = (content) => {
    setPanel(null);
    setModal({ type: 'success', ...content });
  };

  const goTo = (nextSection, nextTab) => {
    setSection(nextSection);
    if (nextSection === 'portfolio' && nextTab) setTab(nextTab);
    if (nextSection === 'inbox' && nextTab) setInboxTab(nextTab);
    setPanel(null);
    scrollTop();
  };
  const openTopList = (kind) => {
    setTopListKind(kind);
    setTopListFrom(section === 'markets' ? 'markets' : 'portfolio');
    goTo('topList');
  };
  const navActive = section === 'topList' || section === 'markets' ? 'market' : section;
  const navigate = (id) => {
    if (id === 'portfolio' || id === 'inbox') goTo(id);
    if (id === 'market') goTo('markets');
  };
  const openSell = (productId) => setPanel({ type: 'sell', productId, key: Date.now() });

  const onPlanAction = (action, plan) => {
    if (action === 'edit') setPanel({ type: 'edit', plan, key: Date.now() });
    if (action === 'pause') setPanel({ type: 'pause', plan, key: Date.now() });
    if (action === 'cancel' || action === 'resume') setModal({ type: action, plan });
  };

  return (
    <PanelSlot.Provider value={panelSlot}>
    <div className="app">
      {!isMobile && (
        <SideNav active={navActive} badges={{ inbox: unread }} onNavigate={navigate} />
      )}
      <main className="app-main">
        {!isMobile && <SearchBar onPlaceOrder={(id) => id === 'autoInvest' && openSetup()} />}
        {/* Below the search bar: the page, and the side panel column that pushes it left */}
        <div className="app-body">
          <div className="app-content" ref={contentRef}>
        {isMobile ? <MobileNavBar onBack={() => goTo('portfolio', 'portfolio')} /> : <AccountOverview />}

        {section === 'portfolio' && (
          <>
            <PortfolioTabs active={tab} onChange={setTab} />
            {tab === 'autoInvest' &&
              (isMobile ? <AutoInvestMobile onSetup={openSetup} onAction={onPlanAction} onTopList={openTopList} /> : <AutoInvestPage onSetup={openSetup} onAction={onPlanAction} onTopList={openTopList} />)}
            {tab === 'portfolio' &&
              (isMobile ? (
                <PortfolioMobile onViewPlans={() => setTab('autoInvest')} onSell={openSell} />
              ) : (
                <PortfolioPage onViewPlans={() => setTab('autoInvest')} onSell={openSell} />
              ))}
            {tab === 'lending' && <Placeholder title="Securities Lending" note="Not part of this prototype." />}
          </>
        )}
        {section === 'markets' && <MarketsPage onSetup={openSetup} onTopList={openTopList} />}
        {section === 'topList' && (
          <TopListPage
            kind={topListKind}
            onBack={() => (topListFrom === 'markets' ? goTo('markets') : goTo('portfolio', 'autoInvest'))}
            onAutoInvest={openSetup}
            onSwitch={(kind) => {
              setTopListKind(kind);
              scrollTop();
            }}
          />
        )}
        {section === 'inbox' && (
          <InboxPage
            tab={inboxTab}
            onTab={setInboxTab}
            onEditPlan={(plan) => onPlanAction('edit', plan)}
            onSell={openSell}
            onGoToAutoInvest={() => goTo('portfolio', 'autoInvest')}
          />
        )}
          </div>
          <div className="app-panel-slot" ref={setPanelSlot} />
        </div>
      </main>
      {isMobile && (
        <MobileTabBar
          active={navActive}
          badges={{ inbox: unread }}
          onNavigate={navigate}
          onPlaceOrder={(id) => id === 'autoInvest' && openSetup()}
        />
      )}

      {panel?.type === 'setup' && (
        <SetupPanel key={panel.key} productId={panel.productId} onClose={closePanel} onGoToAutoInvest={() => goTo('portfolio', 'autoInvest')} />
      )}
      {panel?.type === 'edit' && (
        <SetupPanel key={panel.key} mode="edit" plan={panel.plan} onClose={closePanel} onGoToAutoInvest={() => goTo('portfolio', 'autoInvest')} />
      )}
      {panel?.type === 'pause' && <PausePanel key={panel.key} plan={panel.plan} onClose={closePanel} onDone={showSuccess} />}
      {panel?.type === 'sell' && <SellPanel key={panel.key} productId={panel.productId} onClose={closePanel} onDone={showSuccess} />}

      {modal?.type === 'cancel' && <CancelPlanModal plan={modal.plan} onClose={() => setModal(null)} onDone={showSuccess} />}
      {modal?.type === 'resume' && <ResumePlanModal plan={modal.plan} onClose={() => setModal(null)} onDone={showSuccess} />}
      {modal?.type === 'success' && <SuccessModal title={modal.title} text={modal.text} onClose={() => setModal(null)} />}

      <DemoPanel
        onReset={() => {
          dispatch({ type: 'reset' });
          setPanel(null);
          setModal(null);
          setTab('autoInvest');
          setSection('portfolio');
        }}
      />
      <PushNotifications onOpen={(target) => goTo('inbox', target)} />
    </div>
    </PanelSlot.Provider>
  );
}
