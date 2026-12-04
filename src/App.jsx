/*
 * App frame + navigation state. Which tab is open, and which panel or modal
 * is showing, lives here; plan data lives in state/store.jsx.
 */
import { useState } from 'react';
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
  const [tab, setTab] = useState('autoInvest');
  // panel: null | { type: 'setup', productId? } | { type: 'edit', plan } | { type: 'pause', plan }
  const [panel, setPanel] = useState(null);
  // modal: null | { type: 'cancel' | 'resume', plan } | { type: 'success', title, text }
  const [modal, setModal] = useState(null);

  const openSetup = (productId) => setPanel({ type: 'setup', productId, key: Date.now() });
  const closePanel = () => setPanel(null);
  const showSuccess = (content) => {
    setPanel(null);
    setModal({ type: 'success', ...content });
  };

  const onPlanAction = (action, plan) => {
    if (action === 'edit') setPanel({ type: 'edit', plan, key: Date.now() });
    if (action === 'pause') setPanel({ type: 'pause', plan, key: Date.now() });
    if (action === 'cancel' || action === 'resume') setModal({ type: action, plan });
  };

  return (
    <div className="app">
      {!isMobile && <SideNav active="portfolio" onNavigate={() => {}} />}
      <main className="app-main">
        {isMobile ? (
          <MobileNavBar onBack={() => setTab('portfolio')} />
        ) : (
          <>
            <SearchBar onPlaceOrder={(id) => id === 'autoInvest' && openSetup()} />
            <AccountOverview />
          </>
        )}
        <PortfolioTabs active={tab} onChange={setTab} />

        {tab === 'autoInvest' &&
          (isMobile ? <AutoInvestMobile onSetup={openSetup} onAction={onPlanAction} /> : <AutoInvestPage onSetup={openSetup} onAction={onPlanAction} />)}
        {tab === 'portfolio' &&
          (isMobile ? <PortfolioMobile onViewPlans={() => setTab('autoInvest')} /> : <PortfolioPage onViewPlans={() => setTab('autoInvest')} />)}
        {tab === 'lending' && <Placeholder title="Securities Lending" note="Not part of this prototype." />}
      </main>
      {isMobile && <MobileTabBar onPlaceOrder={(id) => id === 'autoInvest' && openSetup()} />}

      {panel && <div className="side-panel-scrim" onClick={closePanel} />}
      {panel?.type === 'setup' && (
        <SetupPanel key={panel.key} productId={panel.productId} onClose={closePanel} onGoToAutoInvest={() => setTab('autoInvest')} />
      )}
      {panel?.type === 'edit' && (
        <SetupPanel key={panel.key} mode="edit" plan={panel.plan} onClose={closePanel} onGoToAutoInvest={() => setTab('autoInvest')} />
      )}
      {panel?.type === 'pause' && <PausePanel key={panel.key} plan={panel.plan} onClose={closePanel} onDone={showSuccess} />}

      {modal?.type === 'cancel' && <CancelPlanModal plan={modal.plan} onClose={() => setModal(null)} onDone={showSuccess} />}
      {modal?.type === 'resume' && <ResumePlanModal plan={modal.plan} onClose={() => setModal(null)} onDone={showSuccess} />}
      {modal?.type === 'success' && <SuccessModal title={modal.title} text={modal.text} onClose={() => setModal(null)} />}

      <DemoPanel
        onReset={() => {
          dispatch({ type: 'reset' });
          setPanel(null);
          setModal(null);
          setTab('autoInvest');
        }}
      />
    </div>
  );
}
