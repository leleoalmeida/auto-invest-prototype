# Auto Invest prototype

A clickable, stateful prototype of DEGIRO **Auto Invest** (recurring investment plans), built from the
"Refined Designs" page of the Figma file *Investment Plans – PXC-21*. Scope is **shares and ETFs** (the
"Only ETFs – MVP launch" restriction is deliberately ignored), desktop and mobile web.

**Live:** https://leleoalmeida.github.io/auto-invest-prototype/ (redeploys automatically on every push to `main`).

It is a prototype, not production code: there is no backend; all data is fake and lives in the browser.

## Run it

You need [Node.js](https://nodejs.org) 20 or later.

```bash
npm install
npm run dev
```

Open the URL it prints (usually http://localhost:5173).

To make a static build you can host anywhere (GitHub Pages, Netlify, an internal server):

```bash
npm run build
```

and upload the `dist/` folder.

## What you can do in it

- **Set up a plan**: from *Place order → Auto Invest*, from *Set up a new plan* on the Auto Invest tab, or from the
  *Auto Invest* button on a row of a "Most held … in Auto Invest" list. Steps: intro → choose a share or ETF (the two
  "Most held" lists, or search by name, symbol or ISIN, results grouped into Shares and ETFs) → amount and frequency → summary (execution day, first and last execution) → animation → confirmation.
- **Manage plans** on *Portfolio → Auto Invest*: summary cards, active and inactive plans, and per-row actions from the
  `⋯` menu: edit, pause or edit pause dates, resume, cancel.
- **Empty state**: with no active plans the tab shows the "Most held shares" and "Most held ETFs in Auto Invest" cards
  (top 5 each). *View all* opens the full top-10 page (*Market › Most held …*), which links to the other list.
  On mobile, tap a row to reveal its Auto Invest button.
- **Portfolio tab**: regular Shares and Trackers (ETFs) tables (static mock rows) plus the *Shares via Auto Invest*
  and *Trackers (ETFs) via Auto Invest* tables, computed from the plans: every past execution (skipping paused dates) buys the plan amount. Filter
  with the *All* dropdown; *View all plans* jumps to the Auto Invest tab. New plans only show up here after their
  first execution date has passed.
- **Sell an Auto Invest position**: the red **S** on a row of the *via Auto Invest* table (on mobile, tap the row
  first). Choose *Sell a fractional quantity* (stays an outstanding order until the next trading day) or *Sell a round
  number* (executes at once; needs at least 1 whole unit), enter a quantity or use **MAX**, then *Check order* →
  *Confirm*. The position shrinks once the sell executes.
- **Inbox** (side nav, or the bottom tab bar on mobile), with an unread badge:
  - *Messages*: upcoming Auto Invest reminder (3 days before the next execution day), order didn't go through,
    plan cancelled after 3 failed orders in a row, plan ending soon (30 days before the last execution).
  - *Orders*: *Outstanding* (each live plan's next order, sells not executed yet) and *History* (executed and failed
    orders). The bin deletes an outstanding order (the plan skips that date); it is disabled once the cut-off has
    passed (the day before). `⋯` has *Edit plan* and *Sell*; the list icon opens *Order information*.
  - *Transactions*: executed buys and sells, with a period filter and *Transaction details*.
- **Markets page** (*Market* in the side nav, or the bottom tab bar on mobile): indices with a chart, latest and top
  news, Winners & Losers, Top 10 lists, Currency, Futures and Commodities. The content is static, copied from the
  design; you can pick an index and a chart period. *Most Held ETFs* in Top 10 lists opens the ETF top list, whose
  back link returns to Markets. News and Agenda tabs are placeholders. There is no mobile design, so on mobile the
  page stacks in one column.
- **Auto Invest banner** on the Markets page (top of the sidebar; on top of the page on narrow screens and mobile):
  *Set up Auto Invest* opens setup. **X** closes it right away, with no confirmation. It comes back after 1 week, at
  most 2 times, so it shows 3 times in all, then stays closed. Change the rule in `marketsBanner` in `mockData.js`.
  Move the clock forward in the Demo panel to see it come back; *Reset demo* brings it back at once.
- **Push notifications**: phone-style banners (top right) for new Inbox messages and, when you move the clock forward,
  executed orders. Click one to open the Inbox.
- **Demo panel** (the *Demo* button, bottom left) switches on the states from the designs:
  - *Fees*: € 1,00 per order, "Includes fees and costs" in the summary, fees subtracted in Portfolio Total P/L
  - *Low balance* (on by default): "Add funds" alerts on the amount step and the confirmation
  - *Creation error*: submitting a plan shows "Something went wrong" (Okay goes back to the summary)
  - *Maintenance*: opening setup shows a loader, then "Maintenance in progress"
  - *Plan limit reached*: "Active plan limit reached" with *Manage plans*; Next is disabled
  - *No funds for orders*: from the day you turn it on, Auto Invest orders fail; after 3 failures in a row the plan is
    cancelled (with Inbox messages and push banners). Move the clock forward to see it happen.
  - *Today is…*: fast-forward the clock month by month so plans execute and fill Portfolio, Orders, Transactions and
    the Inbox
- **Mobile** (any window narrower than 768px, or your browser's device mode at 390px): blue app bar, bottom tab bar
  with the **+** button (opens Place order → Auto Invest), full-screen setup, Auto Invest as lists with a summary
  carousel, tap a plan for its *Plan information* page (with the `⋯` actions), and the Portfolio tab as lists where
  tapping a row reveals its Sell button.
- **Side panels** (setup, edit, pause, sell, Inbox details) open on the right below the search bar and push the page
  to the left, as in the Core Library "Place order panel"; there is no overlay. On mobile they are full-screen pages.
- An amount below the € 1 minimum turns red with "Enter an amount equal to or higher than €1".
- Everything you do (plans and demo settings) is saved in the browser (localStorage). **Reset demo** inside the demo
  panel returns to the starting data.

## Where things are

```
src/
  data/mockData.js          ← all fake data: account, top shares, ETFs, starting plans, menu options
  state/store.jsx           ← plan state + actions (create, update, pause, resume, cancel), saved to localStorage
  lib/format.js             ← € formatting and date maths (next execution, upcoming investments)
  lib/activity.js           ← derives everything that "happened" from plans + sells + demo settings: executions,
                              positions (qty, BEP, P/L), outstanding orders, history, transactions, Inbox messages
  styles/tokens.css         ← colours, spacing, radii, shadows, type styles (names match Figma variables)
  components/ui/            ← Button, IconButton, SelectionDropdown, DropdownMenu, Modal, Alert…
  components/shell/         ← side nav, search bar + Place order menu, account overview, Portfolio tabs
  components/shell/MobileShell.jsx ← mobile top bar, bottom tab bar, "+" sheet
  components/shell/SidePanel.jsx   ← side panel frame: opens beside the page and pushes it left (no overlay)
  components/demo/          ← the Demo panel (switches, fast-forward clock, Reset demo)
  features/setup/           ← the "Set up Auto Invest" side panel and all its steps (also used for Edit)
  features/autoInvest/      ← the Auto Invest tab and the pause / resume / cancel actions
  features/portfolio/       ← the Portfolio tab (regular holdings + "Shares / Trackers via Auto Invest" tables)
  features/topLists/        ← "Most held shares / ETFs in Auto Invest": empty-state cards, full page, mobile rows
  features/sell/            ← the sell side panel (Place order → Check order) and the shared product header
  features/markets/         ← Markets page (marketsData.js holds its static content) and the Auto Invest banner
  features/inbox/           ← Inbox: Messages, Orders, Transactions, detail panels, push notification banners
  features/*/…Mobile.jsx    ← mobile versions of the Auto Invest and Portfolio tabs
  lib/useIsMobile.js        ← the 768px breakpoint that switches desktop ↔ mobile
  assets/icons/             ← SVGs exported from Figma
App.jsx                     ← which tab, panel and modal is open
```

### Common edits

| I want to… | Edit |
| --- | --- |
| Change products, prices, balances or the starting plans | `src/data/mockData.js` (set `initialPlans` to `[]` to start empty) |
| Change the "Most held" lists | `topShares` and `etfs` in `src/data/mockData.js` (each product needs `type: 'share'` or `'etf'`) |
| Change copy in the setup flow | `src/features/setup/SetupPanel.jsx` |
| Change copy or columns on the Auto Invest tab | `src/features/autoInvest/AutoInvestPage.jsx` |
| Change the static Shares / ETF holdings | `shares` and `trackers` in `src/features/portfolio/PortfolioPage.jsx` |
| Change how Auto Invest P/L is faked | `buyPrice` and the positions part of `src/lib/activity.js` |
| Change when Inbox messages appear, or their copy | `messages` in `src/lib/activity.js`, `MessageBody` in `src/features/inbox/InboxPage.jsx` |
| Change the Markets banner rule (1 week, 2 times) | `marketsBanner` in `src/data/mockData.js` |
| Change Markets page content | `src/features/markets/marketsData.js` |
| Change push notification copy | `src/features/inbox/PushNotifications.jsx` |
| Change sell flow copy or options | `src/features/sell/SellPanel.jsx` |
| Add a demo switch | add a key to `demo` in `src/state/store.jsx`, list it in `src/components/demo/DemoPanel.jsx`, read `state.demo.yourKey` where it matters |
| Change a mobile screen | `AutoInvestMobile.jsx` / `PortfolioMobile.jsx` (same data and actions as desktop) |
| Change a colour or spacing everywhere | `src/styles/tokens.css` |
| Add frequencies, execution days or amount presets | `frequencies`, `executionDays`, `amountPresets` in `mockData.js` |

After changing `mockData.js`, click **Reset demo** so the browser picks up the new starting data.

## Roadmap

1. ✅ Core loop (desktop): setup flow, Auto Invest tab, plan actions, empty state
2. ✅ Portfolio integration: "Shares / Trackers (ETFs) via Auto Invest" tables fed by the plans
3. ✅ Demo panel: toggles for fees, errors, maintenance mode, low balance, plan limit, fast-forward
4. ✅ Mobile layouts
5. ✅ Stretch: sell flow, Orders/Transactions rows, Inbox messages and push notifications
6. ✅ Remix: Auto Invest for shares as well as ETFs (top lists, share plans, Shares via Auto Invest)

## Design source

Figma: *Investment Plans – PXC-21 → Refined Designs* (sections "Setting up an Auto Invest", "Order panel component",
"Manage your plan", "Top lists", "Sell Flow - Portfolio", "Orders - Outstanding", "Orders - History",
"Transactions", "Push notifications + Inbox messages + Email").

Not built: the "Only ETFs – MVP launch" restriction (ignored on purpose), the e-mails from the notifications section, the Notifications settings page, and selling regular (non Auto
Invest) holdings.
