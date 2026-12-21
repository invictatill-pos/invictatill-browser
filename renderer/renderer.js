'use strict';

const api = window.electronAPI || {};
const $ = function (id) { return document.getElementById(id); };
const SIDEBAR_SITES_KEY = 'invicta-sidebar-sites';
const SIDEBAR_WIDTH_KEY = 'invicta-sidebar-width';
const SIDEBAR_FULL_WIDTH = 1100;
const BUILT_IN_SIDEBAR_SITES = new Map([
  ['whatsapp', { id: 'whatsapp', title: 'WhatsApp' }],
  ['chatgpt', { id: 'chatgpt', title: 'ChatGPT' }]
]);

const els = {
  browserChrome: $('browser-chrome'),
  browserStage: $('browser-stage'),
  tabsContainer: $('tabs-container'),
  addressBar: $('address-bar'),
  addressSuggestions: $('address-suggestions'),
  newTabPage: $('new-tab-page'),
  pageError: $('page-error'),
  pageErrorTitle: $('page-error-title'),
  pageErrorMessage: $('page-error-message'),
  securityIndicator: $('security-indicator'),
  securityIcon: $('security-icon'),
  securityText: $('security-text'),
  bookmarkButton: $('btn-bookmark-star'),
  readingSaveButton: $('btn-reading-save'),
  readingRailButton: $('btn-reading-list-rail'),
  readingRailBadge: $('reading-rail-badge'),
  readingBadge: $('reading-badge-count'),
  readingList: $('reading-list'),
  readingEmpty: $('reading-empty'),
  readingSearch: $('reading-search'),
  readingSummary: $('reading-summary'),
  readingPrivateNote: $('reading-private-note'),
  readingPreviewSection: $('ntp-reading-section'),
  readingPreviewList: $('reading-preview-list'),
  backButton: $('btn-back'),
  forwardButton: $('btn-forward'),
  reloadButton: $('btn-reload'),
  muteButton: $('btn-mute'),
  muteIcon: $('mute-icon'),
  splitButton: $('btn-split-screen'),
  appRail: $('app-rail'),
  toolsRailButton: $('btn-browser-tools'),
  sidebarPanel: $('sidebar-panel'),
  sidebarPanelHost: $('sidebar-panel-view-host'),
  sidebarPanelStatus: $('sidebar-panel-status'),
  sidebarSiteList: $('sidebar-site-list'),
  sidebarSiteBackdrop: $('sidebar-site-backdrop'),
  sidebarSiteForm: $('sidebar-site-form'),
  whatsappUnreadBadge: $('whatsapp-unread-badge'),
  drawer: $('workspace-drawer'),
  menuButton: $('btn-menu'),
  menu: $('browser-menu'),
  commandBackdrop: $('command-backdrop'),
  commandPalette: $('command-palette'),
  commandInput: $('command-input'),
  commandResults: $('command-results'),
  commandResultCount: $('command-result-count'),
  findBar: $('find-bar'),
  findInput: $('find-input'),
  findResults: $('find-results'),
  notificationStack: $('notification-stack'),
  modeBadgeText: $('mode-badge-text'),
  titlebarStatus: $('titlebar-status'),
  focusStatusPill: $('focus-status-pill'),
  focusStatusPillText: $('focus-status-pill-text'),
  focusHero: $('focus-hero'),
  focusClock: $('focus-clock'),
  focusModeLabel: $('focus-mode-label'),
  focusIntentionDisplay: $('focus-intention-display'),
  focusProgress: $('focus-progress'),
  focusForm: $('focus-form'),
  focusIntention: $('focus-intention'),
  focusDuration: $('focus-duration'),
  focusStartActions: $('focus-start-actions'),
  focusRunningActions: $('focus-running-actions'),
  pauseFocusButton: $('btn-pause-focus'),
  focusSessionsToday: $('focus-sessions-today'),
  focusMinutesToday: $('focus-minutes-today'),
  bookmarksGrid: $('bookmarks-grid'),
  bookmarksEmpty: $('bookmarks-empty'),
  recentList: $('recent-list'),
  recentEmpty: $('recent-empty'),
  taskList: $('pending-tasks-list'),
  tasksEmpty: $('tasks-empty'),
  taskBadge: $('task-badge-count'),
  taskSummary: $('task-summary'),
  historyList: $('history-list'),
  historyEmpty: $('history-empty'),
  historySearch: $('history-search'),
  downloadsList: $('downloads-list'),
  downloadsEmpty: $('downloads-empty'),
  downloadsSummary: $('downloads-summary'),
  downloadBadge: $('download-badge-count'),
  downloadPopout: $('download-popout'),
  downloadPopoutButton: $('btn-download-popout'),
  downloadPopoutList: $('download-popout-list'),
  downloadPopoutSummary: $('download-popout-summary'),
  downloadPopoutBadge: $('download-popout-badge'),
  downloadPopoutTools: $('download-popout-tools'),
  clearDownloadsPopoutButton: $('btn-clear-downloads-popout'),
  passwordSavePopout: $('password-save-popout'),
  passwordSaveTitle: $('password-save-title'),
  passwordSaveDescription: $('password-save-description'),
  passwordSaveDomain: $('password-save-domain'),
  passwordSaveUsername: $('password-save-username'),
  passwordSaveConfirm: $('btn-confirm-password-save'),
  updateBanner: $('update-banner'),
  updateTitle: $('update-banner-title'),
  updateSub: $('update-banner-sub'),
  updateProgress: $('update-progress'),
  installUpdateButton: $('btn-install-update'),
  updateSettingsCard: $('update-settings-card'),
  updateSettingsIcon: $('update-settings-icon'),
  updateSettingsTitle: $('update-settings-title'),
  updateSettingsStatus: $('update-settings-status'),
  checkUpdatesButton: $('btn-check-updates'),
  settingsInstallUpdateButton: $('btn-settings-install-update'),
  updateModalBackdrop: $('update-modal-backdrop'),
  updateModal: $('update-modal'),
  modalVersion: $('modal-version-label'),
  modalTitle: $('modal-release-title'),
  modalIntro: $('modal-release-intro'),
  modalFeatures: $('modal-feature-list'),
  modalFixes: $('modal-bug-list'),
  modalInstall: $('btn-modal-install'),
  zoomDisplay: $('zoom-display'),
  siteInfoModalBackdrop: $('site-info-modal-backdrop'),
  siteInfoModal: $('site-info-modal'),
  siteInfoOrigin: $('site-info-origin'),
  siteInfoSecurityDetails: $('site-info-security-details'),
  sitePermissionsList: $('site-permissions-list'),
  btnCloseSiteInfo: $('btn-close-site-info'),
  btnCloseSiteInfoDone: $('btn-close-site-info-done'),
  btnResetSitePermissions: $('btn-reset-site-permissions'),
  permissionIndicatorBar: $('permission-indicator-bar'),
  btnZoomOut: $('btn-zoom-out'),
  btnZoomIn: $('btn-zoom-in'),
  btnZoomReset: $('btn-zoom-reset'),
  zoomPctLabel: $('zoom-pct-label'),
  zoomPopup: $('zoom-popup'),
  zoomPopupPct: $('zoom-popup-pct'),
  zoomSlider: $('zoom-slider'),
  workspaceTabsStrip: $('workspace-tabs-strip'),
  workspaceTabsContainer: $('workspace-tabs-container'),
  btnAddWorkspaceOpen: $('btn-add-workspace-open'),
  addWorkspaceModalBackdrop: $('add-workspace-modal-backdrop'),
  addWorkspaceModal: $('add-workspace-modal'),
  btnCloseAddWs: $('btn-close-add-ws'),
  btnCancelAddWs: $('btn-cancel-add-ws'),
  addWorkspaceForm: $('add-workspace-form'),
  wsInputName: $('ws-input-name'),
  wsIconPicker: $('ws-icon-picker'),
  wsColorPicker: $('ws-color-picker'),
  btnPasswords: $('btn-passwords'),
  passwordsModalBackdrop: $('passwords-modal-backdrop'),
  passwordsModal: $('passwords-modal'),
  btnClosePasswords: $('btn-close-passwords'),
  btnClosePasswordsDone: $('btn-close-passwords-done'),
  savePasswordForm: $('save-password-form'),
  pwdInputDomain: $('pwd-input-domain'),
  pwdInputUsername: $('pwd-input-username'),
  pwdInputPassword: $('pwd-input-password'),
  passwordsList: $('passwords-list'),
  screenPickerBackdrop: $('screen-picker-modal-backdrop'),
  screenPickerModal: $('screen-picker-modal'),
  screenPickerTabs: $('screen-picker-tabs'),
  screenPickerListPane: $('screen-picker-list-pane'),
  screenPickerPreviewImg: $('screen-picker-preview-img'),
  screenPickerPreviewTitle: $('screen-picker-preview-title'),
  screenPickerPreviewPrompt: $('screen-picker-preview-prompt'),
  screenPickerOrigin: $('screen-picker-origin'),
  btnCancelScreenPicker: $('btn-cancel-screen-picker'),
  btnCancelScreenPickerX: $('btn-cancel-screen-picker-x'),
  btnSubmitScreenPicker: $('btn-submit-screen-picker'),
  // HTTP Basic Auth modal elements.
  httpAuthBackdrop: $('http-auth-modal-backdrop'),
  httpAuthModal: $('http-auth-modal'),
  httpAuthHost: $('http-auth-host'),
  httpAuthRealm: $('http-auth-realm'),
  httpAuthUsername: $('http-auth-username'),
  httpAuthPassword: $('http-auth-password'),
  httpAuthSaved: $('http-auth-saved'),
  httpAuthForm: $('http-auth-form'),
  btnHttpAuthCancel: $('btn-http-auth-cancel'),
  // Extension Store elements.
  extensionToolbar: $('extension-toolbar'),
  btnExtensions: $('btn-extensions'),
  extensionStoreModal: $('extension-store-modal'),
  extStoreBackdrop: $('ext-store-backdrop'),
  btnCloseExtStore: $('btn-close-ext-store'),
  extStoreSearch: $('ext-store-search'),
  btnInstallExtFile: $('btn-install-ext-file'),
  extStoreTabs: $('ext-store-tabs'),
  extStoreFeatured: $('ext-store-featured'),
  extStoreInstalled: $('ext-store-installed'),
  extStoreStatus: $('ext-store-status'),
  extCategoryFilter: $('ext-category-filter'),
  extInstalledBadge: $('ext-installed-badge'),
  extWebstoreLink: $('ext-webstore-link'),
  memoryPill: $('memory-pill'),
  memoryPillText: $('memory-pill-text'),
  btnReadingMode: $('btn-reading-mode'),
  btnForceGc: $('btn-force-gc'),
  memGcStatus: $('mem-gc-status'),
  memStatTotal: $('mem-stat-total'),
  memStatFree: $('mem-stat-free'),
  settingCompactNav: $('setting-compact-nav'),
  settingBackgroundThrottling: $('setting-background-throttling'),
  importModalBackdrop: $('import-modal-backdrop'),
  importModal: $('import-modal'),
  btnCloseImportModal: $('btn-close-import-modal'),
  btnCloseImportDone: $('btn-close-import-done'),
  btnOpenImportModal: $('btn-open-import-modal'),
  menuImportData: $('menu-import-data'),
  btnImportPasswordsModal: $('btn-import-passwords-modal'),
  btnImportChrome: $('btn-import-chrome'),
  btnImportEdge: $('btn-import-edge'),
  btnImportBrave: $('btn-import-brave'),
  btnImportPasswordsCsv: $('btn-import-passwords-csv'),
  btnImportHistoryFile: $('btn-import-history-file'),
  statusChromeDetected: $('status-chrome-detected'),
  statusEdgeDetected: $('status-edge-detected'),
  statusBraveDetected: $('status-brave-detected'),
  importResultMessage: $('import-result-message'),
};

const state = {
  screenPickerData: null,
  screenPickerCategory: 'tabs',
  selectedScreenSource: null,
  tabs: [],
  activeTabId: null,
  closedTabCount: 0,
  splitScreen: false,
  secondaryTabId: null,
  zoomFactor: 1,
  zoomPopupOpen: false,
  zoomAnimTimer: null,
  isPrivate: false,
  workspaces: [],
  activeWorkspaceId: 'default',
  selectedWsIcon: '🏢',
  extensionStoreOpen: false,
  extensionStoreTab: 'featured',
  extensionStoreCategory: 'All',
  installingExtensions: new Set(),
  selectedWsColor: '#3b82f6',
  engineMode: 'workspace',
  drawerOpen: false,
  menuOpen: false,
  commandItems: [],
  commandFiltered: [],
  commandSelection: 0,
  findOpen: false,
  findTabId: null,
  modalOpen: false,
  lastViewVisible: null,
  lastLayoutKey: '',
  isFullscreen: false,
  bookmarks: [],
  readingList: [],
  readingFilter: 'unread',
  readingQuery: '',
  tasks: [],
  history: [],
  downloads: [],
  downloadPopoutOpen: false,
  dismissedDownloads: new Set(),
  sidebarPanelId: null,
  sidebarSites: [],
  sidebarPanelStatuses: new Map(),
  lastSidebarLayoutKey: '',
  passwordSaveRequest: null,
  httpAuthRequests: new Map(),
  httpAuthRequest: null, // The request displayed in the active tab.
  historyRange: 'day',
  historyQuery: '',
  settings: {
    searchEngine: 'google',
    homepage: '',
    restoreSession: true,
    activityTracking: false
  },
  updateReady: false,
  updateStatus: 'idle',
  currentVersion: '',
  updateBannerVisible: false,
  previousModalFocus: null,
  activityTimer: null,
  focusState: null,
  focusTicker: null
};

function createElement(tag, className, textValue) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (textValue !== undefined && textValue !== null) node.textContent = String(textValue);
  return node;
}

function createBookmarkGlyph() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '15');
  svg.setAttribute('height', '15');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M6 4h12v16l-6-4-6 4Z');
  svg.appendChild(path);
  return svg;
}

function clearNode(node) {
  if (node) node.replaceChildren();
}

function setHidden(node, hidden) {
  if (!node) return;
  node.classList.toggle('hidden', Boolean(hidden));
  if (hidden) node.setAttribute('hidden', '');
  else node.removeAttribute('hidden');
}

function visibleModalSurface() {
  const surfaces = [
    [els.screenPickerBackdrop, els.screenPickerModal],
    [els.importModalBackdrop, els.importModal],
    [els.siteInfoModalBackdrop, els.siteInfoModal],
    [els.sidebarSiteBackdrop, els.sidebarSiteForm],
    [els.addWorkspaceModalBackdrop, els.addWorkspaceModal],
    [els.passwordsModalBackdrop, els.passwordsModal],
    [els.updateModalBackdrop, els.updateModal],
    [els.commandBackdrop, els.commandPalette],
  ];
  for (const surface of surfaces) {
    if (surface[0] && !surface[0].classList.contains('hidden')) return surface;
  }
  return null;
}

const modalOpeners = new WeakMap();

function openModalSurface(backdrop, dialog) {
  if (!backdrop || !dialog) return;
  if (backdrop.classList.contains('hidden')) modalOpeners.set(backdrop, document.activeElement);
  if (!state.modalOpen) state.previousModalFocus = document.activeElement;
  setHidden(backdrop, false);
  state.modalOpen = true;
  scheduleLayout();
  window.setTimeout(function () { dialog.focus(); }, 0);
}

function closeModalSurface(backdrop) {
  if (!backdrop) return;
  const opener = modalOpeners.get(backdrop);
  modalOpeners.delete(backdrop);
  setHidden(backdrop, true);
  const surface = visibleModalSurface();
  state.modalOpen = Boolean(surface);
  scheduleLayout();
  if (surface && !surface[1].contains(document.activeElement)) {
    const dialog = surface[1];
    (opener && dialog.contains(opener) ? opener : dialog).focus();
  } else if (!state.modalOpen && state.previousModalFocus && typeof state.previousModalFocus.focus === 'function') {
    state.previousModalFocus.focus();
  }
  if (!state.modalOpen) state.previousModalFocus = null;
}

function rememberHttpAuthDraft() {
  const request = state.httpAuthRequest;
  if (!request) return;
  request.username = els.httpAuthUsername ? els.httpAuthUsername.value : '';
  request.password = els.httpAuthPassword ? els.httpAuthPassword.value : '';
}

function syncHttpAuthPrompt() {
  if (!els.httpAuthBackdrop) return;
  const requests = Array.from(state.httpAuthRequests.values());
  const request = requests.find(function (item) {
    return item.sidebarId && item.sidebarId === state.sidebarPanelId &&
      (!item.workspaceId || item.workspaceId === state.activeWorkspaceId);
  }) || requests.find(function (item) {
    return !item.sidebarId && sameId(item.tabId, state.activeTabId);
  }) || null;
  // A tab prompt leaves the browser chrome and other native panes usable.
  if (request === state.httpAuthRequest) return;
  rememberHttpAuthDraft();
  const hadFocus = els.httpAuthBackdrop.contains(document.activeElement);
  state.httpAuthRequest = request;
  els.httpAuthBackdrop.toggleAttribute('data-sidebar', Boolean(request && request.sidebarId));
  if (request) updateViewLayout();
  setHidden(els.httpAuthBackdrop, !request);
  if (els.httpAuthUsername) els.httpAuthUsername.value = request ? request.username : '';
  if (els.httpAuthPassword) els.httpAuthPassword.value = request ? request.password : '';
  if (!request) {
    const tabButton = els.tabsContainer && els.tabsContainer.querySelector('.tab-item.active .tab-select');
    if (hadFocus && tabButton) tabButton.focus();
    return;
  }
  if (els.httpAuthHost) {
    const portSuffix = request.port && request.port !== 80 && request.port !== 443 ? ':' + request.port : '';
    els.httpAuthHost.textContent = (request.isProxy ? 'Proxy: ' : '') + request.host + portSuffix;
  }
  if (els.httpAuthRealm) {
    els.httpAuthRealm.textContent = request.realm ? '"' + request.realm + '"' : '';
    setHidden(els.httpAuthRealm, !request.realm);
  }
  if (els.httpAuthSaved) setHidden(els.httpAuthSaved, !request.savedCredentialId);
  window.setTimeout(function () {
    if (state.httpAuthRequest !== request || visibleModalSurface()) return;
    const input = request.username ? els.httpAuthPassword : els.httpAuthUsername;
    if (input) input.focus();
  }, 0);
}

function closeHttpAuthRequest(requestId) {
  const request = state.httpAuthRequests.get(requestId);
  if (!request) return;
  state.httpAuthRequests.delete(requestId);
  syncHttpAuthPrompt();
  request.username = '';
  request.password = '';
}

function respondToHttpAuth(cancel) {
  const request = state.httpAuthRequest;
  if (!request) return;
  const username = !cancel && els.httpAuthUsername ? els.httpAuthUsername.value : '';
  const password = !cancel && els.httpAuthPassword ? els.httpAuthPassword.value : '';
  const credentialId = !cancel && !password ? (request.savedCredentialId || '') : '';
  closeHttpAuthRequest(request.requestId);
  if (typeof api.respondHttpAuth === 'function') {
    api.respondHttpAuth(request.requestId, username, password, credentialId).catch(function () {});
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number(value) || 0));
}

function idKey(id) {
  return String(id === undefined || id === null ? '' : id);
}

function sameId(a, b) {
  return idKey(a) === idKey(b);
}

function activeTab() {
  return state.tabs.find(function (tab) { return sameId(tab.id, state.activeTabId); }) || null;
}

function tabFromPayload(payload) {
  if (!payload) return null;
  return payload.tab && typeof payload.tab === 'object' ? payload.tab : payload;
}

function errorMessage(error) {
  if (!error) return 'Unknown error';
  if (typeof error === 'string') return error;
  return error.message || error.error || 'Unknown error';
}

async function invoke(name) {
  const args = Array.prototype.slice.call(arguments, 1);
  if (typeof api[name] !== 'function') throw new Error('Browser capability unavailable: ' + name);
  return api[name].apply(api, args);
}

async function invokeOptional(name) {
  const args = Array.prototype.slice.call(arguments, 1);
  if (typeof api[name] !== 'function') return undefined;
  return api[name].apply(api, args);
}

async function invokeFirst(names) {
  const args = Array.prototype.slice.call(arguments, 1);
  for (let index = 0; index < names.length; index += 1) {
    if (typeof api[names[index]] === 'function') {
      return api[names[index]].apply(api, args);
    }
  }
  return undefined;
}

function notify(message, type, duration) {
  if (!els.notificationStack) return;
  clearNode(els.notificationStack);
  const item = createElement('div', 'notification ' + (type || 'info'));
  const dot = createElement('span', 'notification-dot');
  dot.setAttribute('aria-hidden', 'true');
  const copy = createElement('span', '', message);
  item.append(dot, copy);
  els.notificationStack.appendChild(item);
  window.setTimeout(function () {
    item.remove();
  }, duration || 3200);
}

function setTitleStatus(message) {
  if (els.titlebarStatus) els.titlebarStatus.textContent = message || '';
}

function isNewTabUrl(url) {
  const value = String(url || '').trim().toLowerCase();
  return !value || value === 'about:blank' || value === 'invicta://newtab' || value === 'invictatill://newtab';
}

function isSafeFavicon(url) {
  if (!url) return false;
  return /^(https?:|data:image\/|blob:)/i.test(String(url));
}

function displayHostForTab(tab) {
  const crashed = Boolean(tab && (tab.crashed || tab.status === 'crashed' || tab.discardedReason === 'crashed'));
  const showNewTab = !tab || (isNewTabUrl(tab.url) && !tab.pageOwned);
  setHidden(els.newTabPage, !showNewTab);
  if (showNewTab) scheduleHistoryRefresh();
  setHidden(els.pageError, !crashed);
  if (crashed) {
    els.pageErrorTitle.textContent = 'This tab stopped responding';
    els.pageErrorMessage.textContent = 'Reload ' + (tab.title || 'this page') + ' or open a fresh tab.';
  }
}

function shouldShowPageView() {
  const tab = activeTab();
  if (!tab || (isNewTabUrl(tab.url) && !tab.pageOwned)) return false;
  if (tab.crashed || tab.status === 'crashed') return false;
  if (state.modalOpen) return false;
  if (state.menuOpen && window.innerWidth <= 600) return false;
  if (state.drawerOpen && window.innerWidth <= 900) return false;
  if (state.downloadPopoutOpen && window.innerWidth <= 720) return false;
  if (state.passwordSaveRequest && window.innerWidth <= 720) return false;
  if (state.sidebarPanelId && !state.isFullscreen && window.innerWidth <= SIDEBAR_FULL_WIDTH) return false;
  return true;
}

function updateViewLayout() {
  if (!els.browserChrome) return;
  const chromeRect = els.browserChrome.getBoundingClientRect();
  let left = 0;
  if (!state.isFullscreen && els.appRail) {
    left = Math.ceil(els.appRail.getBoundingClientRect().width);
  }
  const sidebarSite = state.isFullscreen ? null : getSidebarSite(state.sidebarPanelId);
  if (sidebarSite && window.innerWidth > SIDEBAR_FULL_WIDTH) {
    left = Math.ceil(els.sidebarPanel.getBoundingClientRect().right);
  }
  let right = 0;
  // The side drawer slides out from the left rail; its .right edge is the
  // x-coordinate where the BrowserView should begin (intentional left offset).
  if (state.drawerOpen && !state.isFullscreen && window.innerWidth > 900 && els.drawer) {
    left = Math.max(left, Math.ceil(els.drawer.getBoundingClientRect().right));
  }
  const flyouts = [els.menu, els.downloadPopout, els.passwordSavePopout];
  flyouts.forEach(function (flyout) {
    if (flyout && flyout.offsetWidth) {
      right = Math.max(right, window.innerWidth - flyout.offsetLeft + 8);
    }
  });
  if (state.zoomPopupOpen && els.zoomPopup.offsetWidth) {
    const zoomLeft = els.zoomPopup.getBoundingClientRect().right - els.zoomPopup.offsetWidth;
    right = Math.max(right, Math.ceil(window.innerWidth - zoomLeft + 8));
  }
  let bottom = 0;
  if (state.updateBannerVisible && els.updateBanner) {
    bottom = Math.ceil(els.updateBanner.getBoundingClientRect().height + 30);
  }
  const layout = {
    top: Math.max(0, Math.ceil(chromeRect.bottom)),
    left: Math.max(0, left),
    right: Math.max(0, right),
    bottom: Math.max(0, bottom),
    compact: document.body.classList.contains('compact-nav')
  };
  const hostRect = sidebarSite && els.sidebarPanelHost.getBoundingClientRect();
  const sidebarBounds = hostRect && {
    x: Math.max(0, Math.ceil(hostRect.left)),
    y: Math.max(0, Math.ceil(hostRect.top)),
    width: Math.floor(Math.min(hostRect.right, window.innerWidth - right) - Math.ceil(hostRect.left)),
    height: Math.floor(Math.min(hostRect.bottom, window.innerHeight - bottom) - Math.ceil(hostRect.top))
  };
  if (state.httpAuthRequest) updateHttpAuthLayout(layout, sidebarBounds);
  const layoutKey = layout.top + ':' + layout.left + ':' + layout.right + ':' + layout.bottom + ':' + layout.compact;
  if (layoutKey !== state.lastLayoutKey) {
    state.lastLayoutKey = layoutKey;
    invokeOptional('setViewLayout', layout).catch(function () {});
  }
  const showSidebar = sidebarBounds && !state.modalOpen &&
    sidebarBounds.width > 0 && sidebarBounds.height > 0;
  const sidebarLayoutKey = showSidebar
    ? [sidebarSite.id, sidebarBounds.x, sidebarBounds.y, sidebarBounds.width, sidebarBounds.height].join(':')
    : 'hidden';
  if (sidebarLayoutKey !== state.lastSidebarLayoutKey) {
    state.lastSidebarLayoutKey = sidebarLayoutKey;
    const payload = showSidebar
      ? { ...sidebarSite, visible: true, bounds: sidebarBounds }
      : { visible: false };
    invokeOptional('setSidebarPanel', payload).catch(function (error) {
      if (showSidebar && state.lastSidebarLayoutKey === sidebarLayoutKey) {
        handleSidebarPanelStatus({ id: sidebarSite.id, status: 'error', message: errorMessage(error) });
      }
    });
  }
  const visible = shouldShowPageView() && layout.left + layout.right < window.innerWidth;
  if (visible !== state.lastViewVisible) {
    state.lastViewVisible = visible;
    invokeOptional('setViewVisible', visible).catch(function () {});
  }
}

function updateHttpAuthLayout(layout, sidebarBounds) {
  const contentWidth = window.innerWidth - layout.left - layout.right;
  const sidebar = state.httpAuthRequest.sidebarId;
  const bounds = sidebar ? sidebarBounds : {
    x: layout.left,
    y: layout.top,
    width: state.splitScreen && state.secondaryTabId ? Math.floor(contentWidth / 2) : contentWidth,
    height: window.innerHeight - layout.top - layout.bottom
  };
  if (!bounds) return;
  els.httpAuthBackdrop.style.setProperty('--http-auth-left', bounds.x + 'px');
  els.httpAuthBackdrop.style.setProperty('--http-auth-top', bounds.y + 'px');
  els.httpAuthBackdrop.style.setProperty('--http-auth-width', Math.max(0, bounds.width) + 'px');
  els.httpAuthBackdrop.style.setProperty('--http-auth-height', Math.max(0, bounds.height) + 'px');
}

let resizeFrame = 0;
function scheduleLayout() {
  if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
  resizeFrame = window.requestAnimationFrame(function () {
    resizeFrame = 0;
    updateViewLayout();
  });
}

function getSidebarSite(id) {
  return BUILT_IN_SIDEBAR_SITES.get(id) || state.sidebarSites.find(function (site) { return site.id === id; });
}

function sidebarWebsiteUrl(value) {
  const input = value.trim();
  if (!input || /[\s\\]/.test(input)) return null;
  const scheme = /^[a-z][a-z\d+.-]*:/i.exec(input);
  const hostWithPort = /^[^/:?#]+:\d+(?:[/?#]|$)/.test(input);
  const url = URL.parse(scheme && !hostWithPort ? input : 'https://' + input);
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.href.length > 4096) return null;
  return url;
}

function saveSidebarSites(sites) {
  localStorage.setItem(SIDEBAR_SITES_KEY, JSON.stringify(sites));
  state.sidebarSites = sites;
  renderSidebarSites();
}

function loadSidebarSites() {
  try {
    const saved = JSON.parse(localStorage.getItem(SIDEBAR_SITES_KEY) || '[]');
    if (Array.isArray(saved)) {
      state.sidebarSites = saved.filter(function (site) {
        return site && typeof site.id === 'string' && /^site-[a-f0-9-]+$/.test(site.id) &&
          typeof site.title === 'string' && site.title.length > 0 && site.title.length <= 80 &&
          typeof site.url === 'string' && /^https?:\/\//.test(site.url) && sidebarWebsiteUrl(site.url);
      });
    }
  } catch {}
  renderSidebarSites();
}

function renderSidebarSites() {
  const buttons = state.sidebarSites.map(function (site) {
    const initial = Array.from(site.title)[0].toLocaleUpperCase();
    const button = createElement('button', 'app-rail-button sidebar-site-button');
    button.type = 'button';
    button.dataset.sidebarId = site.id;
    button.setAttribute('aria-controls', 'sidebar-panel');
    button.append(createElement('span', 'sidebar-site-initial', initial));
    return button;
  });
  els.sidebarSiteList.replaceChildren(...buttons);
  syncSidebarButtons();
}

function syncSidebarButtons() {
  els.appRail.querySelectorAll('[data-sidebar-id]').forEach(function (button) {
    const site = getSidebarSite(button.dataset.sidebarId);
    const active = site.id === state.sidebarPanelId;
    const label = (active ? 'Close ' : 'Open ') + site.title + ' side panel';
    button.classList.toggle('active', active);
    button.setAttribute('aria-expanded', String(active));
    button.setAttribute('aria-label', label);
    button.title = label + (site.id === 'chatgpt' ? ' (Ctrl+Shift+G)' : '');
  });
}

function setSidebarPanel(id, restoreFocus) {
  const site = getSidebarSite(id);
  const previousId = state.sidebarPanelId;
  if (site) {
    if (state.drawerOpen) closeDrawer(false);
    closeMenu(false);
  }
  state.sidebarPanelId = site ? site.id : null;
  document.body.classList.toggle('sidebar-panel-open', Boolean(site));
  setHidden(els.sidebarPanel, !site);
  els.sidebarPanel.setAttribute('aria-hidden', String(!site));
  syncSidebarButtons();

  if (site) {
    const button = els.appRail.querySelector('[data-sidebar-id="' + site.id + '"]');
    $('sidebar-panel-logo').replaceChildren((button.querySelector('svg, .sidebar-site-initial')).cloneNode(true));
    $('sidebar-panel-title').textContent = site.title;
    els.sidebarPanelHost.setAttribute('aria-label', site.title + ' content');
    setHidden($('btn-sidebar-remove'), BUILT_IN_SIDEBAR_SITES.has(site.id));
    renderSidebarStatus(site);
  } else if (restoreFocus) {
    const button = els.appRail.querySelector('[data-sidebar-id="' + previousId + '"]');
    (button || $('btn-add-sidebar-site')).focus();
  }
  syncHttpAuthPrompt();
  scheduleLayout();
}

function renderSidebarStatus(site) {
  const { status, message, url } = state.sidebarPanelStatuses.get(site.id) || {};
  const loading = !status || status === 'idle' || status === 'loading';
  const origin = URL.parse(url || site.url || '')?.origin;
  const statusText = loading ? 'Loading…' : status === 'error' ? 'Could not load' : origin || 'Ready';

  els.sidebarPanelStatus.textContent = statusText;
  els.sidebarPanelStatus.title = origin || '';
  els.sidebarPanelStatus.dataset.status = loading ? 'loading' : status;
  setHidden($('sidebar-panel-placeholder'), !loading && status !== 'error');
  setHidden($('sidebar-loading-ring'), !loading);
  $('sidebar-panel-message').textContent = loading ? 'Loading ' + site.title + '…' :
    message || 'Reload to try again.';
}

function handleSidebarPanelStatus(payload) {
  if (!payload || !getSidebarSite(payload.id)) return;
  state.sidebarPanelStatuses.set(payload.id, payload);
  if (payload.id === state.sidebarPanelId) renderSidebarStatus(getSidebarSite(payload.id));
  if (payload.id === 'whatsapp' && payload.unreadCount !== undefined) {
    const unreadCount = clamp(payload.unreadCount, 0, 999);
    els.whatsappUnreadBadge.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
    els.whatsappUnreadBadge.setAttribute('aria-label', unreadCount + ' unread WhatsApp message' + (unreadCount === 1 ? '' : 's'));
    setHidden(els.whatsappUnreadBadge, unreadCount === 0);
  }
}

function openSidebarSiteDialog() {
  els.sidebarSiteForm.reset();
  setHidden($('sidebar-site-error'), true);
  openModalSurface(els.sidebarSiteBackdrop, els.sidebarSiteForm);
  window.setTimeout(function () { $('sidebar-site-url').focus(); }, 0);
}

function closeSidebarSiteDialog() {
  closeModalSurface(els.sidebarSiteBackdrop);
}

function submitSidebarSite(event) {
  event.preventDefault();
  const error = $('sidebar-site-error');
  const url = sidebarWebsiteUrl($('sidebar-site-url').value);
  if (!url) {
    error.textContent = 'Enter a valid HTTP or HTTPS website address.';
    setHidden(error, false);
    $('sidebar-site-url').focus();
    return;
  }
  const existing = state.sidebarSites.find(function (site) { return site.url === url.href; });
  const hostname = url.hostname.replace(/^www\./i, '') || url.hostname;
  const site = existing || {
    id: 'site-' + crypto.randomUUID(),
    title: $('sidebar-site-name').value.trim() || hostname.slice(0, 80),
    url: url.href
  };
  try {
    if (!existing) saveSidebarSites([...state.sidebarSites, site]);
  } catch {
    error.textContent = 'Could not save the website to the sidebar.';
    setHidden(error, false);
    return;
  }
  closeSidebarSiteDialog();
  setSidebarPanel(site.id);
  els.appRail.querySelector('[data-sidebar-id="' + site.id + '"]').focus();
}

async function removeSidebarSite() {
  const id = state.sidebarPanelId;
  if (!id || BUILT_IN_SIDEBAR_SITES.has(id)) return;
  try {
    saveSidebarSites(state.sidebarSites.filter(function (site) { return site.id !== id; }));
    setSidebarPanel(null, true);
    state.sidebarPanelStatuses.delete(id);
    await invoke('removeSidebarPanel', id);
  } catch (error) {
    notify('Could not remove the website: ' + errorMessage(error), 'error');
  }
}

function initSidebarResize() {
  const rootStyle = document.documentElement.style;
  const handle = $('sidebar-resize-handle');
  let drag = null;

  function resize(width) {
    const pageWidth = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sidebar-page-min-width'));
    const maxWidth = Math.min(1600, window.innerWidth - els.appRail.offsetWidth - pageWidth);
    rootStyle.setProperty('--sidebar-panel-width', Math.round(clamp(width, 420, maxWidth)) + 'px');
    scheduleLayout();
  }

  function saveWidth() {
    try {
      localStorage.setItem(SIDEBAR_WIDTH_KEY, rootStyle.getPropertyValue('--sidebar-panel-width'));
    } catch {}
  }

  handle.addEventListener('pointerdown', function (event) {
    if (event.button !== 0 || drag) return;
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, width: els.sidebarPanel.offsetWidth };
    document.body.classList.add('sidebar-resizing');
  });
  handle.addEventListener('pointermove', function (event) {
    if (drag && handle.hasPointerCapture(event.pointerId)) resize(drag.width + event.clientX - drag.x);
  });
  handle.addEventListener('lostpointercapture', function () {
    if (!drag) return;
    drag = null;
    document.body.classList.remove('sidebar-resizing');
    saveWidth();
  });
  handle.addEventListener('keydown', function (event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = (event.shiftKey ? 50 : 10) * (event.key === 'ArrowLeft' ? -1 : 1);
    resize(els.sidebarPanel.offsetWidth + step);
    saveWidth();
  });
  try {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY) || localStorage.getItem('invicta-whatsapp-width');
    if (saved && /^\d+px$/.test(saved)) rootStyle.setProperty('--sidebar-panel-width', saved);
  } catch {}
}

function setMode(mode) {
  const validMode = mode === 'private' || mode === 'gaming' ? mode : 'workspace';
  document.body.classList.remove('mode-workspace', 'mode-private', 'mode-gaming');
  document.body.classList.add('mode-' + validMode);
  document.body.dataset.engineMode = validMode;
  document.body.dataset.private = validMode === 'private' ? 'true' : 'false';
  if (els.modeBadgeText) {
    els.modeBadgeText.textContent = validMode === 'private' ? 'Private' : validMode === 'gaming' ? 'Gaming' : 'Workspace';
  }
}

function normalizeTab(raw) {
  const tab = raw && typeof raw === 'object' ? raw : {};
  return {
    id: tab.id,
    title: String(tab.title || (isNewTabUrl(tab.url) ? 'New tab' : tab.url || 'New tab')),
    url: String(tab.url || 'about:blank'),
    pageOwned: Boolean(tab.pageOwned),
    favicon: tab.favicon || tab.favIcon || tab.faviconUrl || '',
    loading: Boolean(tab.loading || tab.isLoading),
    audible: Boolean(tab.audible || tab.isAudible),
    muted: Boolean(tab.muted || tab.isMuted),
    crashed: Boolean(tab.crashed || tab.status === 'crashed'),
    pinned: Boolean(tab.pinned),
    readingMode: Boolean(tab.readingMode),
    canGoBack: Boolean(tab.canGoBack),
    canGoForward: Boolean(tab.canGoForward),
    zoom: Number.isFinite(Number(tab.zoom)) ? Number(tab.zoom) : undefined,
    workspaceId: tab.workspaceId || 'default',
    workspaceName: tab.workspaceName || 'Default',
    workspaceIcon: tab.workspaceIcon || '🌐',
    workspaceColor: tab.workspaceColor || '#6366f1',
    active: Boolean(tab.active),
    status: tab.status || ''
  };
}

function applyBrowserState(browserState) {
  const next = browserState && typeof browserState === 'object' ? browserState : {};
  const rawTabs = Array.isArray(next.tabs) ? next.tabs : [];
  state.tabs = rawTabs.map(normalizeTab);
  let activeId = next.activeTabId;
  if (activeId === undefined || activeId === null) {
    const marked = state.tabs.find(function (tab) { return tab.active; });
    activeId = marked ? marked.id : state.tabs.length ? state.tabs[0].id : null;
  }
  state.activeTabId = activeId;
  state.closedTabCount = Number(next.closedTabCount || 0);
  state.splitScreen = Boolean(next.splitScreen && (next.splitScreen.enabled !== false));
  state.secondaryTabId = next.secondaryTabId || (next.splitScreen && next.splitScreen.secondaryTabId) || null;
  if (Number.isFinite(Number(next.zoomFactor))) state.zoomFactor = Number(next.zoomFactor);
  state.isPrivate = Boolean(next.isPrivate);
  state.engineMode = next.engineMode === 'gaming' ? 'gaming' : 'workspace';
  if (Array.isArray(next.workspaces)) state.workspaces = next.workspaces;
  if (next.activeWorkspaceId) state.activeWorkspaceId = next.activeWorkspaceId;
  setMode(state.isPrivate ? 'private' : state.engineMode);
  renderWorkspaces();
  renderTabs();
  renderBrowserControls();
}

async function refreshBrowserState() {
  try {
    const browserState = await invoke('getBrowserState');
    applyBrowserState(browserState);
  } catch (error) {
    setTitleStatus('Browser connection unavailable');
    notify(errorMessage(error), 'error', 5000);
    if (!state.tabs.length) {
      state.tabs = [normalizeTab({ id: 'local-new-tab', title: 'New tab', url: 'about:blank', active: true })];
      state.activeTabId = 'local-new-tab';
      renderTabs();
      renderBrowserControls();
    }
  }
}

function upsertTab(rawTab) {
  if (!rawTab || rawTab.id === undefined || rawTab.id === null) return;
  const tab = normalizeTab(rawTab);
  if (tab.workspaceId !== (state.activeWorkspaceId || 'default')) {
    return;
  }

  const index = state.tabs.findIndex(function (item) { return sameId(item.id, tab.id); });
  const previous = state.tabs[index];
  if (previous) state.tabs[index] = tab;
  else state.tabs.push(tab);
  if (rawTab.active) state.activeTabId = rawTab.id;
  if (sameId(rawTab.id, state.activeTabId) && Number.isFinite(tab.zoom)) {
    state.zoomFactor = tab.zoom;
  }
  const controlsChanged = sameId(tab.id, state.activeTabId) || !previous || isNewTabUrl(previous.url) !== isNewTabUrl(tab.url);
  return { tab, controlsChanged };
}

function formatTabTitle(tab) {
  if (tab && typeof tab.title === 'string' && tab.title.trim()) {
    return tab.title.trim();
  }
  if (tab && typeof tab.url === 'string' && tab.url && tab.url !== 'about:blank') {
    try {
      const parsed = new URL(tab.url);
      return parsed.hostname.replace(/^www\./, '') || parsed.pathname || tab.url;
    } catch (e) {
      return tab.url;
    }
  }
  return 'New Tab';
}

function focusAdjacentTab(currentId, direction) {
  if (!state.tabs.length) return;
  const index = state.tabs.findIndex(function (tab) { return sameId(tab.id, currentId); });
  const targetIndex = (index + direction + state.tabs.length) % state.tabs.length;
  const target = document.querySelector('[role="tab"][data-tab-id="' + CSS.escape(idKey(state.tabs[targetIndex].id)) + '"]');
  if (target) target.focus();
}

function createTabRow(id) {
  const key = idKey(id);
  const item = createElement('div', 'tab-item');
  item.dataset.tabId = key;
  item.setAttribute('role', 'presentation');

  const selectButton = createElement('button', 'tab-select');
  selectButton.type = 'button';
  selectButton.dataset.tabId = key;
  selectButton.id = 'browser-tab-' + key.replace(/[^a-zA-Z0-9_-]/g, '-');
  selectButton.setAttribute('role', 'tab');
  selectButton.setAttribute('aria-controls', 'browser-stage');

  const workspaceDot = createElement('span', 'tab-ws-dot');
  const faviconWrap = createElement('span', 'tab-favicon-wrap');
  const pin = createElement('span', 'tab-pin-indicator', '•');
  pin.setAttribute('aria-hidden', 'true');
  const title = createElement('span', 'tab-title');
  selectButton.append(workspaceDot, faviconWrap, pin, title);

  const audioButton = createElement('button', 'tab-state-button');
  audioButton.type = 'button';
  const closeButton = createElement('button', 'tab-close-button', '✕');
  closeButton.type = 'button';
  closeButton.title = 'Close tab';
  item.append(selectButton, audioButton, closeButton);
  const row = { item, selectButton, workspaceDot, faviconWrap, pin, title, audioButton, closeButton };

  audioButton.addEventListener('click', function (event) {
    event.stopPropagation();
    toggleMute(id, !row.tab.muted);
  });
  closeButton.addEventListener('click', function (event) {
    event.stopPropagation();
    closeTab(id);
  });

  item.draggable = true;
  item.addEventListener('dragstart', function (event) {
    event.dataTransfer.setData('text/plain', key);
    event.dataTransfer.effectAllowed = 'move';
    item.classList.add('dragging');
  });
  item.addEventListener('dragend', function () {
    item.classList.remove('dragging');
  });
  item.addEventListener('dragover', function (event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  });
  item.addEventListener('drop', async function (event) {
    event.preventDefault();
    const draggedId = event.dataTransfer.getData('text/plain');
    if (!draggedId || sameId(draggedId, id)) return;
    const ids = state.tabs.map(function (tab) { return tab.id; });
    const fromIdx = ids.findIndex(function (candidate) { return sameId(candidate, draggedId); });
    const toIdx = ids.findIndex(function (candidate) { return sameId(candidate, id); });
    if (fromIdx >= 0 && toIdx >= 0) {
      const [movedId] = ids.splice(fromIdx, 1);
      ids.splice(toIdx, 0, movedId);
      try {
        if (typeof api.reorderTabs === 'function') {
          const res = await api.reorderTabs(ids);
          applyBrowserState(res);
        }
      } catch (err) {
        notify('Could not reorder tabs', 'error');
      }
    }
  });
  selectButton.addEventListener('click', function () { switchTab(id); });
  selectButton.addEventListener('auxclick', function (event) {
    if (event.button === 1) {
      event.preventDefault();
      closeTab(id);
    }
  });
  selectButton.addEventListener('dblclick', function () { duplicateTab(id); });
  selectButton.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      switchTab(id);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusAdjacentTab(id, -1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusAdjacentTab(id, 1);
    } else if (event.key === 'Delete') {
      event.preventDefault();
      closeTab(id);
    } else if (event.key === 'Home') {
      event.preventDefault();
      els.tabsContainer.firstElementChild?.querySelector('[role="tab"]')?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      els.tabsContainer.lastElementChild?.querySelector('[role="tab"]')?.focus();
    }
  });
  return row;
}

function updateTabRow(row, tab, selected) {
  const previous = row.tab;
  const { item, selectButton, workspaceDot, faviconWrap, pin, title, audioButton, closeButton } = row;
  row.tab = tab;
  if (row.selected !== selected) {
    row.selected = selected;
    item.classList.toggle('active', selected);
    selectButton.setAttribute('aria-selected', String(selected));
    selectButton.tabIndex = selected ? 0 : -1;
  }
  if (previous === tab) return;

  if (previous?.pinned !== tab.pinned) {
    item.classList.toggle('pinned', tab.pinned);
    setHidden(pin, !tab.pinned);
  }
  if (previous?.loading !== tab.loading) item.classList.toggle('loading', tab.loading);
  if (previous?.crashed !== tab.crashed) item.classList.toggle('crashed', tab.crashed);
  if (previous?.workspaceColor !== tab.workspaceColor) {
    workspaceDot.dataset.color = String(tab.workspaceColor).toLowerCase();
  }
  if (previous?.workspaceName !== tab.workspaceName) workspaceDot.title = 'Workspace: ' + tab.workspaceName;

  if (previous?.favicon !== tab.favicon) {
    clearNode(faviconWrap);
    if (isSafeFavicon(tab.favicon)) {
      const favicon = createElement('img', 'tab-favicon');
      favicon.alt = '';
      favicon.referrerPolicy = 'no-referrer';
      favicon.addEventListener('error', function () {
        if (favicon.parentNode === faviconWrap) {
          favicon.replaceWith(createElement('span', 'tab-fallback-icon', row.tab.crashed ? '!' : '◌'));
        }
      });
      favicon.src = String(tab.favicon);
      faviconWrap.appendChild(favicon);
    } else {
      faviconWrap.appendChild(createElement('span', 'tab-fallback-icon', tab.crashed ? '!' : '◌'));
    }
  } else if (previous?.crashed !== tab.crashed) {
    const fallback = faviconWrap.querySelector('.tab-fallback-icon');
    if (fallback) fallback.textContent = tab.crashed ? '!' : '◌';
  }

  const displayTitle = formatTabTitle(tab);
  if (title.textContent !== displayTitle) {
    title.textContent = displayTitle;
    selectButton.title = displayTitle;
    closeButton.setAttribute('aria-label', 'Close ' + displayTitle);
  }
  if (previous?.audible !== tab.audible) audioButton.classList.toggle('audible', tab.audible);
  if (previous?.muted !== tab.muted) {
    audioButton.classList.toggle('muted', tab.muted);
    audioButton.textContent = tab.muted ? '🔇' : '🔊';
    audioButton.setAttribute('aria-pressed', String(tab.muted));
  }
  const audioLabel = (tab.muted ? 'Unmute ' : 'Mute ') + displayTitle;
  if (audioButton.title !== audioLabel) {
    audioButton.title = audioLabel;
    audioButton.setAttribute('aria-label', audioLabel);
  }
}

const tabRows = new Map();
let renderedActiveTab = null;
let tabScrollFrame = 0;

function renderTabs() {
  const container = els.tabsContainer;
  if (!container) return;
  const focusedControl = document.activeElement;
  const focusId = focusedControl?.closest('.tab-item')?.dataset.tabId;
  const activeId = idKey(state.activeTabId);
  const ids = new Set(state.tabs.map(function (tab) { return idKey(tab.id); }));
  let orderChanged = false;
  for (const [id, row] of tabRows) {
    if (!ids.has(id)) {
      row.item.remove();
      tabRows.delete(id);
      orderChanged = true;
    }
  }

  let nextItem = container.firstElementChild;
  for (const tab of state.tabs) {
    const id = idKey(tab.id);
    let row = tabRows.get(id);
    if (!row) {
      row = createTabRow(tab.id);
      tabRows.set(id, row);
    }
    updateTabRow(row, tab, id === activeId);
    if (row.item !== nextItem) {
      container.insertBefore(row.item, nextItem);
      orderChanged = true;
    }
    nextItem = row.item.nextElementSibling;
  }

  const selected = tabRows.get(activeId);
  if (focusId) {
    const row = tabRows.get(focusId);
    let target = row?.selectButton || selected?.selectButton;
    if (row && focusedControl === row.closeButton) target = row.closeButton;
    if (row && focusedControl === row.audioButton && (row.tab.audible || row.tab.muted)) target = row.audioButton;
    if (target && target !== document.activeElement) target.focus();
  } else if (selected && (renderedActiveTab !== selected || orderChanged) && !tabScrollFrame) {
    tabScrollFrame = window.requestAnimationFrame(function () {
      tabScrollFrame = 0;
      renderedActiveTab?.item.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }
  renderedActiveTab = selected;
  const reopen = $('btn-reopen-tab');
  if (reopen) reopen.disabled = state.closedTabCount <= 0;
  const menuReopen = $('menu-reopen-tab');
  if (menuReopen) menuReopen.disabled = state.closedTabCount <= 0;
}

let tabRenderFrame = 0;
let tabControlsPending = false;
function scheduleTabRender(controlsChanged) {
  tabControlsPending ||= controlsChanged;
  if (tabRenderFrame) return;
  tabRenderFrame = window.requestAnimationFrame(function () {
    tabRenderFrame = 0;
    const updateControls = tabControlsPending;
    tabControlsPending = false;
    renderTabs();
    if (updateControls) renderBrowserControls();
  });
}

function renderBrowserControls() {
  if (state.findOpen && !sameId(state.findTabId, state.activeTabId) &&
      !(state.splitScreen && sameId(state.findTabId, state.secondaryTabId))) {
    closeFindBar();
  }
  syncHttpAuthPrompt();
  const tab = activeTab();
  const hasPage = Boolean(tab && !isNewTabUrl(tab.url));
  displayHostForTab(tab);
  if (els.addressBar && document.activeElement !== els.addressBar) {
    els.addressBar.value = tab && !isNewTabUrl(tab.url) ? tab.url : '';
  }
  // ── Display fix: use state.zoomFactor as source of truth.
  //    setZoom / switchTab already update state.zoomFactor *before* calling
  //    renderBrowserControls, so we must NOT let a stale tab.zoom cache
  //    override it. Only fall back to tab.zoom on a cold load where
  //    state.zoomFactor hasn't been set for this tab yet.
  const tabZoom = tab && Number.isFinite(Number(tab.zoom)) ? Number(tab.zoom) : null;
  const stateZoom = Number.isFinite(Number(state.zoomFactor)) ? Number(state.zoomFactor) : null;
  const currentZoom = stateZoom !== null ? stateZoom : (tabZoom !== null ? tabZoom : 1.0);
  // Keep cached tab in sync so future reads are consistent.
  if (tab && tabZoom !== currentZoom) {
    const idx = state.tabs.findIndex(function (t) { return sameId(t.id, state.activeTabId); });
    if (idx >= 0) state.tabs[idx] = Object.assign({}, state.tabs[idx], { zoom: currentZoom });
  }
  state.zoomFactor = currentZoom;
  const zoomPct = Math.round(currentZoom * 100) + '%';
  // Update the inner label span (the button now contains SVG for +/−, label for %)
  if (els.zoomPctLabel) {
    els.zoomPctLabel.textContent = zoomPct;
  }
  if (els.btnZoomReset) {
    els.btnZoomReset.title = state.zoomPopupOpen
      ? 'Click to close zoom panel'
      : 'Click to open zoom panel · Scroll to zoom (currently ' + zoomPct + ')';
  }
  if (els.zoomDisplay) {
    els.zoomDisplay.textContent = zoomPct;
  }
  const zoomStrip = $('zoom-controls-strip');
  if (zoomStrip) {
    const isZoomed = Math.abs(currentZoom - 1.0) > 0.01;
    zoomStrip.classList.toggle('is-zoomed', isZoomed);
  }
  els.backButton.disabled = !(tab && tab.canGoBack);
  els.forwardButton.disabled = !(tab && tab.canGoForward);
  els.reloadButton.classList.toggle('loading', Boolean(tab && tab.loading));
  els.reloadButton.disabled = !tab;
  els.reloadButton.setAttribute('aria-label', tab && tab.loading ? 'Stop loading' : 'Reload page');
  els.reloadButton.title = tab && tab.loading ? 'Stop loading (Esc)' : 'Reload (Ctrl+R)';
  if (els.btnReadingMode) {
    const enabled = Boolean(tab && tab.readingMode);
    els.btnReadingMode.dataset.active = String(enabled);
    els.btnReadingMode.classList.toggle('active', enabled);
    els.btnReadingMode.setAttribute('aria-pressed', String(enabled));
    els.btnReadingMode.disabled = !hasPage || tab.loading || tab.crashed || els.btnReadingMode.hasAttribute('aria-busy');
  }
  const muted = Boolean(tab && tab.muted);
  els.muteButton.disabled = !hasPage;
  els.muteButton.setAttribute('aria-pressed', muted ? 'true' : 'false');
  els.muteButton.setAttribute('aria-label', muted ? 'Unmute current tab' : 'Mute current tab');
  els.muteIcon.textContent = muted ? '🔇' : '🔊';
  $('mute-action-label').textContent = muted ? 'Unmute tab' : 'Mute tab';
  els.splitButton.setAttribute('aria-pressed', state.splitScreen ? 'true' : 'false');
  $('split-action-label').textContent = state.splitScreen ? 'Close split view' : 'Open split view';
  els.splitButton.disabled = !state.splitScreen && state.tabs.filter(function (item) { return !isNewTabUrl(item.url); }).length < 2;
  $('btn-screenshot').disabled = !hasPage;
  $('menu-duplicate-tab').disabled = !tab;
  $('menu-pin-tab').disabled = !tab;
  $('menu-pin-tab').textContent = tab && tab.pinned ? 'Unpin tab' : 'Pin tab';
  $('menu-copy-link').disabled = !hasPage;
  $('menu-close-other-tabs').disabled = state.tabs.length < 2;
  $('menu-print').disabled = !hasPage;
  $('menu-find').disabled = !hasPage;
  $('menu-save-pdf').disabled = !hasPage;
  $('menu-devtools').disabled = !hasPage;
  $('btn-print-page').disabled = !hasPage;
  $('btn-save-pdf').disabled = !hasPage;
  updateSecurityIndicator(tab ? tab.url : '');
  updateBookmarkButton();
  updateReadingListControls();
  updateZoomDisplay();
  refreshPermissionIndicator(tab && !isNewTabUrl(tab.url) ? tab.url : '');
  setTitleStatus(tab && tab.loading ? 'Loading ' + tab.title : '');
  scheduleLayout();
}

function updateSecurityIndicator(url) {
  const indicator = els.securityIndicator;
  indicator.classList.remove('secure', 'insecure', 'danger');
  if (isNewTabUrl(url)) {
    els.securityIcon.textContent = '⌂';
    els.securityText.textContent = 'New tab';
    indicator.title = 'InvictaTill new tab';
    return;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:') {
      indicator.classList.add('secure');
      els.securityIcon.textContent = '🔒';
      els.securityText.textContent = 'HTTPS';
      indicator.title = 'This page uses HTTPS: ' + parsed.hostname + ' (Click for site permissions)';
    } else if (parsed.protocol === 'http:') {
      indicator.classList.add('insecure');
      els.securityIcon.textContent = '⚠';
      els.securityText.textContent = 'Not secure';
      indicator.title = 'This page does not use HTTPS (Click for site permissions)';
    } else if (parsed.protocol === 'file:') {
      els.securityIcon.textContent = '▣';
      els.securityText.textContent = 'Local file';
      indicator.title = 'Local file';
    } else {
      els.securityIcon.textContent = 'ⓘ';
      els.securityText.textContent = parsed.protocol.replace(':', '') || 'Page';
      indicator.title = 'Page information';
    }
  } catch (error) {
    indicator.classList.add('danger');
    els.securityIcon.textContent = '!';
    els.securityText.textContent = 'Invalid';
    indicator.title = 'Invalid address';
  }
}

const PERM_INDICATOR_META = [
  { key: 'microphone', icon: '🎙️', label: 'Microphone active' },
  { key: 'camera', icon: '📷', label: 'Camera active' },
  { key: 'geolocation', icon: '📍', label: 'Location access' },
  { key: 'notifications', icon: '🔔', label: 'Notifications allowed' },
  { key: 'display-capture', icon: '🖥️', label: 'Screen sharing' },
  { key: 'clipboard-read', icon: '📋', label: 'Clipboard read' },
];

let lastPermissionUrl = null;
let permissionIndicatorRequest = 0;

function refreshPermissionIndicator(url) {
  const targetUrl = url || '';
  if (targetUrl === lastPermissionUrl) return;
  lastPermissionUrl = targetUrl;
  updatePermissionIndicator(targetUrl).catch(function (e) {
    console.warn('[Permissions] indicator update failed:', e);
  });
}

// Update the compact permission pill row in the address bar.
async function updatePermissionIndicator(url) {
  const bar = els.permissionIndicatorBar;
  if (!bar || (url && url !== activeTab()?.url)) return;
  const request = ++permissionIndicatorRequest;
  clearNode(bar);
  bar.classList.add('hidden');

  if (!url || isNewTabUrl(url)) return;
  let origin = '';
  try {
    const p = new URL(url);
    if (p.protocol !== 'https:' && p.protocol !== 'http:') return;
    origin = p.origin;
  } catch (e) { return; }

  let siteData = { origin, permissions: {} };
  try {
    if (typeof api.getSitePermissions === 'function') {
      siteData = await api.getSitePermissions(url);
    }
  } catch (e) { console.warn('[Permissions] getSitePermissions failed (indicator):', e); }

  if (request !== permissionIndicatorRequest || url !== activeTab()?.url) return;
  const granted = PERM_INDICATOR_META.filter(function (m) {
    return siteData && siteData.permissions && siteData.permissions[m.key] === 'allow';
  });

  if (granted.length === 0) return;

  granted.forEach(function (m) {
    const pill = document.createElement('button');
    pill.className = 'perm-indicator-pill';
    pill.dataset.perm = m.key;
    pill.textContent = m.icon;
    pill.title = m.label + ' — click to manage permissions';
    pill.setAttribute('aria-label', m.label);
    pill.addEventListener('click', function (e) {
      e.stopPropagation();
      openSiteInfoModal();
    });
    bar.appendChild(pill);
  });

  bar.classList.remove('hidden');
}

const PERM_METADATA = [
  { key: 'camera', label: 'Camera', icon: '📷' },
  { key: 'microphone', label: 'Microphone', icon: '🎙️' },
  { key: 'geolocation', label: 'Location', icon: '📍' },
  { key: 'notifications', label: 'Notifications', icon: '🔔' },
  { key: 'display-capture', label: 'Screen sharing', icon: '🖥️' }
];

async function openSiteInfoModal() {
  const tab = activeTab();
  if (!tab || !tab.url || isNewTabUrl(tab.url)) return;
  let origin = '';
  let protocol = '';
  try {
    const parsed = new URL(tab.url);
    origin = parsed.origin;
    protocol = parsed.protocol;
  } catch (error) {
    return;
  }

  els.siteInfoOrigin.textContent = origin;
  if (protocol === 'https:') {
    els.siteInfoSecurityDetails.textContent = '🔒 Connection is secure. Your information (for example, passwords or camera access) is private when sent to this site.';
  } else if (protocol === 'http:') {
    els.siteInfoSecurityDetails.textContent = '⚠ Connection is not secure. You should not enter sensitive information on this site.';
  } else {
    els.siteInfoSecurityDetails.textContent = 'ⓘ Internal or local system address.';
  }

  clearNode(els.sitePermissionsList);

  let siteData = { origin, permissions: {} };
  try {
    if (typeof api.getSitePermissions === 'function') {
      siteData = await api.getSitePermissions(tab.url);
    }
  } catch (error) {}

  PERM_METADATA.forEach(function (perm) {
    const row = createElement('div', 'perm-row');
    const labelBox = createElement('div', 'perm-label');
    labelBox.append(
      createElement('span', 'perm-icon', perm.icon),
      createElement('span', '', perm.label)
    );

    const select = createElement('select', 'perm-select');
    select.dataset.permKey = perm.key;
    const currentState = siteData && siteData.permissions ? (siteData.permissions[perm.key] || 'ask') : 'ask';

    const optAsk = createElement('option', '', 'Ask (default)');
    optAsk.value = 'ask';
    const optAllow = createElement('option', '', 'Allow');
    optAllow.value = 'allow';
    const optDeny = createElement('option', '', 'Deny');
    optDeny.value = 'deny';

    if (currentState === 'allow') optAllow.selected = true;
    else if (currentState === 'deny') optDeny.selected = true;
    else optAsk.selected = true;

    select.append(optAsk, optAllow, optDeny);
    select.addEventListener('change', async function () {
      try {
        if (typeof api.setSitePermission === 'function') {
          await api.setSitePermission(tab.url, perm.key, select.value);
          updatePermissionIndicator(tab.url);
          notify(perm.label + ' set to ' + select.value + ' for ' + origin, 'success', 3000);
        }
      } catch (err) {
        notify('Failed to update permission: ' + errorMessage(err), 'error');
      }
    });

    row.append(labelBox, select);
    els.sitePermissionsList.appendChild(row);
  });

  openModalSurface(els.siteInfoModalBackdrop, els.siteInfoModal);
}

function closeSiteInfoModal() {
  closeModalSurface(els.siteInfoModalBackdrop);
}

function renderWorkspaces() {
  if (!els.workspaceTabsContainer) return;
  const ws = state.workspaces && state.workspaces.length > 0 ? state.workspaces : [
    { id: 'default', name: 'Default', icon: '🌐', color: '#6366f1' },
    { id: 'work', name: 'Work', icon: '🏢', color: '#3b82f6' },
    { id: 'personal', name: 'Personal', icon: '🏠', color: '#10b981' }
  ];
  const activeWsId = state.activeWorkspaceId || ws[0].id;

  clearNode(els.workspaceTabsContainer);
  ws.forEach(function (w) {
    const pill = createElement('div', 'ws-tab-pill');
    pill.setAttribute('role', 'tab');
    pill.tabIndex = w.id === activeWsId ? 0 : -1;
    pill.setAttribute('aria-selected', w.id === activeWsId ? 'true' : 'false');
    if (w.id === activeWsId) pill.classList.add('active');

    const dot = createElement('span', 'ws-dot');
    dot.dataset.color = String(w.color || '#6366f1').toLowerCase();

    const text = createElement('span', 'ws-tab-label', (w.icon || '🌐') + ' ' + w.name);
    const editBtn = createElement('button', 'ws-edit-btn', '✏️');
    editBtn.type = 'button';
    editBtn.title = 'Rename workspace ' + w.name;
    editBtn.setAttribute('aria-label', 'Rename workspace ' + w.name);

    const startRename = function (event) {
      if (event) event.stopPropagation();
      const currentName = w.name || 'Workspace';
      const input = createElement('input', 'ws-rename-input');
      input.type = 'text';
      input.value = currentName;

      let finished = false;
      const saveRename = async function () {
        if (finished) return;
        finished = true;
        const newName = input.value ? input.value.trim() : '';
        if (newName && newName !== currentName) {
          try {
            if (typeof api.renameWorkspace === 'function') {
              const res = await api.renameWorkspace(w.id, newName);
              applyBrowserState(res);
              notify('Renamed workspace to: ' + newName, 'success', 2500);
            }
          } catch (err) {
            notify('Could not rename workspace: ' + errorMessage(err), 'error');
          }
        } else {
          renderWorkspaces();
        }
      };

      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveRename();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          finished = true;
          renderWorkspaces();
        }
      });
      input.addEventListener('click', function (e) { e.stopPropagation(); });
      input.addEventListener('mousedown', function (e) { e.stopPropagation(); });
      input.addEventListener('blur', saveRename);

      text.replaceWith(input);
      input.focus();
      input.select();
    };

    editBtn.addEventListener('click', startRename);
    text.addEventListener('dblclick', startRename);
    pill.append(dot, text, editBtn);

    if (w.id !== 'default') {
      const closeBtn = createElement('button', 'ws-tab-close', '✕');
      closeBtn.type = 'button';
      closeBtn.title = 'Close workspace ' + w.name;
      closeBtn.setAttribute('aria-label', 'Close workspace ' + w.name);
      closeBtn.addEventListener('click', async function (event) {
        event.stopPropagation();
        try {
          if (typeof api.deleteWorkspace === 'function') {
            const res = await api.deleteWorkspace(w.id);
            applyBrowserState(res);
            notify('Closed workspace: ' + w.name, 'info', 3000);
          }
        } catch (err) {
          notify('Could not close workspace: ' + errorMessage(err), 'error');
        }
      });
      pill.appendChild(closeBtn);
    }

    pill.addEventListener('click', async function () {
      if (event.target && event.target.closest && event.target.closest('.ws-rename-input')) return;
      if (w.id === activeWsId) return;
      try {
        if (typeof api.setActiveWorkspace === 'function') {
          const res = await api.setActiveWorkspace(w.id);
          applyBrowserState(res);
          notify('Switched to workspace: ' + w.name, 'success', 2500);
        }
      } catch (err) {
        notify('Failed to switch workspace: ' + errorMessage(err), 'error');
      }
    });
    pill.addEventListener('keydown', function (event) {
      if (event.target !== pill || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      pill.click();
    });

    pill.draggable = true;
    pill.addEventListener('dragstart', function (event) {
      event.dataTransfer.setData('text/plain', w.id);
      event.dataTransfer.effectAllowed = 'move';
      pill.classList.add('dragging');
    });
    pill.addEventListener('dragend', function () {
      pill.classList.remove('dragging');
    });
    pill.addEventListener('dragover', function (event) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    });
    pill.addEventListener('drop', async function (event) {
      event.preventDefault();
      const draggedId = event.dataTransfer.getData('text/plain');
      if (!draggedId || draggedId === w.id) return;
      const ids = state.workspaces.map(function (item) { return item.id; });
      const fromIdx = ids.indexOf(draggedId);
      const toIdx = ids.indexOf(w.id);
      if (fromIdx >= 0 && toIdx >= 0) {
        ids.splice(fromIdx, 1);
        ids.splice(toIdx, 0, draggedId);
        try {
          if (typeof api.reorderWorkspaces === 'function') {
            const res = await api.reorderWorkspaces(ids);
            applyBrowserState(res);
          }
        } catch (err) {
          notify('Could not reorder workspaces', 'error');
        }
      }
    });

    els.workspaceTabsContainer.appendChild(pill);
  });
}

function openAddWorkspaceModal() {
  if (els.wsInputName) els.wsInputName.value = '';
  state.selectedWsIcon = '🏢';
  state.selectedWsColor = '#3b82f6';

  if (els.wsIconPicker) {
    els.wsIconPicker.querySelectorAll('.ws-icon-opt').forEach(function (btn) {
      const selected = btn.dataset.icon === state.selectedWsIcon;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }
  if (els.wsColorPicker) {
    els.wsColorPicker.querySelectorAll('.ws-color-opt').forEach(function (btn) {
      const selected = btn.dataset.color === state.selectedWsColor;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }

  openModalSurface(els.addWorkspaceModalBackdrop, els.addWorkspaceModal);
}

function closeAddWorkspaceModal() {
  closeModalSurface(els.addWorkspaceModalBackdrop);
}

async function renderPasswordsList() {
  if (!els.passwordsList) return;
  clearNode(els.passwordsList);
  try {
    const list = typeof api.getSavedPasswords === 'function' ? await api.getSavedPasswords() : [];
    if (!list || !list.length) {
      els.passwordsList.appendChild(createElement('p', 'empty-text', 'No saved logins yet. Add a domain and login above to auto-fill across all workspaces!'));
      return;
    }
    list.forEach(function (item) {
      const row = createElement('div', 'pwd-item');
      const info = createElement('div', 'pwd-info');
      const domainSpan = createElement('span', 'pwd-domain', item.origin || item.domain);
      const userSpan = createElement('span', 'pwd-username', item.username || 'No username');
      info.append(domainSpan, userSpan);

      const actions = createElement('div', 'pwd-actions');
      const fillBtn = createElement('button', 'secondary-button pwd-fill-button', '⚡ Autofill');
      fillBtn.type = 'button';
      fillBtn.addEventListener('click', async function () {
        try {
          if (typeof api.autofillCredentials === 'function') {
            await api.autofillCredentials({ id: item.id });
            notify('Autofilled credentials for ' + item.domain, 'success', 2500);
            closePasswordsModal();
          }
        } catch (err) {
          notify('Autofill failed: ' + errorMessage(err), 'error');
        }
      });

      const delBtn = createElement('button', 'icon-button pwd-delete-button', '✕');
      delBtn.type = 'button';
      delBtn.title = 'Delete saved login for ' + item.domain;
      delBtn.setAttribute('aria-label', 'Delete saved login for ' + item.domain);
      delBtn.addEventListener('click', async function () {
        try {
          if (typeof api.deletePassword === 'function') {
            await api.deletePassword(item.id);
            renderPasswordsList();
            notify('Deleted saved password', 'info', 2000);
          }
        } catch (err) {
          notify('Delete failed: ' + errorMessage(err), 'error');
        }
      });

      actions.append(fillBtn, delBtn);
      row.append(info, actions);
      els.passwordsList.appendChild(row);
    });
  } catch (err) {
    els.passwordsList.appendChild(createElement('p', 'empty-text', 'Failed to load passwords'));
  }
}

function openPasswordsModal() {
  if (!els.passwordsModalBackdrop) return;
  closeMenu(true);
  const tab = activeTab();
  if (tab && tab.url && tab.url !== 'about:blank' && els.pwdInputDomain) {
    try {
      const parsed = new URL(tab.url);
      els.pwdInputDomain.value = parsed.hostname.replace(/^www\./, '');
    } catch (e) {}
  }
  renderPasswordsList();
  openModalSurface(els.passwordsModalBackdrop, els.passwordsModal);
}

function closePasswordsModal() {
  if (!els.passwordsModalBackdrop) return;
  closeModalSurface(els.passwordsModalBackdrop);
}

function setPasswordSavePromptVisible(visible) {
  if (!els.passwordSavePopout) return;
  setHidden(els.passwordSavePopout, !visible);
  els.passwordSavePopout.setAttribute('aria-hidden', visible ? 'false' : 'true');
  scheduleLayout();
  if (visible && els.passwordSaveConfirm) {
    window.setTimeout(function () { els.passwordSaveConfirm.focus(); }, 0);
  }
}

function showPasswordSaveRequest(payload) {
  if (!payload || typeof payload !== 'object' || !payload.requestId || !payload.domain) return;
  const previous = state.passwordSaveRequest;
  if (previous && previous.requestId !== payload.requestId) {
    invokeOptional('resolvePasswordSaveRequest', previous.requestId, 'dismiss').catch(function () {});
  }
  const mode = payload.mode === 'update' ? 'update' : 'save';
  state.passwordSaveRequest = {
    requestId: String(payload.requestId),
    domain: String(payload.domain),
    origin: typeof payload.origin === 'string' ? payload.origin : String(payload.domain),
    username: typeof payload.username === 'string' ? payload.username : '',
    mode,
  };
  if (els.passwordSaveTitle) {
    els.passwordSaveTitle.textContent = mode === 'update' ? 'Update password?' : 'Save password?';
  }
  if (els.passwordSaveDescription) {
    els.passwordSaveDescription.textContent = mode === 'update'
      ? 'Use this new password the next time you sign in.'
      : 'Keep this login for the next time you visit.';
  }
  if (els.passwordSaveDomain) els.passwordSaveDomain.textContent = state.passwordSaveRequest.origin;
  if (els.passwordSaveUsername) {
    els.passwordSaveUsername.textContent = state.passwordSaveRequest.username || 'No username detected';
  }
  if (els.passwordSaveConfirm) {
    els.passwordSaveConfirm.disabled = false;
    els.passwordSaveConfirm.textContent = mode === 'update' ? 'Update password' : 'Save password';
  }
  setPasswordSavePromptVisible(true);
}

async function dismissPasswordSaveRequest() {
  const request = state.passwordSaveRequest;
  if (!request) return;
  state.passwordSaveRequest = null;
  setPasswordSavePromptVisible(false);
  try {
    await invokeOptional('resolvePasswordSaveRequest', request.requestId, 'dismiss');
  } catch (error) {
    // A dismissal is best effort; the main process expires the secret shortly.
  }
}

async function confirmPasswordSaveRequest() {
  const request = state.passwordSaveRequest;
  if (!request || !els.passwordSaveConfirm) return;
  els.passwordSaveConfirm.disabled = true;
  try {
    const result = await invoke('resolvePasswordSaveRequest', request.requestId, 'save');
    if (state.passwordSaveRequest === request) {
      state.passwordSaveRequest = null;
      setPasswordSavePromptVisible(false);
    }
    if (result && result.saved) {
      notify(
        (result.mode === 'updated' ? 'Updated' : 'Saved') +
          ' password for ' + request.domain + ' in every normal workspace',
        'success',
        3800
      );
    } else {
      notify('This password request expired. Sign in again to save it.', 'info', 4200);
    }
  } catch (error) {
    notify('Could not save password: ' + errorMessage(error), 'error', 5200);
    if (state.passwordSaveRequest === request) els.passwordSaveConfirm.disabled = false;
  }
}

function renderScreenPickerList() {
  if (!els.screenPickerListPane || !state.screenPickerData) return;
  clearNode(els.screenPickerListPane);

  let items = [];
  const cat = state.screenPickerCategory || 'tabs';

  if (cat === 'tabs') {
    items = (state.screenPickerData.tabs || []).map((t) => {
      return {
        id: t.id,
        title: t.title || t.url,
        subtitle: 'Workspace: ' + (t.workspaceName || t.workspaceId || 'Default'),
        thumbnail: null,
        type: 'tab',
      };
    });
  } else if (cat === 'windows') {
    items = (state.screenPickerData.windows || []).map((w) => ({
      id: w.id,
      title: w.name,
      subtitle: 'Application Window',
      thumbnail: w.thumbnail,
      type: 'window',
    }));
  } else {
    items = (state.screenPickerData.screens || []).map((s) => ({
      id: s.id,
      title: s.name,
      subtitle: 'Entire Screen Display',
      thumbnail: s.thumbnail,
      type: 'screen',
    }));
  }

  if (!items.length) {
    const discovering = cat !== 'tabs' && state.screenPickerData.desktopSourcesLoading;
    els.screenPickerListPane.appendChild(createElement(
      'p',
      'empty-text',
      discovering ? 'Finding available screens and windows…' : 'No items available in this section'
    ));
    return;
  }

  items.forEach(function (item) {
    const isSelected = state.selectedScreenSource && state.selectedScreenSource.id === item.id;
    const card = createElement('button', 'screen-picker-item');
    card.type = 'button';
    card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    card.title = item.title;

    const icon = createElement('span', 'screen-picker-item-icon', item.type === 'tab' ? '🌐' : item.type === 'window' ? '💻' : '🖥️');
    icon.setAttribute('aria-hidden', 'true');

    const info = createElement('div', 'screen-picker-item-copy');
    const titleSpan = createElement('span', 'screen-picker-item-title', item.title);
    const subSpan = createElement('span', 'screen-picker-item-subtitle', item.subtitle);
    info.append(titleSpan, subSpan);
    card.append(icon, info);

    card.addEventListener('click', function () {
      state.selectedScreenSource = item;
      renderScreenPickerList();
      updateScreenPickerPreview();
    });

    els.screenPickerListPane.appendChild(card);
  });
}

function updateScreenPickerPreview() {
  const item = state.selectedScreenSource;
  if (!item) {
    setHidden(els.screenPickerPreviewPrompt, false);
    setHidden(els.screenPickerPreviewImg, true);
    if (els.screenPickerPreviewImg) els.screenPickerPreviewImg.removeAttribute('src');
    if (els.screenPickerPreviewPrompt) els.screenPickerPreviewPrompt.textContent = 'Select an item on the left to preview';
    if (els.screenPickerPreviewTitle) els.screenPickerPreviewTitle.textContent = '';
    if (els.btnSubmitScreenPicker) els.btnSubmitScreenPicker.disabled = true;
    return;
  }

  if (els.btnSubmitScreenPicker) els.btnSubmitScreenPicker.disabled = false;
  if (els.screenPickerPreviewTitle) els.screenPickerPreviewTitle.textContent = item.title;

  if (item.thumbnail && els.screenPickerPreviewImg) {
    els.screenPickerPreviewImg.src = item.thumbnail;
    setHidden(els.screenPickerPreviewImg, false);
    setHidden(els.screenPickerPreviewPrompt, true);
  } else {
    if (els.screenPickerPreviewImg) els.screenPickerPreviewImg.removeAttribute('src');
    setHidden(els.screenPickerPreviewImg, true);
    setHidden(els.screenPickerPreviewPrompt, false);
    if (els.screenPickerPreviewPrompt) els.screenPickerPreviewPrompt.textContent = item.title;
  }
}

function openScreenPickerModal(data) {
  if (!els.screenPickerBackdrop || !data || !data.requestId) return;
  state.screenPickerData = data;
  state.screenPickerCategory = 'tabs';
  state.selectedScreenSource = null;
  if (els.screenPickerOrigin) {
    els.screenPickerOrigin.textContent = data.origin
      ? 'Request from ' + data.origin
      : 'Request from the active page';
  }

  if (els.screenPickerTabs) {
    els.screenPickerTabs.querySelectorAll('.screen-picker-tab-btn').forEach(function (btn) {
      const isAct = btn.dataset.target === state.screenPickerCategory;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
  }

  renderScreenPickerList();
  updateScreenPickerPreview();
  openModalSurface(els.screenPickerBackdrop, els.screenPickerModal);
}

function closeScreenPickerModal(requestId) {
  if (!els.screenPickerBackdrop) return;
  if (requestId && state.screenPickerData && requestId !== state.screenPickerData.requestId) return;
  state.screenPickerData = null;
  state.selectedScreenSource = null;
  closeModalSurface(els.screenPickerBackdrop);
}

async function cancelScreenPickerModal() {
  const requestId = state.screenPickerData && state.screenPickerData.requestId;
  try {
    if (typeof api.cancelScreenShare === 'function') await api.cancelScreenShare(requestId);
  } catch (error) {}
  closeScreenPickerModal(requestId);
}

async function handleAddWorkspaceSubmit(event) {
  event.preventDefault();
  const name = els.wsInputName ? els.wsInputName.value.trim() : '';
  if (!name) return;

  try {
    if (typeof api.addWorkspace === 'function') {
      const res = await api.addWorkspace({
        name,
        icon: state.selectedWsIcon,
        color: state.selectedWsColor
      });
      closeAddWorkspaceModal();
      applyBrowserState(res);
      notify('Created workspace: ' + name + '! New tabs will use this session.', 'success', 4000);
    }
  } catch (err) {
    notify('Failed to create workspace: ' + errorMessage(err), 'error');
  }
}

const CHROME_ZOOM_STEPS = Object.freeze([
  0.25, 0.33, 0.50, 0.67, 0.75, 0.80, 0.90, 1.00, 1.10, 1.25, 1.50, 1.75, 2.00, 2.50, 3.00, 4.00, 5.00
]);

function getNextZoomIn(current) {
  const rounded = Math.round((current || 1.0) * 100) / 100;
  for (const step of CHROME_ZOOM_STEPS) {
    if (step > rounded + 0.005) return step;
  }
  return CHROME_ZOOM_STEPS[CHROME_ZOOM_STEPS.length - 1];
}

function getNextZoomOut(current) {
  const rounded = Math.round((current || 1.0) * 100) / 100;
  for (let i = CHROME_ZOOM_STEPS.length - 1; i >= 0; i--) {
    if (CHROME_ZOOM_STEPS[i] < rounded - 0.005) return CHROME_ZOOM_STEPS[i];
  }
  return CHROME_ZOOM_STEPS[0];
}

// ── Zoom Popup ─────────────────────────────────
function openZoomPopup() {
  if (!els.zoomPopup) return;
  closeMenu(false);
  state.zoomPopupOpen = true;
  els.zoomPopup.classList.remove('hidden');
  if (els.btnZoomReset) els.btnZoomReset.setAttribute('aria-expanded', 'true');
  syncZoomPopup();
  scheduleLayout();
}

function closeZoomPopup() {
  if (!els.zoomPopup) return;
  state.zoomPopupOpen = false;
  els.zoomPopup.classList.add('hidden');
  if (els.btnZoomReset) els.btnZoomReset.setAttribute('aria-expanded', 'false');
  scheduleLayout();
}

function toggleZoomPopup() {
  if (state.zoomPopupOpen) {
    closeZoomPopup();
  } else {
    openZoomPopup();
  }
}

function syncZoomPopup() {
  const pct = Math.round(state.zoomFactor * 100);
  const isZoomed = Math.abs(state.zoomFactor - 1.0) > 0.01;

  // Update big percentage label in popup
  if (els.zoomPopupPct) {
    els.zoomPopupPct.textContent = pct + '%';
    els.zoomPopupPct.classList.toggle('is-zoomed-color', isZoomed);
  }

  // Sync slider value and CSS fill gradient
  if (els.zoomSlider) {
    els.zoomSlider.value = pct;
    els.zoomSlider.setAttribute('aria-valuenow', pct);
    els.zoomSlider.setAttribute('aria-valuetext', pct + '%');
  }

  // Highlight active preset chip
  if (els.zoomPopup) {
    els.zoomPopup.querySelectorAll('.zoom-preset-btn').forEach(function (btn) {
      const bZoom = parseFloat(btn.dataset.zoom);
      btn.classList.toggle('is-active-preset', Math.abs(bZoom - state.zoomFactor) < 0.01);
    });
  }
}

// Animate the % badge in the nav bar
function animateZoomBadge() {
  const el = els.zoomPctLabel;
  if (!el) return;
  el.classList.remove('zoom-animate');
  // Force reflow so animation restarts
  void el.offsetWidth;
  el.classList.add('zoom-animate');
  if (state.zoomAnimTimer) clearTimeout(state.zoomAnimTimer);
  state.zoomAnimTimer = setTimeout(function () {
    el.classList.remove('zoom-animate');
    state.zoomAnimTimer = null;
  }, 350);
}

async function zoomIn() {
  try {
    if (typeof api.zoomIn === 'function') {
      const res = await api.zoomIn();
      if (res && Number.isFinite(Number(res.zoom))) {
        state.zoomFactor = Number(res.zoom);
        renderBrowserControls();
        animateZoomBadge();
        if (state.zoomPopupOpen) syncZoomPopup();
        return;
      }
    }
    await setZoom(getNextZoomIn(state.zoomFactor));
  } catch (err) {
    await setZoom(getNextZoomIn(state.zoomFactor));
  }
}

async function zoomOut() {
  try {
    if (typeof api.zoomOut === 'function') {
      const res = await api.zoomOut();
      if (res && Number.isFinite(Number(res.zoom))) {
        state.zoomFactor = Number(res.zoom);
        renderBrowserControls();
        animateZoomBadge();
        if (state.zoomPopupOpen) syncZoomPopup();
        return;
      }
    }
    await setZoom(getNextZoomOut(state.zoomFactor));
  } catch (err) {
    await setZoom(getNextZoomOut(state.zoomFactor));
  }
}

async function resetZoom() {
  try {
    if (typeof api.resetZoom === 'function') {
      const res = await api.resetZoom();
      if (res && Number.isFinite(Number(res.zoom))) {
        state.zoomFactor = Number(res.zoom);
        renderBrowserControls();
        animateZoomBadge();
        if (state.zoomPopupOpen) syncZoomPopup();
        return;
      }
    }
    await setZoom(1.0);
  } catch (err) {
    await setZoom(1.0);
  }
}

async function resetSitePermissions() {
  const tab = activeTab();
  if (!tab || !tab.url) return;
  try {
    for (const perm of PERM_METADATA) {
      if (typeof api.setSitePermission === 'function') {
        await api.setSitePermission(tab.url, perm.key, 'ask');
      }
    }
    notify('Reset all site permissions', 'info', 3000);
    updatePermissionIndicator(tab.url);
    await openSiteInfoModal();
  } catch (error) {
    notify('Failed to reset permissions: ' + errorMessage(error), 'error');
  }
}

function searchUrl(query) {
  const encoded = encodeURIComponent(query);
  const engines = {
    google: 'https://www.google.com/search?q=',
    bing: 'https://www.bing.com/search?q=',
    duckduckgo: 'https://duckduckgo.com/?q=',
    brave: 'https://search.brave.com/search?q='
  };
  return (engines[state.settings.searchEngine] || engines.google) + encoded;
}

function normalizeNavigationInput(rawValue) {
  const value = String(rawValue || '').trim();
  if (isNewTabUrl(value)) return 'about:blank';
  if (/^(?:[a-z]:[\\/]|\\\\|file:)/i.test(value)) return value;
  if (/^https?:/i.test(value)) {
    try { return new URL(value).href; } catch (error) { return searchUrl(value); }
  }
  const hasSpace = /\s/.test(value);
  const localAddress = /^(?:localhost|(?:\d{1,3}\.){3}\d{1,3}|\[[\da-f:.]+\])(?::\d+)?(?:[/?#]|$)/i.test(value);
  const looksLikeHost = /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/:?#]|$)/i.test(value);
  if (!hasSpace && (localAddress || looksLikeHost)) {
    const prefix = localAddress ? 'http://' : 'https://';
    try { return new URL(prefix + value).href; } catch (error) { return searchUrl(value); }
  }
  return searchUrl(value);
}

async function navigate(rawValue) {
  const url = normalizeNavigationInput(rawValue);
  closeMenu();
  try {
    await invoke('navigate', url);
    if (isNewTabUrl(url)) await refreshBrowserState();
  } catch (error) {
    notify('Could not open address: ' + errorMessage(error), 'error', 4800);
  }
}

async function newTab(url) {
  try {
    await invoke('newTab', url || 'about:blank');
    await refreshBrowserState();
    if (!url || isNewTabUrl(url)) {
      const search = $('ntp-search');
      const suggestions = $('ntp-suggestions');
      if (search) search.value = '';
      if (suggestions) {
        clearNode(suggestions);
        setHidden(suggestions, true);
      }
      window.setTimeout(function () {
        if (search) search.focus();
      }, 0);
    }
  } catch (error) {
    notify(errorMessage(error), 'error');
  }
}

function openChatGpt() {
  setSidebarPanel('chatgpt');
  $('btn-chatgpt').focus();
}

async function closeTab(id) {
  try {
    await invoke('closeTab', id);
    state.closedTabCount += 1;
    await refreshBrowserState();
    if (!state.tabs.length) {
      await newTab();
    }
  } catch (error) {
    notify('Could not close tab: ' + errorMessage(error), 'error');
  }
}

async function switchTab(id) {
  if (sameId(id, state.activeTabId)) return;
  try {
    const result = await invoke('switchTab', id);
    if (result && result.workspaceId && result.workspaceId !== state.activeWorkspaceId) {
      await refreshBrowserState();
      return;
    }
    state.activeTabId = id;
    // ── Fix Bug 1: sync zoom immediately from the IPC result so the
    //    badge shows the correct zoom for this tab before rendering.
    if (result && Number.isFinite(Number(result.zoom))) {
      state.zoomFactor = Number(result.zoom);
      // Also update the cached tab object so renderBrowserControls reads correctly.
      const cachedIdx = state.tabs.findIndex(function (t) { return sameId(t.id, id); });
      if (cachedIdx >= 0) state.tabs[cachedIdx] = Object.assign({}, state.tabs[cachedIdx], { zoom: Number(result.zoom) });
    }
    renderTabs();
    renderBrowserControls();
    animateZoomBadge();
    if (state.zoomPopupOpen) syncZoomPopup();
  } catch (error) {
    notify('Could not switch tab: ' + errorMessage(error), 'error');
  }
}

async function duplicateTab(id) {
  try {
    await invoke('duplicateTab', id);
    closeMenu();
    await refreshBrowserState();
  } catch (error) {
    notify('Could not duplicate tab: ' + errorMessage(error), 'error');
  }
}

async function togglePinnedTab(id, pinned) {
  try {
    const result = await invoke('setTabPinned', id, pinned);
    closeMenu();
    if (result) applyBrowserState(result);
    notify(pinned ? 'Tab pinned to this workspace.' : 'Tab unpinned.', 'success', 2500);
  } catch (error) {
    notify('Could not update pinned tab: ' + errorMessage(error), 'error');
  }
}

async function closeOtherWorkspaceTabs(id) {
  try {
    const result = await invoke('closeOtherTabs', id);
    closeMenu();
    if (result) applyBrowserState(result);
    notify('Other tabs in this workspace were closed.', 'success', 2500);
  } catch (error) {
    notify('Could not close other tabs: ' + errorMessage(error), 'error');
  }
}

async function reopenClosedTab() {
  try {
    const result = await invoke('reopenClosedTab');
    closeMenu();
    if (result === false) notify('No recently closed tab', 'info');
    await refreshBrowserState();
  } catch (error) {
    notify('Could not reopen tab: ' + errorMessage(error), 'error');
  }
}

async function goBack() {
  try { await invoke('goBack'); } catch (error) { notify(errorMessage(error), 'error'); }
}

async function goForward() {
  try { await invoke('goForward'); } catch (error) { notify(errorMessage(error), 'error'); }
}

async function reloadOrStop() {
  const tab = activeTab();
  try {
    if (tab && (tab.crashed || tab.status === 'crashed')) {
      const index = state.tabs.indexOf(tab);
      state.tabs[index] = { ...tab, crashed: false, loading: true };
      displayHostForTab(state.tabs[index]);
      await invoke('reload');
    } else if (tab && tab.loading) {
      await invoke('stop');
    } else {
      await invoke('reload');
    }
  } catch (error) {
    notify(errorMessage(error), 'error');
  }
}

async function toggleMute(tabId, desiredMuted) {
  try {
    let result;
    if (tabId !== undefined && tabId !== null && typeof api.muteTabById === 'function') {
      result = await api.muteTabById(tabId, desiredMuted);
    } else {
      result = await invoke('muteTab', desiredMuted);
    }
    if (result && result.success === false) throw new Error(result.error || 'Mute was not applied');
    const index = state.tabs.findIndex(function (item) { return sameId(item.id, tabId || state.activeTabId); });
    if (index >= 0) state.tabs[index] = { ...state.tabs[index], muted: desiredMuted };
    renderTabs();
    renderBrowserControls();
  } catch (error) {
    notify('Could not change audio: ' + errorMessage(error), 'error');
  }
}

async function toggleSplitScreen() {
  closeMenu(true);
  updateViewLayout();
  if (state.splitScreen) {
    try {
      await invoke('setSplitScreen', { enabled: false, secondaryTabId: null });
      state.splitScreen = false;
      state.secondaryTabId = null;
      renderBrowserControls();
    } catch (error) {
      notify('Could not close split view: ' + errorMessage(error), 'error');
    }
    return;
  }
  const otherTabs = state.tabs.filter(function (tab) {
    return !sameId(tab.id, state.activeTabId) && !isNewTabUrl(tab.url);
  });
  if (!otherTabs.length) {
    notify('Open another page before starting split view.', 'warning');
    return;
  }
  const secondary = otherTabs[0];
  try {
    await invoke('setSplitScreen', { enabled: true, secondaryTabId: secondary.id });
    state.splitScreen = true;
    state.secondaryTabId = secondary.id;
    renderBrowserControls();
    notify('Split view opened with ' + secondary.title, 'success');
  } catch (error) {
    notify('Could not open split view: ' + errorMessage(error), 'error');
  }
}

async function takeScreenshot() {
  closeMenu(true);
  updateViewLayout();
  try {
    const result = await invoke('screenshot');
    if (result && result.success === false) throw new Error(result.error || 'Screenshot failed');
    const path = result && (result.path || result.filePath);
    notify(path ? 'Screenshot saved to ' + path : 'Screenshot saved', 'success', 5000);
  } catch (error) {
    notify('Screenshot failed: ' + errorMessage(error), 'error');
  }
}

function updateZoomDisplay() {
  const pct = Math.round(state.zoomFactor * 100) + '%';
  // Legacy zoomDisplay element (menu, etc.)
  if (els.zoomDisplay) els.zoomDisplay.textContent = pct;
  // Nav-bar badge label
  if (els.zoomPctLabel) els.zoomPctLabel.textContent = pct;
  // Sync popup if open
  if (state.zoomPopupOpen) syncZoomPopup();
}

async function setZoom(factor) {
  const next = clamp(factor, 0.25, 5.0);
  try {
    const result = await invoke('setZoom', next);
    if (result && Number.isFinite(Number(result.zoom))) {
      state.zoomFactor = Number(result.zoom);
    } else {
      state.zoomFactor = next;
    }
    // Patch the cached tab so renderBrowserControls never reads stale tab.zoom.
    const cachedIdx = state.tabs.findIndex(function (t) { return sameId(t.id, state.activeTabId); });
    if (cachedIdx >= 0) {
      state.tabs[cachedIdx] = Object.assign({}, state.tabs[cachedIdx], { zoom: state.zoomFactor });
    }
    renderBrowserControls();
    animateZoomBadge();
    if (state.zoomPopupOpen) syncZoomPopup();
  } catch (error) {
    notify('Could not change zoom: ' + errorMessage(error), 'error');
  }
}

function openFindBar(details) {
  const targetId = details && details.tabId !== undefined ? details.tabId : state.activeTabId;
  const tab = state.tabs.find(function (item) { return sameId(item.id, targetId); });
  if (!tab || isNewTabUrl(tab.url)) return;
  if (state.findOpen && !sameId(state.findTabId, tab.id)) {
    invokeOptional('stopFind', state.findTabId).catch(function () {});
    els.findResults.textContent = '0/0';
  }
  state.findTabId = tab.id;
  state.findOpen = true;
  document.body.classList.add('find-open');
  setHidden(els.findBar, false);
  els.findInput.focus();
  els.findInput.select();
  scheduleLayout();
}

async function closeFindBar() {
  const targetId = state.findTabId;
  state.findOpen = false;
  state.findTabId = null;
  document.body.classList.remove('find-open');
  setHidden(els.findBar, true);
  els.findResults.textContent = '0/0';
  els.findInput.value = '';
  try { await invokeOptional('stopFind', targetId); } catch (error) {}
  scheduleLayout();
}

async function findInPage(forward, continueSearch) {
  const query = els.findInput.value.trim();
  if (!query) {
    els.findResults.textContent = '0/0';
    try { await invokeOptional('stopFind', state.findTabId); } catch (error) {}
    return;
  }
  try {
    await invoke('findInPage', query, {
      tabId: state.findTabId,
      forward: forward !== false,
      // Electron calls a new search session "findNext"; Enter continues it.
      findNext: continueSearch === false,
      matchCase: false
    });
  } catch (error) {
    els.findResults.textContent = 'Unavailable';
  }
}

function handleFindResult(result) {
  const details = result || {};
  if (!state.findOpen || (details.tabId !== undefined && !sameId(details.tabId, state.findTabId))) return;
  const matches = Number(details.matches || details.totalMatches || 0);
  const active = Number(details.activeMatchOrdinal || details.activeMatch || 0);
  els.findResults.textContent = matches ? active + '/' + matches : 'No results';
}

function currentPageUrl() {
  const tab = activeTab();
  return tab && !isNewTabUrl(tab.url) ? tab.url : '';
}

function updateBookmarkButton() {
  const url = currentPageUrl();
  const bookmarked = Boolean(url && state.bookmarks.some(function (bookmark) { return bookmark.url === url; }));
  els.bookmarkButton.disabled = !url;
  els.bookmarkButton.setAttribute('aria-pressed', bookmarked ? 'true' : 'false');
  els.bookmarkButton.setAttribute('aria-label', bookmarked ? 'Remove bookmark' : 'Bookmark this page');
  const path = $('bookmark-star-path');
  if (path) path.setAttribute('fill', bookmarked ? 'currentColor' : 'none');
}

async function loadBookmarks() {
  try {
    const bookmarks = await invokeFirst(['getBookmarks']);
    state.bookmarks = Array.isArray(bookmarks) ? bookmarks : [];
  } catch (error) {
    state.bookmarks = [];
  }
  renderBookmarks();
}

async function saveBookmarks() {
  await invokeFirst(['saveBookmarks'], state.bookmarks);
}

function renderBookmarks() {
  clearNode(els.bookmarksGrid);
  state.bookmarks.slice(0, 12).forEach(function (bookmark, index) {
    const row = createElement('div', 'bookmark-row');
    const openButton = createElement('button', 'row-main-button');
    openButton.type = 'button';
    openButton.setAttribute('aria-label', 'Open ' + (bookmark.title || bookmark.url));
    const icon = createElement('span', 'row-icon', '★');
    icon.setAttribute('aria-hidden', 'true');
    const copy = createElement('span', 'row-copy');
    copy.append(
      createElement('span', 'row-title', bookmark.title || bookmark.url),
      createElement('span', 'row-meta', bookmark.url)
    );
    openButton.append(icon, copy);
    openButton.addEventListener('click', function () { navigate(bookmark.url); });
    const removeButton = createElement('button', 'row-action', '✕');
    removeButton.type = 'button';
    removeButton.setAttribute('aria-label', 'Remove ' + (bookmark.title || 'bookmark'));
    removeButton.addEventListener('click', async function () {
      state.bookmarks = state.bookmarks.filter(function (b) { return b.url !== bookmark.url; });
      try { await saveBookmarks(); } catch (error) { notify(errorMessage(error), 'error'); }
      renderBookmarks();
      updateBookmarkButton();
    });
    row.append(openButton, removeButton);
    els.bookmarksGrid.appendChild(row);
  });
  setHidden(els.bookmarksEmpty, state.bookmarks.length > 0);
  updateBookmarkButton();
}

async function toggleBookmark() {
  const tab = activeTab();
  if (!tab || isNewTabUrl(tab.url)) return;
  const index = state.bookmarks.findIndex(function (bookmark) { return bookmark.url === tab.url; });
  if (index >= 0) {
    state.bookmarks.splice(index, 1);
    notify('Bookmark removed', 'info');
  } else {
    state.bookmarks.unshift({
      id: String(Date.now()),
      title: tab.title || tab.url,
      url: tab.url,
      createdAt: Date.now()
    });
    notify('Page bookmarked', 'success');
  }
  try {
    await saveBookmarks();
    renderBookmarks();
  } catch (error) {
    notify('Could not save bookmarks: ' + errorMessage(error), 'error');
  }
}

async function clearBookmarks() {
  if (!state.bookmarks.length) return;
  if (!window.confirm('Remove all bookmarks? This cannot be undone.')) return;
  const previous = state.bookmarks.slice();
  state.bookmarks = [];
  try {
    await saveBookmarks();
    renderBookmarks();
    notify('Bookmarks cleared', 'success');
  } catch (error) {
    state.bookmarks = previous;
    renderBookmarks();
    notify(errorMessage(error), 'error');
  }
}

function isReadingListUrl(url) {
  try {
    const parsed = new URL(String(url || ''));
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && !parsed.username && !parsed.password;
  } catch (error) {
    return false;
  }
}

function readingItemById(id) {
  return state.readingList.find(function (item) { return sameId(item.id, id); }) || null;
}

function readingItemForUrl(url) {
  return state.readingList.find(function (item) { return item.url === url; }) || null;
}

function unreadReadingCount() {
  return state.readingList.reduce(function (count, item) { return count + (item.read ? 0 : 1); }, 0);
}

function readingHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '') || 'Saved page';
  } catch (error) {
    return 'Saved page';
  }
}

function updateReadingListControls() {
  const tab = activeTab();
  const url = tab && isReadingListUrl(tab.url) ? tab.url : '';
  const existing = url ? readingItemForUrl(url) : null;
  if (els.readingSaveButton) {
    els.readingSaveButton.disabled = !url || state.isPrivate;
    els.readingSaveButton.setAttribute('aria-pressed', existing ? 'true' : 'false');
    els.readingSaveButton.setAttribute('aria-label', existing ? 'Remove from Reading List' : 'Save to Reading List');
    els.readingSaveButton.title = state.isPrivate
      ? 'Reading List is unavailable in private windows'
      : existing ? 'Remove from Reading List' : 'Save to Reading List';
  }
  const unread = state.isPrivate ? 0 : unreadReadingCount();
  const badgeText = unread > 99 ? '99+' : String(unread);
  if (els.readingRailBadge) {
    els.readingRailBadge.textContent = badgeText;
    els.readingRailBadge.setAttribute('aria-label', unread + ' unread Reading List ' + (unread === 1 ? 'page' : 'pages'));
    setHidden(els.readingRailBadge, unread === 0);
  }
  if (els.readingBadge) {
    els.readingBadge.textContent = badgeText;
    setHidden(els.readingBadge, unread === 0);
  }
  if (els.readingRailButton) {
    const selected = state.drawerOpen && drawerPanelVisible('reading');
    els.readingRailButton.classList.toggle('active', selected);
    els.readingRailButton.setAttribute('aria-expanded', String(selected));
    els.readingRailButton.setAttribute('aria-label', 'Reading List, ' + unread + ' unread ' + (unread === 1 ? 'page' : 'pages'));
  }
  const saveCurrent = $('btn-save-current-reading');
  if (saveCurrent) {
    saveCurrent.textContent = existing ? 'Remove current page' : 'Save current page';
    saveCurrent.disabled = !url || state.isPrivate;
  }
  const clearRead = $('btn-clear-read-pages');
  if (clearRead) clearRead.disabled = state.isPrivate || !state.readingList.some(function (item) { return item.read; });
  setHidden(els.readingPrivateNote, !state.isPrivate);
  if (els.readingSummary) {
    els.readingSummary.textContent = state.isPrivate
      ? 'Private window'
      : unread + ' unread · ' + (state.readingList.length - unread) + ' read';
  }
}

async function loadReadingList() {
  try {
    const items = await invokeFirst(['getReadingList']);
    state.readingList = Array.isArray(items) ? items : [];
  } catch (error) {
    state.readingList = [];
    notify('Could not load Reading List: ' + errorMessage(error), 'error');
  }
  renderReadingList();
}

async function saveReadingList() {
  const saved = await invokeFirst(['saveReadingList'], state.readingList);
  if (Array.isArray(saved)) state.readingList = saved;
}

async function commitReadingList(previous, failureMessage) {
  try {
    await saveReadingList();
    renderReadingList();
    return true;
  } catch (error) {
    state.readingList = previous;
    renderReadingList();
    notify(failureMessage + ': ' + errorMessage(error), 'error');
    return false;
  }
}

async function toggleReadingItem() {
  const tab = activeTab();
  if (!tab || !isReadingListUrl(tab.url) || state.isPrivate) return;
  const previous = state.readingList.slice();
  const existing = readingItemForUrl(tab.url);
  if (existing) {
    state.readingList = state.readingList.filter(function (item) { return item.id !== existing.id; });
  } else {
    state.readingList.unshift({
      id: 'reading-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
      title: formatTabTitle(tab),
      url: tab.url,
      createdAt: Date.now(),
      read: false,
      readAt: null,
    });
  }
  renderReadingList();
  const saved = await commitReadingList(previous, 'Could not update Reading List');
  if (saved) notify(existing ? 'Removed from Reading List' : 'Saved to Reading List', existing ? 'info' : 'success');
}

async function toggleReadingItemRead(id) {
  const item = readingItemById(id);
  if (!item || state.isPrivate) return;
  const previous = state.readingList.slice();
  const read = !item.read;
  state.readingList = state.readingList.map(function (candidate) {
    return candidate.id === item.id
      ? Object.assign({}, candidate, { read, readAt: read ? Date.now() : null })
      : candidate;
  });
  renderReadingList();
  await commitReadingList(previous, 'Could not update this page');
}

async function removeReadingItem(id) {
  const item = readingItemById(id);
  if (!item || state.isPrivate) return;
  const previous = state.readingList.slice();
  state.readingList = state.readingList.filter(function (candidate) { return candidate.id !== item.id; });
  renderReadingList();
  const saved = await commitReadingList(previous, 'Could not remove this page');
  if (saved) notify('Page removed from Reading List', 'info');
}

async function openReadingItem(id) {
  const item = readingItemById(id);
  if (!item) return;
  if (!item.read && !state.isPrivate) {
    const previous = state.readingList.slice();
    state.readingList = state.readingList.map(function (candidate) {
      return candidate.id === item.id
        ? Object.assign({}, candidate, { read: true, readAt: Date.now() })
        : candidate;
    });
    renderReadingList();
    await commitReadingList(previous, 'Opened the page, but could not update its read state');
  }
  closeDrawer(false);
  await navigate(item.url);
}

function createReadingRow(item, preview) {
  const row = createElement('article', preview ? 'reading-preview-card' : 'reading-item');
  row.dataset.read = String(Boolean(item.read));
  const openButton = createElement('button', preview ? 'reading-preview-open' : 'reading-item-open');
  openButton.type = 'button';
  openButton.setAttribute('aria-label', 'Read ' + item.title);
  const host = readingHost(item.url);
  const initial = host.match(/[a-z]/i);
  const icon = createElement('span', 'reading-item-icon', initial ? initial[0].toUpperCase() : '');
  if (!initial) {
    icon.classList.add('reading-item-icon-glyph');
    icon.appendChild(createBookmarkGlyph());
  }
  icon.setAttribute('aria-hidden', 'true');
  const copy = createElement('span', 'reading-item-copy');
  copy.append(
    createElement('span', 'reading-item-title', item.title),
    createElement('span', 'reading-item-meta', readingHost(item.url) + (item.createdAt ? ' · ' + formatDateTime(item.createdAt) : ''))
  );
  openButton.append(icon, copy);
  openButton.addEventListener('click', function () { openReadingItem(item.id); });
  row.appendChild(openButton);

  if (!preview) {
    const actions = createElement('div', 'reading-item-actions');
    const readButton = createElement('button', 'reading-read-button', item.read ? 'Mark unread' : 'Mark read');
    readButton.type = 'button';
    readButton.setAttribute('aria-label', (item.read ? 'Mark ' : 'Mark ') + item.title + (item.read ? ' as unread' : ' as read'));
    readButton.addEventListener('click', function () { toggleReadingItemRead(item.id); });
    const removeButton = createElement('button', 'row-action', '✕');
    removeButton.type = 'button';
    removeButton.setAttribute('aria-label', 'Remove ' + item.title + ' from Reading List');
    removeButton.title = 'Remove from Reading List';
    removeButton.addEventListener('click', function () { removeReadingItem(item.id); });
    actions.append(readButton, removeButton);
    row.appendChild(actions);
  } else {
    const status = createElement('span', 'reading-preview-status', 'Read now');
    status.setAttribute('aria-hidden', 'true');
    row.appendChild(status);
  }
  return row;
}

function renderReadingPreview() {
  clearNode(els.readingPreviewList);
  const unread = state.isPrivate ? [] : state.readingList.filter(function (item) { return !item.read; });
  setHidden(els.readingPreviewSection, unread.length === 0);
  unread.slice(0, 3).forEach(function (item) {
    els.readingPreviewList.appendChild(createReadingRow(item, true));
  });
}

function filteredReadingItems() {
  const query = state.readingQuery.trim().toLowerCase();
  return state.readingList.filter(function (item) {
    if (state.readingFilter === 'unread' && item.read) return false;
    if (state.readingFilter === 'read' && !item.read) return false;
    if (!query) return true;
    return item.title.toLowerCase().includes(query) || item.url.toLowerCase().includes(query);
  });
}

function renderReadingList() {
  clearNode(els.readingList);
  const items = state.isPrivate ? [] : filteredReadingItems();
  items.forEach(function (item) {
    els.readingList.appendChild(createReadingRow(item, false));
  });
  let emptyMessage = 'No saved pages match your search.';
  if (!state.readingQuery) {
    if (!state.readingList.length) emptyMessage = 'Your Reading List is empty. Save the current page to read it later.';
    else if (state.readingFilter === 'unread') emptyMessage = 'You’re all caught up. Nice work.';
    else if (state.readingFilter === 'read') emptyMessage = 'Pages you open from your Reading List will appear here.';
  }
  els.readingEmpty.textContent = emptyMessage;
  setHidden(els.readingEmpty, state.isPrivate || items.length > 0);
  setHidden(els.readingList, state.isPrivate);
  renderReadingPreview();
  updateReadingListControls();
}

function openReadingList() {
  closeMenu(false);
  openDrawer('reading');
  window.setTimeout(function () {
    if (els.readingSearch && !state.isPrivate) els.readingSearch.focus();
  }, 0);
}

async function clearReadPages() {
  const previous = state.readingList.slice();
  if (state.isPrivate || !previous.some(function (item) { return item.read; })) return;
  if (!window.confirm('Remove all read pages from your Reading List?')) return;
  state.readingList = previous.filter(function (item) { return !item.read; });
  renderReadingList();
  const saved = await commitReadingList(previous, 'Could not clear read pages');
  if (saved) notify('Read pages cleared', 'success');
}

function updateNewTabContext() {
  const dateLabel = $('ntp-date');
  if (dateLabel) {
    dateLabel.textContent = new Intl.DateTimeFormat(undefined, {
      weekday: 'long', month: 'long', day: 'numeric'
    }).format(new Date());
  }
}

function historyTimestamp(item) {
  return Number(item.timestamp || item.lastVisitTime || item.visitedAt || item.date || 0);
}

function historyTitle(item) {
  return String(item.title || item.domain || item.url || 'Untitled page');
}

function historyUrl(item) {
  return String(item.url || '');
}

let historyDirty = true;
let historyRequest = 0;
let historyRefreshTimer = 0;

function historyVisible() {
  return !els.newTabPage.hidden || drawerPanelVisible('history');
}

function scheduleHistoryRefresh() {
  if (!historyDirty || historyRefreshTimer || !historyVisible()) return;
  historyRefreshTimer = window.setTimeout(function () {
    historyRefreshTimer = 0;
    if (historyVisible()) loadHistory();
  }, 150);
}

function invalidateHistory() {
  historyDirty = true;
  scheduleHistoryRefresh();
}

async function loadHistory() {
  window.clearTimeout(historyRefreshTimer);
  historyRefreshTimer = 0;
  historyDirty = false;
  const request = ++historyRequest;
  let history;
  try {
    if (typeof api.getHistory === 'function') {
      history = await api.getHistory({ range: state.historyRange, query: state.historyQuery });
    } else if (typeof api.getActivityRecords === 'function') {
      history = await api.getActivityRecords(state.historyRange === 'all' ? 'year' : state.historyRange);
    }
  } catch (error) {
    history = [];
  }
  if (request !== historyRequest) return;
  state.history = Array.isArray(history) ? history.slice().sort(function (a, b) {
    return historyTimestamp(b) - historyTimestamp(a);
  }) : [];
  renderHistory();
  renderRecentHistory();
}

function clearLoadedHistory() {
  historyRequest += 1;
  window.clearTimeout(historyRefreshTimer);
  historyRefreshTimer = 0;
  historyDirty = false;
  state.history = [];
  renderHistory();
  renderRecentHistory();
}

function filteredHistory() {
  const query = state.historyQuery.trim().toLowerCase();
  if (!query) return state.history;
  return state.history.filter(function (item) {
    return historyTitle(item).toLowerCase().includes(query) || historyUrl(item).toLowerCase().includes(query);
  });
}

const historyDateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function formatDateTime(value) {
  const date = new Date(Number(value) || value || Date.now());
  if (Number.isNaN(date.getTime())) return '';
  return historyDateFormatter.format(date);
}

function renderHistory() {
  if (!drawerPanelVisible('history')) return;
  const history = filteredHistory();
  const rows = document.createDocumentFragment();
  history.slice(0, 200).forEach(function (item) {
    const button = createElement('button', 'data-item history-button');
    button.type = 'button';
    const main = createElement('span', 'data-item-main');
    main.append(
      createElement('span', 'data-item-title', historyTitle(item)),
      createElement('span', 'data-item-meta', historyUrl(item) + (historyTimestamp(item) ? ' • ' + formatDateTime(historyTimestamp(item)) : ''))
    );
    button.appendChild(main);
    button.addEventListener('click', function () {
      const url = historyUrl(item);
      if (url) navigate(url);
    });
    rows.appendChild(button);
  });
  els.historyList.replaceChildren(rows);
  setHidden(els.historyEmpty, history.length > 0);
}

function renderRecentHistory() {
  clearNode(els.recentList);
  state.history.slice(0, 5).forEach(function (item) {
    const button = createElement('button', 'recent-row');
    button.type = 'button';
    const icon = createElement('span', 'row-icon', '↗');
    icon.setAttribute('aria-hidden', 'true');
    const copy = createElement('span', 'row-copy');
    copy.append(
      createElement('span', 'row-title', historyTitle(item)),
      createElement('span', 'row-meta', historyUrl(item))
    );
    button.append(icon, copy);
    button.addEventListener('click', function () {
      const url = historyUrl(item);
      if (url) navigate(url);
    });
    els.recentList.appendChild(button);
  });
  setHidden(els.recentEmpty, state.history.length > 0);
}

async function clearHistory() {
  if (!window.confirm('Clear browsing history? This cannot be undone.')) return;
  try {
    if (typeof api.clearHistory === 'function') await api.clearHistory();
    else await invokeFirst(['clearActivityRecords']);
    clearLoadedHistory();
    notify('Browsing history cleared', 'success');
  } catch (error) {
    notify('Could not clear history: ' + errorMessage(error), 'error');
  }
}

async function loadTasks() {
  try {
    const tasks = await invokeFirst(['getPendingTasks', 'getTasks']);
    state.tasks = Array.isArray(tasks) ? tasks : [];
  } catch (error) {
    state.tasks = [];
  }
  renderTasks();
}

async function saveTasks() {
  if (typeof api.savePendingTasks === 'function') return api.savePendingTasks(state.tasks);
  return invokeFirst(['savePendingTasks', 'saveTasks'], state.tasks);
}

function taskText(task) {
  return String(task.text || task.title || '');
}

function renderTasks() {
  clearNode(els.taskList);
  const pendingCount = state.tasks.filter(function (task) { return !task.done; }).length;
  els.taskBadge.textContent = String(pendingCount);
  els.taskSummary.textContent = pendingCount + (pendingCount === 1 ? ' open task' : ' open tasks');
  state.tasks.forEach(function (task, index) {
    const item = createElement('div', 'data-item');
    item.classList.toggle('done', Boolean(task.done));
    const checkbox = createElement('input', 'task-check');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(task.done);
    checkbox.setAttribute('aria-label', (task.done ? 'Mark incomplete: ' : 'Mark complete: ') + taskText(task));
    checkbox.addEventListener('change', async function () {
      state.tasks[index].done = checkbox.checked;
      try { await saveTasks(); } catch (error) { notify(errorMessage(error), 'error'); }
      renderTasks();
    });
    const main = createElement('div', 'data-item-main');
    main.append(
      createElement('p', 'data-item-title', taskText(task)),
      createElement('p', 'data-item-meta', task.sourceTitle || task.sourceUrl || task.date || '')
    );
    const remove = createElement('button', 'row-action', '✕');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Delete task: ' + taskText(task));
    remove.addEventListener('click', async function () {
      state.tasks = state.tasks.filter(function (t) { return t.id !== task.id; });
      try { await saveTasks(); } catch (error) { notify(errorMessage(error), 'error'); }
      renderTasks();
    });
    item.append(checkbox, main, remove);
    els.taskList.appendChild(item);
  });
  setHidden(els.tasksEmpty, state.tasks.length > 0);
}

async function addTask(textValue, source) {
  const text = String(textValue || '').trim();
  if (!text) return;
  state.tasks.unshift({
    id: String(Date.now()),
    text: text,
    done: false,
    createdAt: Date.now(),
    date: new Date().toLocaleDateString(),
    sourceUrl: source && source.url ? source.url : '',
    sourceTitle: source && source.title ? source.title : ''
  });
  try {
    await saveTasks();
    renderTasks();
    notify('Task added', 'success');
  } catch (error) {
    state.tasks.shift();
    renderTasks();
    notify('Could not save task: ' + errorMessage(error), 'error');
  }
}

function downloadId(item) {
  return item && (item.id || item.guid || item.url || item.filePath || item.filename);
}

function normalizeDownload(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const item = source.download && typeof source.download === 'object'
    ? source.download
    : source.item && typeof source.item === 'object'
      ? source.item
      : source;
  const total = Number(item.totalBytes || item.total || 0);
  const received = Number(item.receivedBytes || item.received || 0);
  let percent = Number(item.percent || item.progress || 0);
  if (percent <= 1 && percent > 0) percent *= 100;
  if (!percent && total > 0) percent = received / total * 100;
  return Object.assign({}, item, {
    id: downloadId(item),
    filename: String(item.filename || item.fileName || item.name || 'Download'),
    state: String(item.state || item.status || 'progressing'),
    percent: clamp(percent, 0, 100),
    filePath: item.filePath || item.savePath || item.path || '',
    extension: String(item.extension || '').toLowerCase(),
    sourceHost: String(item.sourceHost || ''),
    speedBytesPerSecond: Number(item.speedBytesPerSecond || 0),
    etaSeconds: Number.isFinite(Number(item.etaSeconds)) ? Number(item.etaSeconds) : null,
    exists: item.exists !== false
  });
}

async function loadDownloads() {
  try {
    const downloads = await invokeFirst(['getDownloads']);
    state.downloads = Array.isArray(downloads) ? downloads.map(normalizeDownload) : [];
  } catch (error) {
    state.downloads = [];
  }
  renderDownloads();
}

function upsertDownload(raw, openPopout) {
  const next = normalizeDownload(raw);
  const index = state.downloads.findIndex(function (item) { return sameId(downloadId(item), next.id); });
  if (index >= 0) state.downloads[index] = Object.assign({}, state.downloads[index], next);
  else state.downloads.unshift(next);
  if (openPopout) {
    state.dismissedDownloads.delete(String(next.id));
    setDownloadPopoutOpen(true);
  }
  renderDownloads(!openPopout);
}

function isDownloadActive(item) {
  return ['progressing', 'downloading', 'paused'].includes(String(item.state).toLowerCase());
}

function isDownloadDone(item) {
  return ['completed', 'complete', 'done'].includes(String(item.state).toLowerCase());
}

function isDownloadStopped(item) {
  return !isDownloadActive(item) && !isDownloadDone(item);
}

function formatByteSize(value) {
  const bytes = Math.max(0, Number(value) || 0);
  if (!bytes) return '';
  if (bytes < 1024) return Math.round(bytes) + ' B';
  const units = ['KB', 'MB', 'GB', 'TB'];
  let size = bytes / 1024;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return (size >= 10 ? size.toFixed(0) : size.toFixed(1)) + ' ' + units[unit];
}

function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  if (!total) return '';
  if (total < 60) return total + 's';
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  if (minutes < 60) return minutes + 'm' + (rest ? ' ' + rest + 's' : '');
  const hours = Math.floor(minutes / 60);
  const remMinutes = minutes % 60;
  return hours + 'h' + (remMinutes ? ' ' + remMinutes + 'm' : '');
}

function downloadExtension(item) {
  const fromRecord = String(item.extension || '').toLowerCase().replace(/^\./, '');
  if (fromRecord) return fromRecord;
  const name = String(item.filename || '');
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : '';
}

function downloadIcon(item) {
  const ext = downloadExtension(item);
  if (ext === 'pdf') return 'PDF';
  if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') return 'XLS';
  if (ext === 'json') return '{}';
  if (ext === 'zip' || ext === 'rar' || ext === '7z') return 'ZIP';
  if (ext === 'exe' || ext === 'msi') return 'EXE';
  if (ext === 'doc' || ext === 'docx') return 'DOC';
  if (ext === 'ppt' || ext === 'pptx') return 'PPT';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return 'IMG';
  if (['mp4', 'mkv', 'avi', 'mov'].includes(ext)) return 'VID';
  if (['mp3', 'wav', 'flac', 'm4a'].includes(ext)) return 'AUD';
  return isDownloadDone(item) ? 'OK' : (isDownloadActive(item) ? 'DL' : 'ERR');
}

function downloadStateText(item) {
  if (isDownloadDone(item)) return item.exists === false ? 'File missing' : 'Downloaded';
  if (isDownloadActive(item)) return item.paused ? 'Paused' : 'Downloading';
  const stateText = String(item.state || 'Stopped').replace(/[-_]+/g, ' ');
  return stateText.charAt(0).toUpperCase() + stateText.slice(1);
}

function isDangerousDownload(item) {
  return ['exe', 'msi', 'bat', 'cmd', 'ps1', 'vbs', 'js', 'jar', 'scr'].includes(downloadExtension(item));
}


function downloadMetaText(item) {
  if (isDownloadDone(item)) {
    const size = formatByteSize(item.totalBytes || item.receivedBytes);
    return downloadStateText(item) + (size ? ' - ' + size : '');
  }
  if (isDownloadActive(item)) {
    const prefix = item.paused ? 'Paused' : 'Downloading ' + Math.round(item.percent) + '%';
    const received = formatByteSize(item.receivedBytes);
    const total = formatByteSize(item.totalBytes);
    const speed = item.speedBytesPerSecond ? formatByteSize(item.speedBytesPerSecond) + '/s' : '';
    const eta = item.etaSeconds ? formatDuration(item.etaSeconds) + ' left' : '';
    return [prefix, received ? received + (total ? ' of ' + total : '') : '', speed, eta].filter(Boolean).join(' - ');
  }
  const stoppedMessage = item.error ? String(item.error) : downloadStateText(item);
  return item.canRetry === false && item.retryUnavailableReason
    ? stoppedMessage + '. ' + item.retryUnavailableReason
    : stoppedMessage;
}

function downloadSourceText(item) {
  if (item.sourceHost) return item.sourceHost;
  if (!item.url) return '';
  try {
    return new URL(String(item.url).replace(/^blob:/, '')).hostname;
  } catch (error) {
    return '';
  }
}

function createDownloadAction(label, className, handler, title) {
  const button = createElement('button', className || '', label);
  button.type = 'button';
  if (title) button.title = title;
  button.addEventListener('click', handler);
  return button;
}

function appendDownloadActions(actions, item, compact) {
  if (isDownloadDone(item)) {
    const openBtn = createDownloadAction('Open', compact ? 'download-mini-primary' : 'dl-btn-open', function () {
      runDownloadAction(['openDownload', 'showDownload'], item);
    }, item.exists === false ? 'File missing from disk' : 'Open downloaded file');
    if (item.exists === false) {
      openBtn.disabled = true;
      openBtn.classList.add('download-mini-missing');
    }
    actions.append(
      openBtn,
      createDownloadAction(compact ? 'Folder' : 'Show in folder', compact ? 'download-mini-secondary' : '', function () {
        runDownloadAction(['showDownloadInFolder', 'showItemInFolder'], item);
      }, 'Show file in folder')
    );
  } else if (isDownloadActive(item)) {
    actions.append(
      createDownloadAction(item.paused ? 'Resume' : 'Pause', '', function () {
        performDownloadAction(item, item.paused ? 'resume' : 'pause', item.paused ? ['resumeDownload'] : ['pauseDownload']);
      }),
      createDownloadAction('Cancel', compact ? 'download-mini-cancel' : 'dl-btn-cancel', function () {
        performDownloadAction(item, 'cancel', ['cancelDownload']);
      })
    );
  } else {
    const retryButton = createDownloadAction('Retry', '', function () {
      performDownloadAction(item, 'retry', ['retryDownload']);
    }, item.retryUnavailableReason || 'Retry download');
    retryButton.disabled = item.canRetry === false;
    actions.appendChild(retryButton);
  }
  actions.appendChild(createDownloadAction(compact ? 'Link' : 'Copy link', compact ? 'download-mini-secondary' : '', function () {
    copyDownloadLink(item);
  }));
  if (!isDownloadActive(item)) {
    actions.appendChild(createDownloadAction('Remove', compact ? 'download-mini-secondary' : 'dl-btn-remove', function () {
      performDownloadAction(item, 'remove', ['removeDownload']);
    }));
  }
}

function setDownloadPopoutOpen(open) {
  state.downloadPopoutOpen = Boolean(open);
  document.body.classList.toggle('download-popout-open', state.downloadPopoutOpen);
  setHidden(els.downloadPopout, !state.downloadPopoutOpen);
  els.downloadPopout.setAttribute('aria-hidden', state.downloadPopoutOpen ? 'false' : 'true');
  if (els.downloadPopoutButton) {
    els.downloadPopoutButton.setAttribute('aria-expanded', state.downloadPopoutOpen ? 'true' : 'false');
  }
  if (state.downloadPopoutOpen) renderDownloadPopout();
  scheduleLayout();
}


function renderDownloadPopout() {
  clearNode(els.downloadPopoutList);
  const activeCount = state.downloads.filter(isDownloadActive).length;
  const stoppedCount = state.downloads.filter(isDownloadStopped).length;
  const completedCount = state.downloads.filter(isDownloadDone).length;
  els.downloadPopoutBadge.textContent = String(activeCount);
  setHidden(els.downloadPopoutBadge, activeCount === 0);
  setHidden(els.downloadPopoutTools, state.downloads.length === 0);

  // Update summary info-bar
  if (activeCount) {
    els.downloadPopoutSummary.textContent =
      activeCount + ' active — ' + completedCount + ' finished' +
      (stoppedCount ? ' — ' + stoppedCount + ' need attention' : '') + '.';
  } else if (state.downloads.length) {
    els.downloadPopoutSummary.textContent = state.downloads.length + ' recent download' + (state.downloads.length === 1 ? '' : 's') + ' — closing this panel will not delete files.';
  } else {
    els.downloadPopoutSummary.textContent = 'Your files will appear here.';
  }

  const visible = state.downloads.filter(function (item) {
    return !state.dismissedDownloads.has(String(downloadId(item)));
  }).slice(0, 30);

  if (!visible.length) {
    const empty = createElement('p', 'download-mini-empty', state.downloads.length
      ? 'Recent items are hidden. View all downloads to see them.'
      : 'No downloads yet.');
    els.downloadPopoutList.appendChild(empty);
    return;
  }

  visible.forEach(function (item) {
    const row = createElement('article', 'download-mini-item');
    const dlState = isDownloadDone(item) ? 'completed' : (isDownloadActive(item) ? 'active' : 'stopped');
    row.dataset.state = dlState;
    row.dataset.danger = isDangerousDownload(item) ? 'true' : 'false';
    row.dataset.missing = (item.exists === false) ? 'true' : 'false';

    // File type badge with data-ext for CSS colour-coding
    const ext = downloadExtension(item);
    const icon = createElement('span', 'download-mini-icon', downloadIcon(item));
    icon.setAttribute('aria-hidden', 'true');
    icon.dataset.ext = ext;

    // File details
    const copy = createElement('div', 'download-mini-copy');
    const titleEl = createElement('p', 'download-mini-title', item.filename || 'Unknown file');
    titleEl.title = titleEl.textContent;
    const metaEl = createElement('p', 'download-mini-meta', downloadMetaText(item));
    const source = downloadSourceText(item);
    if (source) metaEl.title = source;
    copy.append(titleEl, metaEl);

    // Per-card dismiss (×) button
    const dismiss = createElement('button', 'download-mini-dismiss', '×');
    dismiss.type = 'button';
    dismiss.setAttribute('aria-label', 'Hide ' + item.filename + ' from this panel; download continues');
    dismiss.title = 'Hide — download continues';
    dismiss.addEventListener('click', function () {
      state.dismissedDownloads.add(String(downloadId(item)));
      renderDownloadPopout();
    });

    row.append(icon, copy, dismiss);

    // Dangerous file warning chip
    if (isDangerousDownload(item)) {
      const warn = createElement('p', 'download-warning', '⚠️ Executable file — open only if you trust the source.');
      row.appendChild(warn);
    }

    // Progress bar for active downloads
    if (isDownloadActive(item)) {
      const progress = createElement('progress', 'download-mini-progress');
      progress.max = 100;
      progress.value = item.percent || 0;
      progress.textContent = Math.round(item.percent || 0) + '%';
      row.appendChild(progress);
    }

    // Action buttons row
    const actions = createElement('div', 'download-mini-actions');
    appendDownloadActions(actions, item, true);
    row.appendChild(actions);

    els.downloadPopoutList.appendChild(row);
  });

  if (state.downloads.length > visible.length) {
    els.downloadPopoutList.appendChild(
      createElement('p', 'download-mini-more',
        (state.downloads.length - visible.length) + ' more in the full downloads view.')
    );
  }
}

async function runDownloadAction(names, item) {
  try {
    const result = await invokeFirst(names, downloadId(item));
    if (result === undefined) throw new Error('Download action unavailable');
    await loadDownloads();
  } catch (error) {
    notify(errorMessage(error), 'error');
  }
}

async function copyDownloadLink(item) {
  try {
    if (typeof api.copyDownloadUrl === 'function') {
      await api.copyDownloadUrl(downloadId(item));
    } else if (navigator.clipboard && item.url) {
      await navigator.clipboard.writeText(item.url);
    } else {
      throw new Error('Copy link unavailable');
    }
    notify('Download link copied', 'success', 2200);
  } catch (error) {
    notify('Could not copy link: ' + errorMessage(error), 'error');
  }
}

async function performDownloadAction(item, action, aliases) {
  try {
    let result;
    if (typeof api.downloadAction === 'function') {
      result = await api.downloadAction(downloadId(item), action);
    } else {
      result = await invokeFirst(aliases || [], downloadId(item));
    }
    if (result && result.success === false) throw new Error(result.error || 'Download action failed');
    await loadDownloads();
  } catch (error) {
    notify(errorMessage(error), 'error');
  }
}


function renderDownloads(refreshPopout = true) {
  const activeCount = state.downloads.filter(isDownloadActive).length;
  els.downloadBadge.textContent = String(activeCount);
  setHidden(els.downloadBadge, activeCount === 0);
  if (refreshPopout && state.downloadPopoutOpen) renderDownloadPopout();
  if (!drawerPanelVisible('downloads')) return;

  const completedCount = state.downloads.filter(isDownloadDone).length;
  const stoppedCount = state.downloads.filter(isDownloadStopped).length;
  const totalBytes = state.downloads.reduce(function (sum, item) {
    return sum + (Number(item.totalBytes || item.receivedBytes) || 0);
  }, 0);
  els.downloadsSummary.textContent = state.downloads.length
    ? activeCount + ' active - ' + completedCount + ' finished - ' + stoppedCount + ' stopped - ' + formatByteSize(totalBytes)
    : 'No downloads';

  const rows = document.createDocumentFragment();
  state.downloads.forEach(function (item) {
    const ext = downloadExtension(item);
    const dlState = isDownloadDone(item) ? 'completed' : (isDownloadActive(item) ? String(item.state || 'progressing').toLowerCase() : 'interrupted');
    const row = createElement('div', 'data-item download-data-item');
    row.dataset.dlState = dlState;
    row.dataset.danger = isDangerousDownload(item) ? 'true' : 'false';
    row.dataset.missing = isDownloadDone(item) && item.exists === false ? 'true' : 'false';

    const iconEl = createElement('div', 'data-item-icon', downloadIcon(item));
    iconEl.dataset.ext = ext;
    iconEl.setAttribute('aria-hidden', 'true');
    row.appendChild(iconEl);

    const main = createElement('div', 'data-item-main');
    const titleRow = createElement('div', 'download-title-row');
    const title = createElement('p', 'data-item-title', item.filename || 'Unknown file');
    title.title = title.textContent;
    titleRow.appendChild(title);
    titleRow.appendChild(createElement('span', 'download-status-chip', downloadStateText(item)));
    main.appendChild(titleRow);

    main.appendChild(createElement('p', 'data-item-meta', downloadMetaText(item)));

    const source = downloadSourceText(item);
    const sourceLine = [source, ext ? ext.toUpperCase() : '', item.mimeType || ''].filter(Boolean).join(' - ');
    if (sourceLine) main.appendChild(createElement('p', 'data-item-source', sourceLine));
    if (isDangerousDownload(item)) {
      main.appendChild(createElement('p', 'download-warning', 'Executable file - open only if you trust the source.'));
    }

    if (isDownloadActive(item)) {
      const progress = createElement('progress', 'download-progress');
      progress.max = 100;
      progress.value = item.percent || 0;
      progress.textContent = Math.round(item.percent || 0) + '%';
      main.appendChild(progress);
    }

    const actions = createElement('div', 'data-item-actions');
    appendDownloadActions(actions, item, false);
    main.appendChild(actions);
    row.appendChild(main);
    rows.appendChild(row);
  });

  els.downloadsList.replaceChildren(rows);
  setHidden(els.downloadsEmpty, state.downloads.length > 0);
}

async function clearFinishedDownloads() {
  try {
    if (typeof api.clearDownloads === 'function') {
      await api.clearDownloads({ finishedOnly: true });
    } else if (typeof api.removeDownload === 'function') {
      const completed = state.downloads.filter(isDownloadDone);
      await Promise.all(completed.map(function (item) { return api.removeDownload(downloadId(item)); }));
    }
    state.downloads = state.downloads.filter(function (item) { return !isDownloadDone(item); });
    renderDownloads();
  } catch (error) {
    notify('Could not clear downloads: ' + errorMessage(error), 'error');
  }
}

async function openDownloadsFolder() {
  try {
    const result = await invokeFirst(['openDownloadsFolder']);
    if (result && result.success === false) throw new Error(result.error || 'Could not open downloads folder');
  } catch (error) {
    notify('Could not open downloads folder: ' + errorMessage(error), 'error');
  }
}

function focusRemainingSeconds(data) {
  if (!data) return 25 * 60;
  if (data.status === 'active' && Number.isFinite(Number(data.endsAt))) {
    return Math.max(0, Math.ceil((Number(data.endsAt) - Date.now()) / 1000));
  }
  if (data.status === 'paused') return Math.max(0, Number(data.remainingSeconds) || 0);
  return Math.max(0, Math.round((Number(data.durationMinutes) || 25) * 60));
}

function formatFocusTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = String(safeSeconds % 60).padStart(2, '0');
  return String(minutes).padStart(2, '0') + ':' + remainder;
}

function renderFocusCountdown() {
  const data = state.focusState || { status: 'idle', mode: 'focus', durationMinutes: 25, stats: {} };
  const remaining = focusRemainingSeconds(data);
  const durationSeconds = Math.max(60, (Number(data.durationMinutes) || 25) * 60);
  const progress = data.status === 'idle' ? 0 : clamp(((durationSeconds - remaining) / durationSeconds) * 100, 0, 100);
  const timeText = formatFocusTime(remaining);
  els.focusClock.textContent = timeText;
  els.focusClock.setAttribute('datetime', 'PT' + Math.ceil(remaining / 60) + 'M');
  els.focusProgress.value = progress;
  els.focusProgress.textContent = Math.round(progress) + '%';
  if (data.status === 'active' || data.status === 'paused') {
    const label = data.mode === 'break' ? 'Break' : 'Focus';
    els.focusStatusPillText.textContent = label + ' ' + timeText;
    setHidden(els.focusStatusPill, false);
  } else {
    setHidden(els.focusStatusPill, true);
  }
}

function applyFocusState(info) {
  const data = info && typeof info === 'object' ? info : {};
  const status = ['active', 'paused'].includes(data.status) ? data.status : 'idle';
  const mode = data.mode === 'break' ? 'break' : 'focus';
  state.focusState = { ...data, status, mode };
  els.focusHero.dataset.status = status;
  els.focusHero.dataset.mode = mode;
  const running = status === 'active' || status === 'paused';
  const phase = mode === 'break' ? 'Break' : 'Focus';
  els.focusModeLabel.textContent = status === 'paused'
    ? phase + ' session paused'
    : status === 'active'
      ? phase + ' session in progress'
      : 'Ready for focused work';
  els.focusIntentionDisplay.textContent = running
    ? (data.intention || (mode === 'break' ? 'Step away, hydrate, and reset.' : 'Focused work session'))
    : 'Choose one clear outcome for this session.';
  els.focusIntention.disabled = running;
  els.focusDuration.disabled = running;
  setHidden(els.focusStartActions, running);
  setHidden(els.focusRunningActions, !running);
  els.pauseFocusButton.textContent = status === 'paused' ? 'Resume' : 'Pause';
  const focusStats = data.stats || {};
  els.focusSessionsToday.textContent = String(Number(focusStats.sessionsToday) || 0);
  els.focusMinutesToday.textContent = String(Number(focusStats.minutesToday) || 0);
  renderFocusCountdown();
  if (status === 'active' && !state.focusTicker) {
    state.focusTicker = window.setInterval(renderFocusCountdown, 1000);
  } else if (status !== 'active' && state.focusTicker) {
    window.clearInterval(state.focusTicker);
    state.focusTicker = null;
  }
  if (data.completedMode) {
    notify(data.completedMode === 'break'
      ? 'Break complete. Ready for the next work block.'
      : 'Focus session complete' + (data.completedIntention ? ': ' + data.completedIntention : '.'), 'success', 7000);
  }
}

async function loadFocusState() {
  try {
    const result = await invokeOptional('getFocusState');
    if (result) applyFocusState(result);
  } catch (error) {
    notify('Could not load focus session: ' + errorMessage(error), 'error');
  }
}

async function startFocusSession(mode, durationMinutes) {
  try {
    const result = await invoke('startFocusSession', {
      mode,
      durationMinutes,
      intention: String(els.focusIntention.value || '').trim(),
    });
    applyFocusState(result);
    notify(mode === 'break' ? 'Recovery break started.' : 'Focus session started.', 'success', 3000);
  } catch (error) {
    notify('Could not start focus session: ' + errorMessage(error), 'error');
  }
}

async function toggleFocusPause() {
  try {
    const paused = state.focusState && state.focusState.status === 'paused';
    const result = await invoke(paused ? 'resumeFocusSession' : 'pauseFocusSession');
    applyFocusState(result);
  } catch (error) {
    notify('Could not update focus session: ' + errorMessage(error), 'error');
  }
}

async function endFocusSession() {
  try {
    const result = await invoke('cancelFocusSession');
    applyFocusState(result);
    notify('Focus session ended.', 'info', 2500);
  } catch (error) {
    notify('Could not end focus session: ' + errorMessage(error), 'error');
  }
}

function drawerPanelVisible(panelName) {
  return state.drawerOpen && !$('drawer-panel-' + panelName).hidden;
}

function setDrawerPanel(panelName, focusTab) {
  const tabs = Array.from(document.querySelectorAll('.drawer-tab'));
  const panels = Array.from(document.querySelectorAll('.drawer-panel'));
  tabs.forEach(function (tab) {
    const selected = tab.dataset.panel === panelName;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    tab.tabIndex = selected ? 0 : -1;
    if (selected && focusTab) tab.focus();
  });
  panels.forEach(function (panel) {
    const selected = panel.dataset.panel === panelName;
    panel.classList.toggle('active', selected);
    panel.hidden = !selected;
  });
  if (panelName === 'tasks') loadTasks();
  if (panelName === 'reading') renderReadingList();
  if (panelName === 'history') loadHistory();
  if (panelName === 'downloads') loadDownloads();
  if (panelName === 'focus') loadFocusState();
  if (panelName === 'settings') populateBrowserSettings();
  if (els.toolsRailButton) els.toolsRailButton.classList.toggle('active', state.drawerOpen && panelName !== 'reading');
  updateReadingListControls();
}

function openDrawer(panelName) {
  if (state.sidebarPanelId) setSidebarPanel(null);
  state.drawerOpen = true;
  document.body.classList.add('tools-panel-open');
  setHidden(els.drawer, false);
  els.drawer.setAttribute('aria-hidden', 'false');
  if (els.toolsRailButton) {
    els.toolsRailButton.classList.add('active');
    els.toolsRailButton.setAttribute('aria-expanded', 'true');
    els.toolsRailButton.title = 'Close browser tools';
  }
  const targetPanel = panelName || 'tasks';
  setDrawerPanel(targetPanel, false);
  state.lastLayoutKey = '';
  scheduleLayout();
  window.setTimeout(function () {
    const drawerTab = document.querySelector('.drawer-tab[data-panel="' + targetPanel + '"]');
    const panel = document.querySelector('.drawer-panel[data-panel="' + targetPanel + '"]');
    if (panel) panel.scrollTop = 0;
    if (drawerTab) drawerTab.focus();
  }, 0);
}

function closeDrawer(restoreFocus) {
  const readingWasOpen = drawerPanelVisible('reading');
  state.drawerOpen = false;
  document.body.classList.remove('tools-panel-open');
  setHidden(els.drawer, true);
  els.drawer.setAttribute('aria-hidden', 'true');
  if (els.toolsRailButton) {
    els.toolsRailButton.classList.remove('active');
    els.toolsRailButton.setAttribute('aria-expanded', 'false');
    els.toolsRailButton.title = 'Open browser tools';
  }
  if (els.readingRailButton) {
    els.readingRailButton.classList.remove('active');
    els.readingRailButton.setAttribute('aria-expanded', 'false');
  }
  state.lastLayoutKey = '';
  scheduleLayout();
  if (restoreFocus) {
    const focusTarget = readingWasOpen ? els.readingRailButton : els.toolsRailButton;
    if (focusTarget) focusTarget.focus();
  }
}

function toggleDrawer() {
  if (state.drawerOpen) closeDrawer(true);
  else openDrawer();
}

function openMenu() {
  state.menuOpen = true;
  setHidden(els.menu, false);
  els.menuButton.setAttribute('aria-expanded', 'true');
  scheduleLayout();
  const first = els.menu.querySelector('[role="menuitem"]');
  if (first) first.focus();
}

function closeMenu(restoreFocus) {
  if (!state.menuOpen) return;
  const hadMenuFocus = els.menu.contains(document.activeElement);
  state.menuOpen = false;
  setHidden(els.menu, true);
  els.menuButton.setAttribute('aria-expanded', 'false');
  els.menu.querySelectorAll('.menu-disclosure').forEach(function (disclosure) {
    disclosure.open = false;
    disclosure.querySelector('summary').setAttribute('aria-expanded', 'false');
  });
  scheduleLayout();
  if (restoreFocus || hadMenuFocus) els.menuButton.focus();
}

function toggleMenu() {
  if (state.menuOpen) closeMenu(true);
  else openMenu();
}

function browserCommandItems() {
  const tab = activeTab();
  return [
    { kind: 'command', id: 'new-tab', title: 'New tab', meta: 'Browser', shortcut: 'Ctrl+T', keywords: 'create open page', run: newTab },
    { kind: 'command', id: 'chatgpt', title: 'Open ChatGPT', meta: 'Pinned app', shortcut: 'Ctrl+Shift+G', keywords: 'openai ai chat assistant sign in', run: openChatGpt },
    { kind: 'command', id: 'reopen-tab', title: 'Reopen closed tab', meta: 'Browser', shortcut: 'Ctrl+Shift+T', keywords: 'restore recent closed', run: reopenClosedTab },
    { kind: 'command', id: 'private', title: 'New private window', meta: 'Privacy', keywords: 'incognito private session', run: openPrivateWindow },
    { kind: 'command', id: 'focus', title: 'Open focus sessions', meta: 'Work from home', keywords: 'timer pomodoro deep work break', run: function () { openDrawer('focus'); } },
    { kind: 'command', id: 'tasks', title: 'Open pending tasks', meta: 'Work from home', keywords: 'todo action items', run: function () { openDrawer('tasks'); } },
    { kind: 'command', id: 'history', title: 'Search browsing history', meta: 'Browser', keywords: 'recent pages', run: function () { openDrawer('history'); } },
    { kind: 'command', id: 'reading-list', title: 'Open Reading List', meta: 'Library', keywords: 'saved later unread articles bookmarks', run: openReadingList },
    { kind: 'command', id: 'save-reading', title: tab && readingItemForUrl(tab.url) ? 'Remove current page from Reading List' : 'Save current page to Reading List', meta: 'Library', keywords: 'read later save article unread', disabled: !tab || !isReadingListUrl(tab.url) || state.isPrivate, run: toggleReadingItem },
    { kind: 'command', id: 'downloads', title: 'Open downloads', meta: 'Browser', keywords: 'files download', run: function () { openDrawer('downloads'); } },
    { kind: 'command', id: 'settings', title: 'Open settings', meta: 'Browser', keywords: 'preferences update', run: function () { openDrawer('settings'); } },
    { kind: 'command', id: 'passwords', title: 'Passwords & autofill', meta: 'Browser', keywords: 'credentials logins saved passwords', run: openPasswordsModal },
    { kind: 'command', id: 'extensions', title: 'Manage extensions', meta: 'Browser', keywords: 'addons store plugins', run: openExtensionStore },
    { kind: 'command', id: 'split-view', title: state.splitScreen ? 'Close split view' : 'Open split view', meta: 'Page', keywords: 'side by side panes', disabled: !state.splitScreen && state.tabs.filter(function (item) { return !isNewTabUrl(item.url); }).length < 2, run: toggleSplitScreen },
    { kind: 'command', id: 'copy-link', title: 'Copy current page link', meta: 'Page', keywords: 'url clipboard share', disabled: !tab || isNewTabUrl(tab.url), run: copyCurrentLink },
    { kind: 'command', id: 'pin-tab', title: tab && tab.pinned ? 'Unpin current tab' : 'Pin current tab', meta: 'Tabs', keywords: 'keep fixed favorite', disabled: !tab, run: function () { if (tab) return togglePinnedTab(tab.id, !tab.pinned); } },
    { kind: 'command', id: 'screenshot', title: 'Capture page screenshot', meta: 'Page', shortcut: 'Ctrl+Shift+S', keywords: 'image capture', disabled: !tab || isNewTabUrl(tab.url), run: takeScreenshot },
    { kind: 'command', id: 'print', title: 'Print current page', meta: 'Page', shortcut: 'Ctrl+P', keywords: 'pdf printer', disabled: !tab || isNewTabUrl(tab.url), run: printPage },
  ];
}

function commandSearchText(item) {
  return [item.title, item.meta, item.keywords, item.url, item.workspaceName].filter(Boolean).join(' ').toLowerCase();
}

function renderCommandResults() {
  const query = String(els.commandInput.value || '').trim().toLowerCase();
  const tokens = query.split(/\s+/).filter(Boolean);
  state.commandFiltered = state.commandItems.filter(function (item) {
    if (item.disabled) return false;
    const haystack = commandSearchText(item);
    return tokens.every(function (token) { return haystack.includes(token); });
  }).slice(0, 24);
  state.commandSelection = Math.min(Math.max(state.commandSelection, 0), Math.max(0, state.commandFiltered.length - 1));
  clearNode(els.commandResults);

  if (!state.commandFiltered.length) {
    els.commandResults.appendChild(createElement('p', 'command-empty', 'No matching tabs or commands.'));
  } else {
    state.commandFiltered.forEach(function (item, index) {
      const button = createElement('button', 'command-result');
      button.type = 'button';
      button.setAttribute('role', 'option');
      button.setAttribute('aria-selected', index === state.commandSelection ? 'true' : 'false');
      button.classList.toggle('selected', index === state.commandSelection);
      button.dataset.commandIndex = String(index);

      const icon = createElement('span', 'command-result-icon', item.kind === 'tab' ? (item.pinned ? '●' : '○') : '›');
      icon.setAttribute('aria-hidden', 'true');
      const copy = createElement('span', 'command-result-copy');
      copy.append(
        createElement('strong', '', item.title),
        createElement('span', '', item.kind === 'tab'
          ? (item.workspaceName || 'Workspace') + (item.url ? ' · ' + item.url : '')
          : item.meta)
      );
      button.append(icon, copy);
      if (item.shortcut) button.appendChild(createElement('kbd', '', item.shortcut));
      button.addEventListener('click', function () { executeCommandItem(index); });
      els.commandResults.appendChild(button);
    });
  }
  els.commandResultCount.textContent = state.commandFiltered.length + (state.commandFiltered.length === 1 ? ' result' : ' results');
}

async function executeCommandItem(index) {
  const item = state.commandFiltered[index];
  if (!item || item.disabled) return;
  closeCommandPalette(false);
  try {
    if (item.kind === 'tab') await switchTab(item.id);
    else if (typeof item.run === 'function') await item.run();
  } catch (error) {
    notify('Command failed: ' + errorMessage(error), 'error');
  }
}

async function openCommandPalette() {
  closeMenu(false);
  let allTabs = [];
  try {
    allTabs = await invokeOptional('getAllTabs') || state.tabs;
  } catch (error) {
    allTabs = state.tabs;
  }
  const tabItems = allTabs.map(normalizeTab).map(function (tab) {
    return {
      kind: 'tab',
      id: tab.id,
      title: formatTabTitle(tab),
      url: tab.url,
      workspaceName: tab.workspaceName,
      pinned: tab.pinned,
      keywords: 'open switch tab workspace',
    };
  });
  state.commandItems = tabItems.concat(browserCommandItems());
  state.commandSelection = 0;
  els.commandInput.value = '';
  renderCommandResults();
  openModalSurface(els.commandBackdrop, els.commandPalette);
  window.setTimeout(function () { els.commandInput.focus(); }, 0);
}

function closeCommandPalette(restoreFocus) {
  if (els.commandBackdrop.classList.contains('hidden')) return;
  closeModalSurface(els.commandBackdrop);
  state.commandItems = [];
  state.commandFiltered = [];
  if (restoreFocus) $('btn-command-center').focus();
}

function handleCommandPaletteKeydown(event) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const count = state.commandFiltered.length;
    if (!count) return;
    state.commandSelection = (state.commandSelection + direction + count) % count;
    renderCommandResults();
    const selected = els.commandResults.querySelector('.command-result.selected');
    if (selected) selected.scrollIntoView({ block: 'nearest' });
  } else if (event.key === 'Enter') {
    event.preventDefault();
    executeCommandItem(state.commandSelection);
  }
}

async function loadSettings() {
  try {
    const settings = await invokeFirst(['getSettings']);
    if (settings && typeof settings === 'object') {
      state.settings = Object.assign({}, state.settings, {
        searchEngine: settings.searchEngine || state.settings.searchEngine,
        homepage: String(settings.homepage || ''),
        restoreSession: settings.restoreSession !== false,
        activityTracking: settings.activityTracking === true
      });
    }
  } catch (error) {}
  populateBrowserSettings();
  configureActivityTracking();
}

function populateBrowserSettings() {
  $('setting-search-engine').value = state.settings.searchEngine;
  $('setting-homepage').value = state.settings.homepage;
  $('setting-restore-session').checked = Boolean(state.settings.restoreSession);
  $('setting-activity-tracking').checked = Boolean(state.settings.activityTracking);
}

async function saveBrowserSettings(event) {
  event.preventDefault();
  const next = Object.assign({}, state.settings, {
    searchEngine: $('setting-search-engine').value,
    homepage: $('setting-homepage').value.trim(),
    restoreSession: $('setting-restore-session').checked,
    activityTracking: $('setting-activity-tracking').checked
  });
  try {
    const result = await invoke('saveSettings', next);
    if (result && result.success === false) throw new Error(result.error || 'Settings were not saved');
    state.settings = next;
    configureActivityTracking();
    notify('Browser settings saved', 'success');
  } catch (error) {
    notify('Could not save settings: ' + errorMessage(error), 'error');
  }
}

function redactUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    parsed.search = '';
    parsed.hash = '';
    return parsed.href;
  } catch (error) {
    return '';
  }
}

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

async function logActivityTick() {
  if (!state.settings.activityTracking || state.isPrivate || document.visibilityState !== 'visible') return;
  const tab = activeTab();
  if (!tab || isNewTabUrl(tab.url) || tab.loading) return;
  const redacted = redactUrl(tab.url);
  if (!redacted) return;
  try {
    const parsed = new URL(redacted);
    await invokeOptional('logActivity', {
      timestamp: Date.now(),
      dateStr: localDateKey(new Date()),
      title: tab.title,
      url: redacted,
      domain: parsed.hostname,
      durationSec: 60,
      category: 'Browsing',
      mode: 'Workspace'
    });
  } catch (error) {}
}

function configureActivityTracking() {
  if (state.activityTimer) {
    window.clearInterval(state.activityTimer);
    state.activityTimer = null;
  }
  if (state.settings.activityTracking && !state.isPrivate) {
    state.activityTimer = window.setInterval(logActivityTick, 60000);
  }
}

async function clearBrowsingData() {
  if (!window.confirm('Clear browsing data, including cache, cookies, and history? You may be signed out of websites.')) return;
  try {
    if (typeof api.clearBrowsingData === 'function') {
      const result = await api.clearBrowsingData({ cache: true, cookies: true, history: true });
      if (result && result.success === false) throw new Error(result.error || 'Browsing data was not cleared');
    } else {
      await invokeFirst(['clearCache']);
      await invokeFirst(['clearHistory', 'clearActivityRecords']);
    }
    clearLoadedHistory();
    notify('Browsing data cleared', 'success');
  } catch (error) {
    notify('Could not clear browsing data: ' + errorMessage(error), 'error');
  }
}

async function openPrivateWindow() {
  try {
    await invoke('launchPrivateWindow');
    closeMenu();
  } catch (error) {
    notify('Could not open private window: ' + errorMessage(error), 'error');
  }
}

async function copyCurrentLink() {
  const tab = activeTab();
  if (!tab || isNewTabUrl(tab.url)) return;
  try {
    await navigator.clipboard.writeText(tab.url);
    notify('Page link copied.', 'success', 2500);
  } catch (error) {
    notify('Could not copy page link: ' + errorMessage(error), 'error');
  }
}

async function printPage() {
  try {
    const result = await invoke('printPage');
    if (result && result.success === false) throw new Error(result.error || 'Print failed');
    closeMenu();
  } catch (error) {
    notify('Could not print page: ' + errorMessage(error), 'error');
  }
}

async function savePagePdf() {
  try {
    const result = await invoke('savePagePdf');
    if (result && result.success === false) throw new Error(result.error || 'PDF save failed');
    closeMenu();
    if (!result || result.canceled !== true) {
      notify(result && result.path ? 'PDF saved to ' + result.path : 'Page saved as PDF', 'success', 5000);
    }
  } catch (error) {
    notify('Could not save PDF: ' + errorMessage(error), 'error');
  }
}

function setUpdateBannerVisible(visible) {
  state.updateBannerVisible = Boolean(visible);
  setHidden(els.updateBanner, !visible);
  scheduleLayout();
}

function applyUpdateState(info) {
  const data = info && typeof info === 'object' ? info : {};
  const allowedStatuses = new Set(['idle', 'disabled', 'checking', 'current', 'downloading', 'downloaded', 'installing', 'error']);
  const status = allowedStatuses.has(data.status) ? data.status : state.updateStatus;
  const currentVersion = data.currentVersion || state.currentVersion || '';
  const targetVersion = data.version || currentVersion;
  const percent = clamp(data.percent, 0, 100);
  state.updateStatus = status;
  state.currentVersion = currentVersion;

  if (els.updateSettingsCard) els.updateSettingsCard.dataset.status = status;
  if (els.updateSettingsIcon) {
    els.updateSettingsIcon.textContent = status === 'current' || status === 'downloaded'
      ? '✓'
      : status === 'error'
        ? '!'
        : status === 'disabled'
          ? '—'
          : '↻';
  }

  let title = 'Browser updates';
  let message = currentVersion ? 'Installed version ' + currentVersion + '.' : 'Update status is ready.';
  if (status === 'disabled') {
    title = 'Automatic updates unavailable';
    message = data.error || 'Updates are unavailable in this browser mode.';
  } else if (status === 'checking') {
    title = 'Checking for updates';
    message = currentVersion ? 'Comparing installed version ' + currentVersion + ' with the public release feed…' : 'Contacting the public release feed…';
  } else if (status === 'current') {
    title = 'You’re up to date';
    message = 'InvictaTill Browser ' + (currentVersion || targetVersion) + ' is the latest public version.';
  } else if (status === 'downloading') {
    title = 'Downloading update' + (targetVersion ? ' ' + targetVersion : '');
    message = 'Download in progress: ' + Math.round(percent) + '%.';
  } else if (status === 'downloaded') {
    title = 'Update ' + targetVersion + ' is ready';
    message = 'Restart InvictaTill Browser to finish installing the verified update.';
  } else if (status === 'installing') {
    title = 'Restarting to update';
    message = 'InvictaTill Browser is closing and applying update ' + targetVersion + '.';
  } else if (status === 'error') {
    title = 'Browser update failed';
    message = data.error || 'The update service returned an unexpected error.';
  }

  if (els.updateSettingsTitle) els.updateSettingsTitle.textContent = title;
  if (els.updateSettingsStatus) els.updateSettingsStatus.textContent = message;
  if (els.checkUpdatesButton) {
    const busy = status === 'checking' || status === 'downloading' || status === 'installing';
    els.checkUpdatesButton.disabled = busy || status === 'disabled';
    els.checkUpdatesButton.textContent = status === 'checking'
      ? 'Checking…'
      : status === 'downloading'
        ? 'Downloading…'
        : status === 'disabled'
          ? 'Unavailable'
          : 'Check for updates';
    setHidden(els.checkUpdatesButton, status === 'downloaded' || status === 'installing');
  }
  syncUpdateStateUI(status === 'downloaded');
}

function handleUpdateChecking(info) {
  applyUpdateState({ ...(info || {}), status: 'checking' });
}

function handleUpdateNotAvailable(info) {
  applyUpdateState({ ...(info || {}), status: 'current' });
  if (info && info.interactive) {
    notify('InvictaTill Browser is up to date.', 'success', 3500);
  }
}

function handleUpdateAvailable(info) {
  const version = info && info.version ? ' v' + info.version : '';
  applyUpdateState({ ...(info || {}), status: 'downloading', percent: 0 });
  setUpdateBannerVisible(true);
  els.updateTitle.textContent = 'Update' + version + ' available';
  els.updateSub.textContent = 'Downloading in the background…';
  els.updateProgress.value = 0;
  setHidden(els.updateProgress, false);
  els.installUpdateButton.disabled = true;
  setHidden(els.installUpdateButton, true);
  els.modalInstall.disabled = true;
  setHidden(els.modalInstall, true);
}

function syncUpdateStateUI(ready) {
  state.updateReady = Boolean(ready);
  if (els.settingsInstallUpdateButton) {
    els.settingsInstallUpdateButton.disabled = !state.updateReady;
    setHidden(els.settingsInstallUpdateButton, !state.updateReady);
  }
  if (els.installUpdateButton) {
    els.installUpdateButton.disabled = !state.updateReady;
    setHidden(els.installUpdateButton, !state.updateReady);
  }
  if (els.modalInstall) {
    els.modalInstall.disabled = !state.updateReady;
    setHidden(els.modalInstall, !state.updateReady);
  }
}

function handleUpdateProgress(progressInfo) {
  const percent = clamp(progressInfo && progressInfo.percent, 0, 100);
  applyUpdateState({ ...(progressInfo || {}), status: 'downloading', percent });
  setUpdateBannerVisible(true);
  setHidden(els.updateProgress, false);
  els.updateProgress.value = percent;
  els.updateProgress.textContent = Math.round(percent) + '%';
  els.updateSub.textContent = 'Downloading… ' + Math.round(percent) + '%';
}

function handleUpdateDownloaded(info) {
  const version = info && info.version ? ' v' + info.version : '';
  applyUpdateState({ ...(info || {}), status: 'downloaded', percent: 100 });
  setUpdateBannerVisible(true);
  els.updateTitle.textContent = 'Update' + version + ' ready to install';
  els.updateSub.textContent = 'Click Install & Restart below to finish updating.';
  els.updateProgress.value = 100;
  setHidden(els.updateProgress, true);
  notify('Browser update' + version + ' is ready! Click Install & Restart to finish.', 'success', 10000);
}

function handleUpdateError(info) {
  const data = { ...(info || {}), status: 'error' };
  applyUpdateState(data);
  if (data.interactive || state.updateBannerVisible) {
    setUpdateBannerVisible(true);
    els.updateTitle.textContent = 'Browser update failed';
    els.updateSub.textContent = data.error || 'The update service returned an unexpected error.';
    setHidden(els.updateProgress, true);
  }
  if (data.interactive) {
    notify('Browser update failed: ' + (data.error || 'Unknown update error'), 'error', 7000);
  }
}

function handleUpdateInstalling(info) {
  applyUpdateState({ ...(info || {}), status: 'installing' });
}

async function checkForBrowserUpdates() {
  applyUpdateState({ status: 'checking', currentVersion: state.currentVersion });
  try {
    const result = await invoke('checkUpdates');
    applyUpdateState(result);
    return result;
  } catch (error) {
    const data = { status: 'error', error: errorMessage(error), interactive: true };
    handleUpdateError(data);
    return data;
  }
}

async function loadUpdateState() {
  try {
    const result = await invokeOptional('getUpdateState');
    if (result) applyUpdateState(result);
  } catch (error) {
    applyUpdateState({ status: 'error', error: errorMessage(error), interactive: false });
  }
}

async function installUpdate() {
  try {
    const res = await invoke('installUpdate');
    if (res && res.success === false) {
      notify('Could not install update: ' + (res.error || 'Update not ready'), 'error');
    } else if (res) {
      applyUpdateState(res);
    }
  } catch (error) {
    notify('Could not install update: ' + errorMessage(error), 'error');
  }
}

async function trigger24HReport() {
  openDrawer('activity');
  const button = $('btn-generate-activity-report');
  if (button.disabled) return;
  const output = $('activity-report');
  const status = $('activity-report-status');
  button.disabled = true;
  status.hidden = false;
  status.textContent = 'Generating report…';
  try {
    const result = await invoke('get24HReport');
    if (!result || !result.success || !result.report) throw new Error('Report unavailable');
    output.textContent = result.report;
    output.hidden = false;
    status.textContent = 'Report ready.';
  } catch (error) {
    status.textContent = 'Could not generate the report. ' + errorMessage(error);
  } finally {
    button.disabled = false;
  }
}

async function triggerEmailTaskExtraction() {
  const button = $('btn-tasks-extract-email');
  if (button.disabled) return;
  const status = $('task-scan-status');
  button.disabled = true;
  status.hidden = false;
  status.textContent = 'Scanning the current page…';
  try {
    const result = await invoke('extractEmailTasks');
    if (!result || !result.success) throw new Error(result && result.error || 'Open the page you want to scan.');
    const count = result.addedTasks.length;
    status.textContent = count ? 'Added ' + count + (count === 1 ? ' task.' : ' tasks.') : 'No new tasks found.';
    await loadTasks();
  } catch (error) {
    status.textContent = 'Could not scan for tasks. ' + errorMessage(error);
  } finally {
    button.disabled = false;
  }
}

function populateList(listNode, values) {
  clearNode(listNode);
  const items = Array.isArray(values) ? values : [];
  items.forEach(function (value) {
    listNode.appendChild(createElement('li', '', typeof value === 'string' ? value : String(value && (value.text || value.title) || '')));
  });
}

async function openUpdateModal() {
  let notes = {};
  try {
    notes = await invokeOptional('getReleaseNotes') || {};
  } catch (error) {}
  els.modalVersion.textContent = notes.version ? 'Version ' + notes.version : 'Release notes';
  els.modalTitle.textContent = notes.title || 'InvictaTill Browser update';
  els.modalIntro.textContent = notes.intro || notes.description || 'Review what changed in this release.';
  populateList(els.modalFeatures, notes.features);
  populateList(els.modalFixes, notes.bugFixes || notes.fixes);
  els.modalInstall.disabled = !state.updateReady;
  setHidden(els.modalInstall, !state.updateReady);
  openModalSurface(els.updateModalBackdrop, els.updateModal);
}

function closeUpdateModal() {
  closeModalSurface(els.updateModalBackdrop);
}

function trapModalFocus(event) {
  if (!state.modalOpen || event.key !== 'Tab' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  const surface = visibleModalSurface();
  const dialog = surface && surface[1];
  if (!dialog) return;
  const focusable = Array.from(dialog.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])')).filter(function (element) {
    return element.tabIndex >= 0 && element.getClientRects().length > 0;
  });
  if (!focusable.length) {
    event.preventDefault();
    dialog.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !focusable.includes(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !focusable.includes(active))) {
    event.preventDefault();
    first.focus();
  }
}

function registerEvent(channel, callback) {
  if (typeof api.on !== 'function') return;
  try { api.on(channel, callback); } catch (error) {}
}

function registerBrowserEvents() {
  ['tab-created', 'tab-update', 'tab-navigated', 'tab-audio-state'].forEach(function (channel) {
    registerEvent(channel, function (payload) {
      const update = upsertTab(tabFromPayload(payload));
      if (update) scheduleTabRender(update.controlsChanged);
      if (channel === 'tab-navigated') invalidateHistory();
    });
  });
  registerEvent('tab-switched', function (payload) {
    const update = upsertTab(tabFromPayload(payload));
    if (!update) {
      refreshBrowserState();
      return;
    }
    const { tab } = update;
    state.activeTabId = tab.id;
    if (Number.isFinite(tab.zoom)) {
      state.zoomFactor = tab.zoom;
      animateZoomBadge();
      if (state.zoomPopupOpen) syncZoomPopup();
    }
    renderTabs();
    renderBrowserControls();
  });
  registerEvent('tab-closed', function (payload) {
    const closedId = payload && typeof payload === 'object' ? payload.id : payload;
    state.tabs = state.tabs.filter(function (tab) { return !sameId(tab.id, closedId); });
    state.closedTabCount += 1;
    refreshBrowserState();
  });
  registerEvent('focus-address-bar', function () {
    els.addressBar.focus();
    els.addressBar.select();
  });
  registerEvent('bookmark-active-page', function () {
    toggleBookmark();
  });
  registerEvent('toggle-active-mute', function () {
    const tab = activeTab();
    if (tab) toggleMute(tab.id, !tab.muted);
  });
  registerEvent('screenshot-active-page', function () {
    takeScreenshot();
  });
  registerEvent('open-command-palette', openCommandPalette);
  registerEvent('open-chatgpt-requested', openChatGpt);
  registerEvent('show-find-bar', openFindBar);
  registerEvent('found-in-page-result', handleFindResult);
  registerEvent('download-created', function (payload) { upsertDownload(payload, true); });
  registerEvent('download-updated', function (payload) { upsertDownload(payload, false); });
  registerEvent('password-save-request', showPasswordSaveRequest);
  registerEvent('sidebar-panel-status', handleSidebarPanelStatus);
  registerEvent('close-sidebar-panel-requested', function () { setSidebarPanel(null, true); });
  registerEvent('fullscreen-change', function (isFullscreen) {
    state.isFullscreen = Boolean(isFullscreen);
    document.body.classList.toggle('fullscreen', state.isFullscreen);
    scheduleLayout();
  });
  registerEvent('update-checking', handleUpdateChecking);
  registerEvent('update-not-available', handleUpdateNotAvailable);
  registerEvent('update-available', handleUpdateAvailable);
  registerEvent('update-progress', handleUpdateProgress);
  registerEvent('update-downloaded', handleUpdateDownloaded);
  registerEvent('update-error', handleUpdateError);
  registerEvent('update-installing', handleUpdateInstalling);
  registerEvent('focus-state', applyFocusState);
  // Permission events: refresh indicator bar whenever a permission changes.
  registerEvent('permission-state-changed', function (payload) {
    const tab = activeTab();
    const url = tab && tab.url ? tab.url : '';
    // Only refresh if the changed origin matches the current tab.
    try {
      if (payload && payload.origin && url) {
        const tabOrigin = new URL(url).origin;
        if (tabOrigin === payload.origin) {
          updatePermissionIndicator(url).catch(function (e) { console.warn('[Permissions] indicator update failed (permission-change):', e); });
        }
      }
    } catch (e) {}
  });
}

function bindClick(id, handler) {
  const node = $(id);
  if (node) node.addEventListener('click', handler);
}

function applyTheme(theme) {
  const mode = theme || localStorage.getItem('invicta-theme') || 'light';
  if (mode === 'dark') {
    document.body.classList.add('theme-dark');
  } else if (mode === 'system') {
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.body.classList.toggle('theme-dark', isDark);
  } else {
    document.body.classList.remove('theme-dark');
  }
  localStorage.setItem('invicta-theme', mode);
  const buttons = document.querySelectorAll('.theme-btn');
  buttons.forEach(function (btn) {
    const selected = btn.dataset.theme === mode;
    btn.classList.toggle('active', selected);
    btn.setAttribute('aria-pressed', String(selected));
  });
}

function applyCompactNav(enabled) {
  document.body.classList.toggle('compact-nav', Boolean(enabled));
  localStorage.setItem('invicta-compact-nav', enabled ? 'true' : 'false');
  if (els.settingCompactNav) els.settingCompactNav.checked = Boolean(enabled);
  scheduleLayout();
}

async function updateMemoryStats() {
  try {
    const stats = await invokeOptional('getMemoryStats');
    if (!stats) return;
    if (els.memoryPillText) {
      els.memoryPillText.textContent = stats.totalMB + ' MB';
    }
    if (els.memoryPill) {
      setHidden(els.memoryPill, false);
      els.memoryPill.classList.toggle('warn', stats.totalMB > 2000);
      els.memoryPill.classList.toggle('danger', stats.totalMB > 3500);
      els.memoryPill.title = 'InvictaTill Browser: ' + stats.totalMB + ' MB RAM. Click to clear page caches.';
    }
    if (els.memStatTotal) els.memStatTotal.textContent = stats.totalMB + ' MB';
    if (els.memStatFree) els.memStatFree.textContent = stats.freeSystemMB + ' MB';
    const toggle = els.settingBackgroundThrottling;
    if (toggle && !toggle.disabled) toggle.checked = stats.backgroundTabThrottling !== false;
  } catch (e) {}
}

async function freeMemoryAction() {
  if (els.memGcStatus) els.memGcStatus.textContent = 'Clearing page caches…';
  try {
    await invoke('forceGc');
    notify('Page caches cleared', 'success');
    if (els.memGcStatus) els.memGcStatus.textContent = 'Page caches cleared';
    setTimeout(function () {
      if (els.memGcStatus) els.memGcStatus.textContent = '';
    }, 2500);
    await updateMemoryStats();
  } catch (err) {
    notify('Could not clear page caches: ' + errorMessage(err), 'error');
    if (els.memGcStatus) els.memGcStatus.textContent = '';
  }
}

async function toggleReadingMode() {
  const tab = activeTab();
  const button = els.btnReadingMode;
  if (!tab || !button || button.disabled) return;
  button.setAttribute('aria-busy', 'true');
  button.disabled = true;
  try {
    const isReading = await invoke('toggleReadingMode', tab.id);
    if (sameId(state.activeTabId, tab.id)) {
      notify(isReading ? 'Reading mode enabled' : 'Reading mode disabled', 'info');
    }
  } catch (e) {
    notify('Reading mode unavailable on this page', 'error');
  } finally {
    button.removeAttribute('aria-busy');
    renderBrowserControls();
  }
}

function openImportModal() {
  closeMenu(false);
  setHidden(els.importResultMessage, true);
  openModalSurface(els.importModalBackdrop, els.importModal);
  checkInstalledBrowsers();
}

function closeImportModal() {
  closeModalSurface(els.importModalBackdrop);
}

async function checkInstalledBrowsers() {
  try {
    const detected = await invokeOptional('detectInstalledBrowsers') || {};
    if (els.statusChromeDetected) {
      els.statusChromeDetected.textContent = detected.chrome ? '✓ Detected' : 'Not installed';
      els.statusChromeDetected.className = 'import-status-text ' + (detected.chrome ? 'detected' : 'not-found');
    }
    if (els.statusEdgeDetected) {
      els.statusEdgeDetected.textContent = detected.edge ? '✓ Detected' : 'Not installed';
      els.statusEdgeDetected.className = 'import-status-text ' + (detected.edge ? 'detected' : 'not-found');
    }
    if (els.statusBraveDetected) {
      els.statusBraveDetected.textContent = detected.brave ? '✓ Detected' : 'Not installed';
      els.statusBraveDetected.className = 'import-status-text ' + (detected.brave ? 'detected' : 'not-found');
    }
  } catch (e) {}
}

function showImportResult(msg, isError) {
  if (!els.importResultMessage) return;
  els.importResultMessage.textContent = msg;
  els.importResultMessage.className = 'import-result-message ' + (isError ? 'error' : '');
  setHidden(els.importResultMessage, false);
}

async function handleImportBrowser(browserName) {
  showImportResult('Importing history from ' + browserName + '…', false);
  try {
    const res = await invokeOptional('importBrowserHistory', browserName);
    if (res && res.success) {
      showImportResult('Successfully imported ' + res.count + ' browsing history records from ' + browserName + '!', false);
      invalidateHistory();
      notify('Imported ' + res.count + ' history items from ' + browserName, 'success');
    } else {
      showImportResult('Could not import history from ' + browserName + '.', true);
    }
  } catch (err) {
    showImportResult('Import error: ' + errorMessage(err), true);
  }
}

async function handleImportPasswordsCsv() {
  try {
    const res = await invokeOptional('pickAndImportPasswords');
    if (!res || res.canceled) return;
    if (res.success) {
      showImportResult('Successfully imported ' + res.count + ' saved passwords!' + (res.skipped ? ' (' + res.skipped + ' skipped)' : ''), false);
      if (!els.passwordsModalBackdrop.classList.contains('hidden')) renderPasswordsList();
      notify('Imported ' + res.count + ' passwords!', 'success');
    } else {
      showImportResult('Import failed: ' + (res.reason || 'Unknown error'), true);
    }
  } catch (err) {
    showImportResult('Error importing passwords: ' + errorMessage(err), true);
  }
}

async function handleImportHistoryFile() {
  try {
    const res = await invokeOptional('pickAndImportHistory');
    if (!res || res.canceled) return;
    if (res.success) {
      showImportResult('Successfully imported ' + res.count + ' history entries from file!', false);
      invalidateHistory();
      notify('Imported ' + res.count + ' history items!', 'success');
    } else {
      showImportResult('Import failed: ' + (res.reason || 'Unknown error'), true);
    }
  } catch (err) {
    showImportResult('Error importing history: ' + errorMessage(err), true);
  }
}

function wireUi() {
  bindClick('btn-minimize', function () { invokeOptional('minimize'); });
  bindClick('btn-maximize', function () { invokeOptional('maximize'); });
  bindClick('btn-close', function () { invokeOptional('closeWindow'); });
  bindClick('btn-new-tab', function () { newTab(); });
  bindClick('memory-pill', freeMemoryAction);
  bindClick('btn-force-gc', freeMemoryAction);
  bindClick('btn-reading-mode', toggleReadingMode);
  bindClick('btn-open-import-modal', openImportModal);
  bindClick('menu-import-data', openImportModal);
  bindClick('btn-import-passwords-modal', openImportModal);
  bindClick('btn-close-import-modal', closeImportModal);
  bindClick('btn-close-import-done', closeImportModal);
  bindClick('btn-import-chrome', function () { handleImportBrowser('chrome'); });
  bindClick('btn-import-edge', function () { handleImportBrowser('edge'); });
  bindClick('btn-import-brave', function () { handleImportBrowser('brave'); });
  bindClick('btn-import-passwords-csv', handleImportPasswordsCsv);
  bindClick('btn-import-history-file', handleImportHistoryFile);

  document.querySelectorAll('.theme-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(btn.dataset.theme);
    });
  });
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  systemTheme.addEventListener('change', function () {
    if (localStorage.getItem('invicta-theme') === 'system') applyTheme('system');
  });

  if (els.settingCompactNav) {
    els.settingCompactNav.addEventListener('change', function () {
      applyCompactNav(els.settingCompactNav.checked);
    });
  }
  if (els.settingBackgroundThrottling) {
    els.settingBackgroundThrottling.addEventListener('change', async function () {
      const toggle = els.settingBackgroundThrottling;
      const enabled = toggle.checked;
      toggle.disabled = true;
      try {
        toggle.checked = await invoke('setBackgroundTabThrottling', enabled);
      } catch (error) {
        toggle.checked = !enabled;
        notify('Could not save background throttling preference: ' + errorMessage(error), 'error');
      } finally {
        toggle.disabled = false;
        updateMemoryStats();
      }
    });
  }
  bindClick('btn-reopen-tab', reopenClosedTab);
  bindClick('btn-command-center', openCommandPalette);
  bindClick('focus-status-pill', function () { openDrawer('focus'); });
  bindClick('btn-back', goBack);
  bindClick('btn-forward', goForward);
  bindClick('btn-reload', reloadOrStop);
  bindClick('btn-home', function () { navigate(state.settings.homepage || 'about:blank'); });
  bindClick('btn-bookmark-star', toggleBookmark);
  bindClick('btn-reading-save', toggleReadingItem);
  bindClick('btn-save-current-reading', toggleReadingItem);
  bindClick('btn-reading-list-rail', function () {
    if (state.drawerOpen && drawerPanelVisible('reading')) closeDrawer(true);
    else openReadingList();
  });
  bindClick('ntp-open-reading-btn', openReadingList);
  bindClick('btn-clear-read-pages', clearReadPages);
  bindClick('btn-mute', function () {
    closeMenu(true);
    const tab = activeTab();
    if (tab) toggleMute(tab.id, !tab.muted);
  });
  bindClick('btn-split-screen', toggleSplitScreen);
  bindClick('btn-screenshot', takeScreenshot);
  els.appRail.addEventListener('click', function (event) {
    const button = event.target.closest('[data-sidebar-id]');
    if (button) {
      const id = button.dataset.sidebarId;
      setSidebarPanel(id === state.sidebarPanelId ? null : id);
    }
  });
  bindClick('btn-browser-tools', toggleDrawer);
  bindClick('quick-link-chatgpt', openChatGpt);
  bindClick('btn-settings-chatgpt', openChatGpt);
  bindClick('btn-add-sidebar-site', openSidebarSiteDialog);
  bindClick('btn-close-sidebar-site', closeSidebarSiteDialog);
  bindClick('btn-cancel-sidebar-site', closeSidebarSiteDialog);
  els.sidebarSiteForm.addEventListener('submit', submitSidebarSite);
  bindClick('btn-close-sidebar', function () { setSidebarPanel(null, true); });
  bindClick('btn-sidebar-remove', removeSidebarSite);
  bindClick('btn-sidebar-reload', async function () {
    const id = state.sidebarPanelId;
    if (!id) return;
    try {
      await invoke('reloadSidebarPanel', id);
    } catch (error) {
      handleSidebarPanelStatus({ id: id, status: 'error', message: errorMessage(error) });
    }
  });
  bindClick('btn-sidebar-open-tab', async function () {
    const id = state.sidebarPanelId;
    if (!id) return;
    try {
      await invoke('openSidebarPanelTab', id);
      if (id === state.sidebarPanelId) setSidebarPanel(null);
      await refreshBrowserState();
    } catch (error) {
      notify('Could not open the website in a tab: ' + errorMessage(error), 'error');
    }
  });
  initSidebarResize();

  bindClick('btn-download-popout', function () {
    setDownloadPopoutOpen(!state.downloadPopoutOpen);
  });
  bindClick('btn-close-download-popout', function () {
    setDownloadPopoutOpen(false);
  });
  bindClick('btn-close-password-save', dismissPasswordSaveRequest);
  bindClick('btn-dismiss-password-save', dismissPasswordSaveRequest);
  bindClick('btn-confirm-password-save', confirmPasswordSaveRequest);
  bindClick('btn-open-all-downloads', function () {
    setDownloadPopoutOpen(false);
    openDrawer('downloads');
  });
  bindClick('btn-open-downloads-folder', openDownloadsFolder);
  bindClick('btn-open-downloads-folder-drawer', openDownloadsFolder);
  bindClick('btn-clear-downloads-popout', clearFinishedDownloads);
  bindClick('btn-close-drawer', function () { closeDrawer(true); });
  bindClick('btn-menu', toggleMenu);
  els.focusForm.addEventListener('submit', function (event) {
    event.preventDefault();
    startFocusSession('focus', Number(els.focusDuration.value) || 25);
  });
  bindClick('btn-start-break', function () { startFocusSession('break', 5); });
  bindClick('btn-pause-focus', toggleFocusPause);
  bindClick('btn-end-focus', endFocusSession);
  document.querySelectorAll('[data-work-url]').forEach(function (button) {
    button.addEventListener('click', function () {
      const url = button.dataset.workUrl;
      if (url) newTab(url);
    });
  });
  els.commandInput.addEventListener('input', function () {
    state.commandSelection = 0;
    renderCommandResults();
  });
  els.commandInput.addEventListener('keydown', handleCommandPaletteKeydown);
  bindClick('btn-error-reload', reloadOrStop);
  bindClick('btn-error-new-tab', function () { newTab(); });

  els.addressBar.addEventListener('focus', function () { els.addressBar.select(); });
  let suggestionIndex = -1;
  let currentSuggestions = [];
  let suggestionSequence = 0;

  function renderSuggestions() {
    clearNode(els.addressSuggestions);
    if (currentSuggestions.length === 0) {
      setHidden(els.addressSuggestions, true);
      els.addressBar.removeAttribute('aria-activedescendant');
      return;
    }
    setHidden(els.addressSuggestions, false);
    currentSuggestions.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = 'suggestion-item' + (index === suggestionIndex ? ' selected' : '');
      div.id = 'address-suggestion-' + index;
      div.setAttribute('role', 'option');
      div.setAttribute('aria-selected', index === suggestionIndex ? 'true' : 'false');
      const icon = document.createElement('span');
      icon.className = 'suggestion-icon';
      icon.textContent = '🕒';
      const text = document.createElement('div');
      text.className = 'suggestion-text';
      const title = document.createElement('span');
      title.className = 'suggestion-title';
      title.textContent = item.title || item.url;
      const url = document.createElement('span');
      url.className = 'suggestion-url';
      url.textContent = item.url;
      text.appendChild(title);
      text.appendChild(url);
      div.appendChild(icon);
      div.appendChild(text);
      div.onmousedown = (e) => {
        e.preventDefault();
        navigate(item.url);
        els.addressBar.blur();
        setHidden(els.addressSuggestions, true);
      };
      els.addressSuggestions.appendChild(div);
    });
    if (suggestionIndex >= 0 && suggestionIndex < currentSuggestions.length) {
      els.addressBar.setAttribute('aria-activedescendant', 'address-suggestion-' + suggestionIndex);
    }
  }

  els.addressBar.addEventListener('input', async function () {
    const val = els.addressBar.value.trim().toLowerCase();
    const requestSequence = ++suggestionSequence;
    suggestionIndex = -1;
    if (!val || val.startsWith('invicta://')) {
      currentSuggestions = [];
      renderSuggestions();
      return;
    }
    let history = [];
    try {
      if (typeof api.getHistory === 'function') {
        history = await api.getHistory({ query: val, limit: 10 });
      }
    } catch (error) {
      history = [];
    }
    if (requestSequence !== suggestionSequence) return;
    const unique = [];
    const seen = new Set();
    for (const h of history) {
      if (!seen.has(h.url)) {
        seen.add(h.url);
        unique.push(h);
      }
    }
    currentSuggestions = unique.slice(0, 6);
    renderSuggestions();
  });

  els.addressBar.addEventListener('blur', function () {
    setTimeout(() => setHidden(els.addressSuggestions, true), 100);
  });

  els.addressBar.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (currentSuggestions.length > 0) {
        suggestionIndex = (suggestionIndex + 1) % currentSuggestions.length;
        renderSuggestions();
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (currentSuggestions.length > 0) {
        suggestionIndex = suggestionIndex <= 0 ? currentSuggestions.length - 1 : suggestionIndex - 1;
        renderSuggestions();
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (suggestionIndex >= 0 && suggestionIndex < currentSuggestions.length) {
        navigate(currentSuggestions[suggestionIndex].url);
      } else {
        navigate(els.addressBar.value);
      }
      els.addressBar.blur();
      setHidden(els.addressSuggestions, true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setHidden(els.addressSuggestions, true);
      const tab = activeTab();
      els.addressBar.value = tab && !isNewTabUrl(tab.url) ? tab.url : '';
      els.addressBar.blur();
    }
  });

  let ntpSuggestionIndex = -1;
  let currentNtpSuggestions = [];
  let ntpSuggestionSequence = 0;
  const ntpSearchInput = $('ntp-search');
  const ntpSuggestionsContainer = $('ntp-suggestions');

  function renderNtpSuggestions() {
    clearNode(ntpSuggestionsContainer);
    if (currentNtpSuggestions.length === 0) {
      setHidden(ntpSuggestionsContainer, true);
      ntpSearchInput.removeAttribute('aria-activedescendant');
      return;
    }
    setHidden(ntpSuggestionsContainer, false);
    currentNtpSuggestions.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = 'suggestion-item' + (index === ntpSuggestionIndex ? ' selected' : '');
      div.id = 'ntp-suggestion-' + index;
      div.setAttribute('role', 'option');
      div.setAttribute('aria-selected', index === ntpSuggestionIndex ? 'true' : 'false');
      const icon = document.createElement('span');
      icon.className = 'suggestion-icon';
      icon.textContent = '🕒';
      const text = document.createElement('div');
      text.className = 'suggestion-text';
      const title = document.createElement('span');
      title.className = 'suggestion-title';
      title.textContent = item.title || item.url;
      const url = document.createElement('span');
      url.className = 'suggestion-url';
      url.textContent = item.url;
      text.appendChild(title);
      text.appendChild(url);
      div.appendChild(icon);
      div.appendChild(text);
      div.onmousedown = (e) => {
        e.preventDefault();
        navigate(item.url);
        ntpSearchInput.blur();
        setHidden(ntpSuggestionsContainer, true);
      };
      ntpSuggestionsContainer.appendChild(div);
    });
    if (ntpSuggestionIndex >= 0 && ntpSuggestionIndex < currentNtpSuggestions.length) {
      ntpSearchInput.setAttribute('aria-activedescendant', 'ntp-suggestion-' + ntpSuggestionIndex);
    }
  }

  ntpSearchInput.addEventListener('input', async function () {
    const val = ntpSearchInput.value.trim().toLowerCase();
    const requestSequence = ++ntpSuggestionSequence;
    ntpSuggestionIndex = -1;
    if (!val || val.startsWith('invicta://')) {
      currentNtpSuggestions = [];
      renderNtpSuggestions();
      return;
    }
    let history = [];
    try {
      if (typeof api.getHistory === 'function') {
        history = await api.getHistory({ query: val, limit: 10 });
      }
    } catch (error) {
      history = [];
    }
    if (requestSequence !== ntpSuggestionSequence) return;
    const unique = [];
    const seen = new Set();
    for (const h of history) {
      if (!seen.has(h.url)) {
        seen.add(h.url);
        unique.push(h);
      }
    }
    currentNtpSuggestions = unique.slice(0, 6);
    renderNtpSuggestions();
  });

  ntpSearchInput.addEventListener('blur', function () {
    setTimeout(() => setHidden(ntpSuggestionsContainer, true), 100);
  });

  ntpSearchInput.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (currentNtpSuggestions.length > 0) {
        ntpSuggestionIndex = (ntpSuggestionIndex + 1) % currentNtpSuggestions.length;
        renderNtpSuggestions();
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (currentNtpSuggestions.length > 0) {
        ntpSuggestionIndex = ntpSuggestionIndex <= 0 ? currentNtpSuggestions.length - 1 : ntpSuggestionIndex - 1;
        renderNtpSuggestions();
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setHidden(ntpSuggestionsContainer, true);
    }
  });

  $('ntp-search-form').addEventListener('submit', function (event) {
    event.preventDefault();
    if (ntpSuggestionIndex >= 0 && ntpSuggestionIndex < currentNtpSuggestions.length) {
      navigate(currentNtpSuggestions[ntpSuggestionIndex].url);
    } else {
      navigate(ntpSearchInput.value);
    }
    ntpSearchInput.blur();
    setHidden(ntpSuggestionsContainer, true);
  });
  document.querySelectorAll('.quick-link[data-url]').forEach(function (button) {
    button.addEventListener('click', function () { navigate(button.dataset.url); });
  });
  bindClick('clear-bookmarks-btn', clearBookmarks);
  bindClick('open-history-btn', function () { openDrawer('history'); });

  els.findInput.addEventListener('input', function () { findInPage(true, false); });
  els.findInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      findInPage(!event.shiftKey, true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeFindBar();
    }
  });
  bindClick('find-prev', function () { findInPage(false, true); });
  bindClick('find-next', function () { findInPage(true, true); });
  bindClick('find-close', closeFindBar);

  document.querySelectorAll('.drawer-tab').forEach(function (tab) {
    tab.addEventListener('click', function () { setDrawerPanel(tab.dataset.panel, false); });
    tab.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const tabs = Array.from(document.querySelectorAll('.drawer-tab'));
      const index = tabs.indexOf(tab);
      const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      setDrawerPanel(next.dataset.panel, true);
    });
  });

  $('task-form').addEventListener('submit', async function (event) {
    event.preventDefault();
    const input = $('new-task-input');
    const value = input.value.trim();
    if (!value) return;
    input.value = '';
    await addTask(value);
  });

  let historySearchTimer = 0;
  els.historySearch.addEventListener('input', function () {
    window.clearTimeout(historySearchTimer);
    historySearchTimer = window.setTimeout(function () {
      state.historyQuery = els.historySearch.value;
      renderHistory();
    }, 160);
  });
  document.querySelectorAll('[data-history-range]').forEach(function (button) {
    button.addEventListener('click', function () {
      document.querySelectorAll('[data-history-range]').forEach(function (candidate) {
        const selected = candidate === button;
        candidate.classList.toggle('active', selected);
        candidate.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
      state.historyRange = button.dataset.historyRange;
      loadHistory();
    });
  });
  bindClick('btn-clear-history', clearHistory);
  bindClick('btn-clear-downloads', clearFinishedDownloads);

  els.readingSearch.addEventListener('input', function () {
    state.readingQuery = els.readingSearch.value;
    renderReadingList();
  });
  document.querySelectorAll('[data-reading-filter]').forEach(function (button) {
    button.addEventListener('click', function () {
      state.readingFilter = button.dataset.readingFilter;
      document.querySelectorAll('[data-reading-filter]').forEach(function (candidate) {
        const selected = candidate === button;
        candidate.classList.toggle('active', selected);
        candidate.setAttribute('aria-pressed', String(selected));
      });
      renderReadingList();
    });
  });

  $('browser-settings-form').addEventListener('submit', saveBrowserSettings);
  bindClick('btn-private-window', openPrivateWindow);
  bindClick('btn-print-page', printPage);
  bindClick('btn-save-pdf', savePagePdf);
  bindClick('btn-clear-browsing-data', clearBrowsingData);

  bindClick('menu-new-tab', function () { newTab(); closeMenu(); });
  bindClick('menu-chatgpt', openChatGpt);
  bindClick('menu-command-center', function () { closeMenu(); openCommandPalette(); });
  bindClick('menu-history', function () { closeMenu(); openDrawer('history'); });
  bindClick('menu-reading-list', openReadingList);
  bindClick('menu-focus', function () { closeMenu(); openDrawer('focus'); });
  bindClick('menu-tasks', function () { closeMenu(); openDrawer('tasks'); });
  bindClick('menu-duplicate-tab', function () {
    const tab = activeTab();
    if (tab) duplicateTab(tab.id);
  });
  bindClick('menu-pin-tab', function () {
    const tab = activeTab();
    if (tab) togglePinnedTab(tab.id, !tab.pinned);
  });
  bindClick('menu-copy-link', function () {
    closeMenu();
    copyCurrentLink();
  });
  bindClick('menu-close-other-tabs', function () {
    const tab = activeTab();
    if (tab) closeOtherWorkspaceTabs(tab.id);
  });
  bindClick('menu-reopen-tab', reopenClosedTab);
  bindClick('menu-print', printPage);
  bindClick('menu-find', function () { closeMenu(); openFindBar(); });
  bindClick('menu-save-pdf', savePagePdf);
  bindClick('menu-devtools', async function () {
    try { await invoke('openDevTools'); } catch (error) { notify(errorMessage(error), 'error'); }
    closeMenu();
  });
  bindClick('menu-zoom-out', function () { setZoom(state.zoomFactor - 0.1); });
  bindClick('menu-zoom-in', function () { setZoom(state.zoomFactor + 0.1); });
  bindClick('menu-zoom-reset', function () { setZoom(1); });
  bindClick('menu-private-window', openPrivateWindow);
  bindClick('menu-settings', function () { closeMenu(); openDrawer('settings'); });
  bindClick('menu-release-notes', function () { closeMenu(); openUpdateModal(); });

  bindClick('btn-generate-activity-report', trigger24HReport);
  bindClick('btn-tasks-24h-report', trigger24HReport);
  bindClick('btn-tasks-extract-email', triggerEmailTaskExtraction);
  bindClick('btn-zoom-out', zoomOut);
  bindClick('btn-zoom-in', zoomIn);
  // Badge click → toggle popup (reset on middle/right click handled below)
  if (els.btnZoomReset) {
    els.btnZoomReset.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleZoomPopup();
    });
    // Middle-click resets zoom without opening popup
    els.btnZoomReset.addEventListener('auxclick', function (e) {
      if (e.button === 1) { e.preventDefault(); resetZoom(); }
    });
    // Scroll wheel on badge for fast zoom
    els.btnZoomReset.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (e.deltaY < 0) zoomIn();
      else zoomOut();
    }, { passive: false });
  }

  // Zoom popup – slider input
  if (els.zoomSlider) {
    els.zoomSlider.addEventListener('input', function () {
      const factor = Number(els.zoomSlider.value) / 100;
      state.zoomFactor = factor; // optimistic update for UI responsiveness
      const pct = Math.round(factor * 100) + '%';
      if (els.zoomPopupPct) {
        els.zoomPopupPct.textContent = pct;
        els.zoomPopupPct.classList.toggle('is-zoomed-color', Math.abs(factor - 1.0) > 0.01);
      }
      if (els.zoomPctLabel) els.zoomPctLabel.textContent = pct;
      // Highlight preset chips
      if (els.zoomPopup) {
        els.zoomPopup.querySelectorAll('.zoom-preset-btn').forEach(function (btn) {
          btn.classList.toggle('is-active-preset', Math.abs(parseFloat(btn.dataset.zoom) - factor) < 0.01);
        });
      }
    });
    els.zoomSlider.addEventListener('change', function () {
      setZoom(Number(els.zoomSlider.value) / 100);
    });
  }

  // Zoom popup – preset chips (delegated)
  if (els.zoomPopup) {
    els.zoomPopup.addEventListener('click', function (e) {
      const btn = e.target.closest('.zoom-preset-btn');
      if (btn) {
        const factor = parseFloat(btn.dataset.zoom);
        if (Number.isFinite(factor)) setZoom(factor);
      }
    });
    // Prevent popup from closing when clicking inside it
    els.zoomPopup.addEventListener('click', function (e) { e.stopPropagation(); });
    // Escape closes popup
    els.zoomPopup.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); closeZoomPopup(); }
    });
  }

  // Close zoom popup on outside click
  document.addEventListener('click', function (e) {
    if (state.zoomPopupOpen) {
      const strip = $('zoom-controls-strip');
      if (strip && !strip.contains(e.target)) closeZoomPopup();
    }
  }, true);

  bindClick('btn-add-workspace-open', openAddWorkspaceModal);
  bindClick('btn-close-add-ws', closeAddWorkspaceModal);
  bindClick('btn-cancel-add-ws', closeAddWorkspaceModal);
  $('add-workspace-form').addEventListener('submit', handleAddWorkspaceSubmit);

  if (els.wsIconPicker) {
    els.wsIconPicker.addEventListener('click', function (event) {
      const btn = event.target.closest('.ws-icon-opt');
      if (!btn) return;
      state.selectedWsIcon = btn.dataset.icon || '🏢';
      els.wsIconPicker.querySelectorAll('.ws-icon-opt').forEach(function (opt) {
        const selected = opt === btn;
        opt.classList.toggle('active', selected);
        opt.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    });
  }

  if (els.wsColorPicker) {
    els.wsColorPicker.addEventListener('click', function (event) {
      const btn = event.target.closest('.ws-color-opt');
      if (!btn) return;
      state.selectedWsColor = btn.dataset.color || '#3b82f6';
      els.wsColorPicker.querySelectorAll('.ws-color-opt').forEach(function (opt) {
        const selected = opt === btn;
        opt.classList.toggle('active', selected);
        opt.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    });
  }

  bindClick('security-indicator', openSiteInfoModal);
  bindClick('btn-close-site-info', closeSiteInfoModal);
  bindClick('btn-close-site-info-done', closeSiteInfoModal);
  bindClick('btn-reset-site-permissions', resetSitePermissions);
  bindClick('btn-passwords', openPasswordsModal);
  bindClick('btn-close-passwords', closePasswordsModal);
  bindClick('btn-close-passwords-done', closePasswordsModal);
  if (els.savePasswordForm) {
    els.savePasswordForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      const domain = els.pwdInputDomain ? els.pwdInputDomain.value.trim() : '';
      const username = els.pwdInputUsername ? els.pwdInputUsername.value.trim() : '';
      const password = els.pwdInputPassword ? els.pwdInputPassword.value : '';
      if (!domain || !password) {
        notify('Please provide a domain and password', 'error');
        return;
      }
      try {
        if (typeof api.savePassword === 'function') {
          await api.savePassword({ domain, username, password });
          if (els.pwdInputUsername) els.pwdInputUsername.value = '';
          if (els.pwdInputPassword) els.pwdInputPassword.value = '';
          renderPasswordsList();
          notify('Saved password for ' + domain + ' (available in all workspaces)', 'success', 3000);
        }
      } catch (err) {
        notify('Failed to save password: ' + errorMessage(err), 'error');
      }
    });
  }

  if (els.screenPickerTabs) {
    els.screenPickerTabs.addEventListener('click', function (event) {
      const btn = event.target.closest('.screen-picker-tab-btn');
      if (!btn) return;
      state.screenPickerCategory = btn.dataset.target || 'tabs';
      els.screenPickerTabs.querySelectorAll('.screen-picker-tab-btn').forEach(function (b) {
        const isAct = b === btn;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
      state.selectedScreenSource = null;
      renderScreenPickerList();
      updateScreenPickerPreview();
    });
  }

  bindClick('btn-cancel-screen-picker', cancelScreenPickerModal);
  bindClick('btn-cancel-screen-picker-x', cancelScreenPickerModal);

  bindClick('btn-submit-screen-picker', async function () {
    if (!state.selectedScreenSource || !state.screenPickerData) return;
    const selection = state.selectedScreenSource;
    const requestId = state.screenPickerData.requestId;
    try {
      if (typeof api.selectScreenShareSource === 'function') {
        const result = await api.selectScreenShareSource({
          requestId,
          sourceId: selection.id,
          audio: false,
        });
        if (!result || result.success !== true) {
          throw new Error(result && result.error ? result.error : 'The page rejected the selected source');
        }
        notify('Started screen share: ' + selection.title, 'success', 3000);
      }
    } catch (err) {
      notify('Screen share failed: ' + errorMessage(err), 'error');
    }
    closeScreenPickerModal(requestId);
  });

  if (typeof api.onShowScreenPicker === 'function') {
    api.onShowScreenPicker(function (data) {
      openScreenPickerModal(data);
    });
  }
  if (typeof api.onUpdateScreenPickerSources === 'function') {
    api.onUpdateScreenPickerSources(function (data) {
      if (!data || !state.screenPickerData || data.requestId !== state.screenPickerData.requestId) return;
      state.screenPickerData.desktopSourcesLoading = Boolean(data.desktopSourcesLoading);
      state.screenPickerData.screens = Array.isArray(data.screens) ? data.screens : [];
      state.screenPickerData.windows = Array.isArray(data.windows) ? data.windows : [];
      if (state.screenPickerCategory !== 'tabs') {
        const selectedId = state.selectedScreenSource && state.selectedScreenSource.id;
        const stillExists = Boolean(selectedId) &&
          (state.screenPickerData.screens || []).concat(state.screenPickerData.windows || [])
            .some(function (item) { return item && item.id === selectedId; });
        if (!stillExists) {
          state.selectedScreenSource = null;
          updateScreenPickerPreview();
        }
        renderScreenPickerList();
      }
    });
  }
  if (typeof api.onCloseScreenPicker === 'function') {
    api.onCloseScreenPicker(function (data) {
      closeScreenPickerModal(data && data.requestId);
    });
  }

  // — HTTP Basic Auth dialog —
  if (typeof api.on === 'function') {
    api.on('http-auth-request', function (data) {
      if (!data || !data.requestId || (!data.sidebarId && data.tabId == null)) return;
      if (state.httpAuthRequests.has(data.requestId)) return;
      state.httpAuthRequests.set(data.requestId, Object.assign({}, data, {
        username: data.savedUsername || '',
        password: ''
      }));
      syncHttpAuthPrompt();
    });
    api.on('http-auth-closed', function (data) {
      if (data && data.requestId) closeHttpAuthRequest(data.requestId);
    });
  }

  if (els.btnHttpAuthCancel) {
    els.btnHttpAuthCancel.addEventListener('click', function () {
      respondToHttpAuth(true);
    });
  }

  if (els.httpAuthForm) {
    els.httpAuthForm.addEventListener('submit', function (e) {
      e.preventDefault();
      respondToHttpAuth(false);
    });
  }

  bindClick('btn-dismiss-update', function () { setUpdateBannerVisible(false); });
  bindClick('btn-install-update', installUpdate);
  bindClick('btn-check-updates', checkForBrowserUpdates);
  bindClick('btn-settings-install-update', installUpdate);
  bindClick('btn-close-update-modal', closeUpdateModal);
  bindClick('btn-modal-later', closeUpdateModal);
  bindClick('btn-modal-install', installUpdate);

  document.addEventListener('click', function (event) {
    if (state.menuOpen && !els.menu.contains(event.target) && !els.menuButton.contains(event.target)) closeMenu();
    if (event.target === els.siteInfoModalBackdrop) closeSiteInfoModal();
    if (event.target === els.sidebarSiteBackdrop) closeSidebarSiteDialog();
    if (event.target === els.addWorkspaceModalBackdrop) closeAddWorkspaceModal();
    if (event.target === els.passwordsModalBackdrop) closePasswordsModal();
    if (event.target === els.importModalBackdrop) closeImportModal();
    if (event.target === els.commandBackdrop) closeCommandPalette(true);
    if (event.target === els.screenPickerBackdrop) {
      cancelScreenPickerModal();
    }
  });
  els.menu.addEventListener('keydown', function (event) {
    const disclosure = event.target.closest('.menu-disclosure');
    if (disclosure && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      event.preventDefault();
      if (event.key === 'ArrowRight') {
        disclosure.open = true;
        const first = disclosure.querySelector('button:not(:disabled)');
        if (first) first.focus();
      } else {
        disclosure.open = false;
        disclosure.querySelector('summary').focus();
      }
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const items = Array.from(els.menu.querySelectorAll('summary, button:not(:disabled)')).filter(function (item) {
      return item.getClientRects().length > 0;
    });
    if (!items.length) return;
    event.preventDefault();
    const current = items.indexOf(document.activeElement);
    let nextIndex;
    if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;
    else if (event.key === 'ArrowDown') nextIndex = (current + 1 + items.length) % items.length;
    else nextIndex = (current - 1 + items.length) % items.length;
    items[nextIndex].focus();
  });
  els.menu.querySelectorAll('.menu-disclosure').forEach(function (disclosure) {
    disclosure.addEventListener('toggle', function () {
      disclosure.querySelector('summary').setAttribute('aria-expanded', disclosure.open ? 'true' : 'false');
    });
  });
  document.addEventListener('keydown', handleGlobalShortcuts, true);
  document.addEventListener('keydown', trapModalFocus);
  window.addEventListener('resize', scheduleLayout);
}

function handleGlobalShortcuts(event) {
  const ctrl = event.ctrlKey || event.metaKey;
  const key = String(event.key || '').toLowerCase();
  if (event.key === 'Escape') {
    if (!els.commandBackdrop.classList.contains('hidden')) {
      event.preventDefault();
      closeCommandPalette(true);
    } else if (!els.screenPickerBackdrop.classList.contains('hidden')) {
      event.preventDefault();
      cancelScreenPickerModal();
    } else if (!els.importModalBackdrop.classList.contains('hidden')) {
      event.preventDefault();
      closeImportModal();
    } else if (!els.siteInfoModalBackdrop.classList.contains('hidden')) {
      event.preventDefault();
      closeSiteInfoModal();
    } else if (!els.sidebarSiteBackdrop.classList.contains('hidden')) {
      event.preventDefault();
      closeSidebarSiteDialog();
    } else if (!els.addWorkspaceModalBackdrop.classList.contains('hidden')) {
      event.preventDefault();
      closeAddWorkspaceModal();
    } else if (!els.passwordsModalBackdrop.classList.contains('hidden')) {
      event.preventDefault();
      closePasswordsModal();
    } else if (!els.updateModalBackdrop.classList.contains('hidden')) {
      event.preventDefault();
      closeUpdateModal();
    } else if (state.zoomPopupOpen) {
      event.preventDefault();
      closeZoomPopup();
      els.btnZoomReset.focus();
    } else if (state.menuOpen) {
      event.preventDefault();
      closeMenu(true);
    } else if (state.passwordSaveRequest) {
      event.preventDefault();
      dismissPasswordSaveRequest();
    } else if (state.downloadPopoutOpen) {
      event.preventDefault();
      setDownloadPopoutOpen(false);
    } else if (state.httpAuthRequest && state.httpAuthRequest.sidebarId) {
      event.preventDefault();
      respondToHttpAuth(true);
    } else if (state.sidebarPanelId) {
      event.preventDefault();
      setSidebarPanel(null, true);
    } else if (state.extensionStoreOpen) {
      event.preventDefault();
      closeExtensionStore();
    } else if (state.findOpen) {
      event.preventDefault();
      closeFindBar();
    } else if (state.drawerOpen) {
      event.preventDefault();
      closeDrawer(true);
    } else if (activeTab() && activeTab().loading) {
      event.preventDefault();
      invokeOptional('stop');
    } else if (state.isFullscreen) {
      event.preventDefault();
      invokeOptional('toggleFullscreen');
    }
    return;
  }
  if (ctrl && key === 't' && !event.shiftKey) {
    event.preventDefault();
    newTab();
  } else if (ctrl && key === 'w') {
    event.preventDefault();
    if (state.activeTabId !== null) closeTab(state.activeTabId);
  } else if (ctrl && event.shiftKey && key === 't') {
    event.preventDefault();
    reopenClosedTab();
  } else if (ctrl && event.shiftKey && key === 'a') {
    event.preventDefault();
    openCommandPalette();
  } else if (ctrl && event.shiftKey && key === 'g') {
    event.preventDefault();
    openChatGpt();
  } else if (ctrl && key === 'l') {
    event.preventDefault();
    els.addressBar.focus();
    els.addressBar.select();
  } else if (ctrl && key === 'r') {
    event.preventDefault();
    reloadOrStop();
  } else if (ctrl && key === 'f') {
    event.preventDefault();
    openFindBar();
  } else if (ctrl && key === 'd') {
    event.preventDefault();
    toggleBookmark();
  } else if (ctrl && key === 'm') {
    event.preventDefault();
    const tab = activeTab();
    if (tab) toggleMute(tab.id, !tab.muted);
  } else if (ctrl && key === 'p') {
    event.preventDefault();
    printPage();
  } else if (ctrl && event.shiftKey && key === 's') {
    event.preventDefault();
    takeScreenshot();
  } else if (ctrl && (key === '+' || key === '=' || event.code === 'NumpadAdd')) {
    event.preventDefault();
    zoomIn();
  } else if (ctrl && (key === '-' || event.code === 'NumpadSubtract')) {
    event.preventDefault();
    zoomOut();
  } else if (ctrl && (key === '0' || event.code === 'Numpad0')) {
    event.preventDefault();
    resetZoom();
  } else if (ctrl && key === 'tab') {
    event.preventDefault();
    const current = state.tabs.findIndex(function (tab) { return sameId(tab.id, state.activeTabId); });
    const direction = event.shiftKey ? -1 : 1;
    const next = state.tabs[(current + direction + state.tabs.length) % state.tabs.length];
    if (next) switchTab(next.id);
  } else if (ctrl && /^[1-9]$/.test(key)) {
    event.preventDefault();
    const index = key === '9' ? state.tabs.length - 1 : Number(key) - 1;
    if (state.tabs[index]) switchTab(state.tabs[index].id);
  } else if (event.altKey && event.key === 'ArrowLeft') {
    event.preventDefault();
    goBack();
  } else if (event.altKey && event.key === 'ArrowRight') {
    event.preventDefault();
    goForward();
  } else if (event.key === 'F5') {
    event.preventDefault();
    reloadOrStop();
  } else if (event.key === 'F11') {
    event.preventDefault();
    invokeOptional('toggleFullscreen');
  }
}

async function loadVersion() {
  try {
    const version = await invokeOptional('getVersion');
    if (version) {
      state.currentVersion = version;
      $('about-version').textContent = 'v' + version;
    }
  } catch (error) {}
}

async function initialize() {
  wireUi();
  applyTheme();
  applyCompactNav(localStorage.getItem('invicta-compact-nav') === 'true');
  updateNewTabContext();
  updateMemoryStats();
  window.setInterval(updateMemoryStats, 15000);
  registerBrowserEvents();
  setDrawerPanel('tasks', false);
  closeDrawer(false);
  closeMenu(false);
  setDownloadPopoutOpen(false);
  loadSidebarSites();
  setSidebarPanel(null);
  setPasswordSavePromptVisible(false);
  setHidden(els.findBar, true);
  setHidden(els.updateModalBackdrop, true);
  setHidden(els.commandBackdrop, true);
  setHidden(els.siteInfoModalBackdrop, true);
  setHidden(els.updateBanner, true);
  await Promise.all([
    loadSettings(),
    loadBookmarks(),
    loadReadingList(),
    loadTasks(),
    loadHistory(),
    loadDownloads(),
    loadVersion(),
    loadFocusState(),
    loadUpdateState(),
    refreshBrowserState()
  ]);
  try {
    const privateState = await invokeOptional('isPrivateInstance');
    if (privateState !== undefined) {
      state.isPrivate = Boolean(privateState);
      setMode(state.isPrivate ? 'private' : state.engineMode);
      configureActivityTracking();
      renderReadingList();
    }
  } catch (error) {}
  updateViewLayout();
  renderExtensionToolbar();
}

// ═══════════════════════════════════════════════════════════════════
// Download popout — fixed position (drag removed by design)
// Clear any previously saved drag position so the panel always anchors
// at its CSS default (top-right, below the toolbar).
// ═══════════════════════════════════════════════════════════════════
(function clearDownloadDragPosition() {
  try { localStorage.removeItem('invicta-dl-popout-pos'); } catch (e) { /* ignore */ }
  var popout = els.downloadPopout;
  if (popout) {
    popout.style.removeProperty('bottom');
    popout.style.removeProperty('right');
    popout.style.removeProperty('top');
  }
})();

// ═══════════════════════════════════════════════════════════════════
// Extension Store — UI logic
// ═══════════════════════════════════════════════════════════════════
function openExtensionStore() {
  closeMenu(true);
  state.extensionStoreOpen = true;
  state.extensionStoreTab = 'featured';
  state.extensionStoreCategory = 'All';
  // Mark modal open so the native BrowserView hides behind this HTML modal —
  // the same mechanism used by command palette, site info, update modal, etc.
  if (!state.modalOpen) state.previousModalFocus = document.activeElement;
  state.modalOpen = true;
  setHidden(els.extensionStoreModal, false);
  els.extensionStoreModal.setAttribute('aria-hidden', 'false');
  // Reset category pill selection to "All".
  if (els.extCategoryFilter) {
    var pills = els.extCategoryFilter.querySelectorAll('.ext-category-pill');
    pills.forEach(function (p) { p.classList.toggle('active', p.dataset.category === 'All'); });
  }
  // Set the Chrome Web Store link.
  if (els.extWebstoreLink) {
    els.extWebstoreLink.href = 'https://chromewebstore.google.com/';
  }
  scheduleLayout();
  renderExtensionStore();
}

function closeExtensionStore() {
  state.extensionStoreOpen = false;
  setHidden(els.extensionStoreModal, true);
  els.extensionStoreModal.setAttribute('aria-hidden', 'true');
  setHidden(els.extStoreStatus, true);
  if (els.extStoreSearch) els.extStoreSearch.value = '';
  state.extensionStoreCategory = 'All';
  // Re-evaluate modalOpen so the BrowserView comes back after extension store closes.
  state.modalOpen = Boolean(visibleModalSurface());
  if (!state.modalOpen && state.previousModalFocus &&
      typeof state.previousModalFocus.focus === 'function') {
    state.previousModalFocus.focus();
  }
  if (!state.modalOpen) state.previousModalFocus = null;
  scheduleLayout();
}

function renderFallbackIcon(ext) {
  var letter = (ext.name || 'E').charAt(0).toUpperCase();
  var colors = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#8b5cf6', '#06b6d4'];
  var index = typeof ext.id === 'string' ? ext.id.charCodeAt(0) % colors.length : 0;
  var el = document.createElement('div');
  el.className = 'ext-card-icon-fallback';
  el.style.background = colors[index];
  el.textContent = letter;
  return el;
}

function renderExtensionCard(ext, isInstalled) {
  var card = createElement('div', 'ext-card');

  var iconWrap = createElement('div', 'ext-card-icon-wrap');
  if (ext.icon) {
    var img = document.createElement('img');
    img.className = 'ext-card-icon';
    img.src = ext.icon;
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = function () { this.replaceWith(renderFallbackIcon(ext)); };
    iconWrap.appendChild(img);
  } else {
    iconWrap.appendChild(renderFallbackIcon(ext));
  }
  card.appendChild(iconWrap);

  var body = createElement('div', 'ext-card-body');
  body.appendChild(createElement('p', 'ext-card-name', ext.name || 'Unknown'));
  body.appendChild(createElement('p', 'ext-card-desc', ext.description || ''));

  var metaRow = document.createElement('div');
  metaRow.className = 'ext-card-meta-row';
  if (ext.category) {
    metaRow.appendChild(createElement('span', 'ext-card-category', ext.category));
  }
  if (ext.version) {
    metaRow.appendChild(createElement('span', 'ext-card-version', 'v' + ext.version));
  }
  // Web Store link for each card.
  if (ext.storeUrl || ext.id) {
    var storeHref = ext.storeUrl || ('https://chromewebstore.google.com/detail/' + ext.id);
    var storeLink = document.createElement('button');
    storeLink.className = 'ext-card-store-link';
    storeLink.type = 'button';
    storeLink.textContent = 'View in Store ↗';
    storeLink.addEventListener('click', function (e) {
      e.stopPropagation();
      invokeOptional('newTab', storeHref);
      closeExtensionStore();
    });
    metaRow.appendChild(storeLink);
  }
  body.appendChild(metaRow);
  card.appendChild(body);

  var actions = createElement('div', 'ext-card-actions');

  if (isInstalled) {
    var toggleBtn = createElement('button', 'ext-card-toggle', ext.enabled ? 'Disable' : 'Enable');
    toggleBtn.type = 'button';
    if (!ext.enabled) toggleBtn.classList.add('disabled');
    toggleBtn.addEventListener('click', function () {
      toggleBtn.disabled = true;
      const toggleRequest = typeof api.toggleExtension === 'function'
        ? api.toggleExtension(ext.id, !ext.enabled)
        : Promise.reject(new Error('Extension controls are unavailable'));
      toggleRequest.then(function () {
        renderExtensionStore();
        renderExtensionToolbar();
      }).catch(function (err) {
        toggleBtn.disabled = false;
        notify('Toggle failed: ' + errorMessage(err), 'error');
      });
    });
    actions.appendChild(toggleBtn);

    var removeBtn = createElement('button', 'ext-card-remove', 'Remove');
    removeBtn.type = 'button';
    removeBtn.addEventListener('click', function () {
      removeBtn.disabled = true;
      removeBtn.textContent = 'Removing…';
      const removeRequest = typeof api.uninstallExtension === 'function'
        ? api.uninstallExtension(ext.id)
        : Promise.reject(new Error('Extension controls are unavailable'));
      removeRequest.then(function () {
        renderExtensionStore();
        renderExtensionToolbar();
      }).catch(function (err) {
        removeBtn.disabled = false;
        removeBtn.textContent = 'Remove';
        notify('Uninstall failed: ' + errorMessage(err), 'error');
      });
    });
    actions.appendChild(removeBtn);
  } else {
    var isInstalling = state.installingExtensions.has(ext.id);
    var alreadyInstalled = ext.installed;
    var installBtn = createElement('button', 'ext-card-install', '');
    installBtn.type = 'button';

    if (alreadyInstalled) {
      installBtn.textContent = '✓ Installed';
      installBtn.classList.add('installed');
      installBtn.disabled = true;
    } else if (isInstalling) {
      installBtn.textContent = 'Installing…';
      installBtn.classList.add('installing');
      installBtn.disabled = true;
    } else {
      installBtn.textContent = 'Install';
      installBtn.addEventListener('click', function () {
        state.installingExtensions.add(ext.id);
        installBtn.textContent = 'Installing…';
        installBtn.classList.add('installing');
        installBtn.disabled = true;
        showExtStoreStatus('Downloading ' + ext.name + '…');
        const installRequest = typeof api.installExtensionFromStore === 'function'
          ? api.installExtensionFromStore(ext.id)
          : Promise.reject(new Error('Extension store is unavailable'));
        installRequest.then(function (result) {
          state.installingExtensions.delete(ext.id);
          showExtStoreStatus(ext.name + ' installed successfully!');
          renderExtensionStore();
          renderExtensionToolbar();
          setTimeout(hideExtStoreStatus, 3000);
        }).catch(function (err) {
          state.installingExtensions.delete(ext.id);
          installBtn.textContent = 'Retry';
          installBtn.classList.remove('installing');
          installBtn.disabled = false;
          showExtStoreStatus('Install failed: ' + errorMessage(err));
        });
      });
    }
    actions.appendChild(installBtn);
  }
  card.appendChild(actions);
  return card;
}


function showExtStoreStatus(msg) {
  els.extStoreStatus.textContent = msg;
  setHidden(els.extStoreStatus, false);
}

function hideExtStoreStatus() {
  setHidden(els.extStoreStatus, true);
}

function renderStoreTabEmpty(container, message) {
  clearNode(container);
  var p = createElement('p', 'ext-store-empty', message);
  var hint = createElement('span', 'ext-store-hint');
  hint.textContent = 'Extensions require an active internet connection to install.';
  p.appendChild(document.createElement('br'));
  p.appendChild(hint);
  container.appendChild(p);
}

async function renderExtensionStore() {
  var searchQuery = (els.extStoreSearch ? els.extStoreSearch.value || '' : '').trim().toLowerCase();
  var activeCategory = state.extensionStoreCategory || 'All';

  if (state.extensionStoreTab === 'featured') {
    setHidden(els.extStoreFeatured, false);
    setHidden(els.extStoreInstalled, true);
    // Show category pills only on featured tab.
    if (els.extCategoryFilter) setHidden(els.extCategoryFilter, false);
  } else {
    setHidden(els.extStoreFeatured, true);
    setHidden(els.extStoreInstalled, false);
    // Hide category pills on installed tab.
    if (els.extCategoryFilter) setHidden(els.extCategoryFilter, true);
  }

  var tabs = els.extStoreTabs.querySelectorAll('.ext-store-tab');
  tabs.forEach(function (t) {
    t.classList.toggle('active', t.dataset.tab === state.extensionStoreTab);
    t.setAttribute('aria-selected', t.dataset.tab === state.extensionStoreTab ? 'true' : 'false');
  });

  // Update Web Store search link.
  if (els.extWebstoreLink && searchQuery) {
    els.extWebstoreLink.href = 'https://chromewebstore.google.com/search/' + encodeURIComponent(searchQuery);
  } else if (els.extWebstoreLink) {
    els.extWebstoreLink.href = 'https://chromewebstore.google.com/';
  }

  if (state.extensionStoreTab === 'featured' || searchQuery) {
    clearNode(els.extStoreFeatured);
    var loader = createElement('div', 'ext-store-loader');
    var spinner = createElement('span', 'ext-spinner');
    spinner.setAttribute('aria-hidden', 'true');
    loader.appendChild(spinner);
    loader.appendChild(createElement('span', '', 'Loading extensions…'));
    els.extStoreFeatured.appendChild(loader);
    setHidden(els.extStoreFeatured, false);
    setHidden(els.extStoreInstalled, true);

    try {
      var featured = searchQuery
        ? await api.searchExtensions(searchQuery)
        : await api.getFeaturedExtensions();
      clearNode(els.extStoreFeatured);

      // Apply category filter.
      var filtered = featured;
      if (activeCategory && activeCategory !== 'All') {
        filtered = (featured || []).filter(function (ext) {
          return (ext.category || '').toLowerCase() === activeCategory.toLowerCase();
        });
      }

      if (!filtered || !filtered.length) {
        var emptyMsg = searchQuery
          ? 'No extensions found for "' + searchQuery + '".'
          : activeCategory !== 'All'
            ? 'No ' + activeCategory + ' extensions in the featured list.'
            : 'No extensions available.';
        renderStoreTabEmpty(els.extStoreFeatured, emptyMsg);
      } else {
        filtered.forEach(function (ext) {
          els.extStoreFeatured.appendChild(renderExtensionCard(ext, false));
        });
      }
    } catch (error) {
      clearNode(els.extStoreFeatured);
      renderStoreTabEmpty(els.extStoreFeatured, 'Could not load extensions. Check your connection.');
    }
  }

  if (state.extensionStoreTab === 'installed') {
    clearNode(els.extStoreInstalled);
    setHidden(els.extStoreFeatured, true);
    setHidden(els.extStoreInstalled, false);

    try {
      var installed = await api.getInstalledExtensions();
      // Update installed badge.
      if (els.extInstalledBadge) {
        var installedCount = installed ? installed.length : 0;
        els.extInstalledBadge.textContent = String(installedCount);
        setHidden(els.extInstalledBadge, installedCount === 0);
      }
      if (!installed || !installed.length) {
        renderStoreTabEmpty(els.extStoreInstalled, 'No extensions installed. Browse the Featured tab to get started.');
      } else {
        var hasMatches = false;
        installed.forEach(function (ext) {
          if (searchQuery && !(ext.name || '').toLowerCase().includes(searchQuery)) return;
          hasMatches = true;
          els.extStoreInstalled.appendChild(renderExtensionCard(ext, true));
        });
        if (!hasMatches) {
          renderStoreTabEmpty(els.extStoreInstalled, 'No installed extensions match "' + searchQuery + '".');
        }
      }
    } catch (error) {
      renderStoreTabEmpty(els.extStoreInstalled, 'Could not load installed extensions.');
    }
  } else {
    // Update badge even when not on installed tab.
    try {
      var allInstalled = await api.getInstalledExtensions();
      if (els.extInstalledBadge) {
        var count = allInstalled ? allInstalled.length : 0;
        els.extInstalledBadge.textContent = String(count);
        setHidden(els.extInstalledBadge, count === 0);
      }
    } catch (e) { /* ignore */ }
  }
}


let extensionToolbarRenderToken = 0;

async function renderExtensionToolbar() {
  if (!els.extensionToolbar) return;
  const renderToken = ++extensionToolbarRenderToken;
  clearNode(els.extensionToolbar);
  try {
    var installed = await api.getInstalledExtensions();
    if (renderToken !== extensionToolbarRenderToken) return;
    if (!installed || !installed.length) return;
    var hasEnabled = false;
    installed.forEach(function (ext) {
      if (!ext.enabled) return;
      hasEnabled = true;
      var btn = document.createElement('button');
      btn.className = 'extension-toolbar-icon';
      btn.title = ext.name;
      btn.type = 'button';
      btn.setAttribute('aria-label', ext.name + ' extension');
      btn.setAttribute('data-ext-id', ext.id);

      if (ext.icon) {
        var img = document.createElement('img');
        img.src = ext.icon;
        img.alt = '';
        img.draggable = false;
        img.onerror = function () {
          var fb = document.createElement('span');
          fb.className = 'ext-icon-fallback';
          fb.textContent = (ext.name || '?').charAt(0).toUpperCase();
          if (this.parentElement) {
            this.remove();
            this.parentElement.appendChild(fb);
          }
        };
        btn.appendChild(img);
      } else {
        var fbSpan = document.createElement('span');
        fbSpan.className = 'ext-icon-fallback';
        fbSpan.textContent = (ext.name || '?').charAt(0).toUpperCase();
        btn.appendChild(fbSpan);
      }

      // Opera-style popup: opens a native floating window near the button.
      btn.addEventListener('click', async function (e) {
        e.stopPropagation();
        // Mark button as active while popup is open.
        btn.classList.toggle('active');
        try {
          // Get screen-space coordinates of the button's bottom-left corner.
          var rect = btn.getBoundingClientRect();
          var screenX = Math.round(rect.left + window.screenX);
          var screenY = Math.round(rect.bottom + window.screenY);

          if (api.openExtensionPopup) {
            var result = await api.openExtensionPopup(ext.id, screenX, screenY);
            if (result && !result.success && !result.canceled) {
              if (result.reason === 'no-popup') {
                notify(ext.name + ' has no popup page. Check the Extension Store to configure it.', 'info');
              } else {
                notify('Could not open ' + ext.name + ': ' + (result.reason || 'Unknown error'), 'error');
              }
            }
          } else {
            // Fallback: open in new tab if IPC not available.
            var popup = await api.getExtensionPopup(ext.id);
            if (popup && popup.url) {
              invokeOptional('newTab', popup.url);
            } else {
              var optUrl = await api.getExtensionOptionsUrl(ext.id);
              if (optUrl) invokeOptional('newTab', optUrl);
              else notify(ext.name + ' has no popup or options page.', 'info');
            }
          }
        } catch (err) {
          notify('Extension error: ' + errorMessage(err), 'error');
        }
        // Remove active class after a brief delay.
        setTimeout(function () { btn.classList.remove('active'); }, 300);
      });
      els.extensionToolbar.appendChild(btn);
    });
    if (!hasEnabled) {
      var hint = document.createElement('span');
      hint.className = 'extension-toolbar-hint';
      hint.textContent = 'No extensions enabled';
      els.extensionToolbar.appendChild(hint);
    }
  } catch (error) { /* extensions may not be available */ }
}

// Extension Store event handlers and tab switching.
if (els.btnExtensions) {
  els.btnExtensions.addEventListener('click', function () {
    if (state.extensionStoreOpen) closeExtensionStore();
    else openExtensionStore();
  });
}

if (els.btnCloseExtStore) {
  els.btnCloseExtStore.addEventListener('click', closeExtensionStore);
}

if (els.extStoreBackdrop) {
  els.extStoreBackdrop.addEventListener('click', closeExtensionStore);
}

if (els.extStoreTabs) {
  els.extStoreTabs.addEventListener('click', function (e) {
    var tab = e.target.closest('.ext-store-tab');
    if (!tab || !tab.dataset.tab) return;
    state.extensionStoreTab = tab.dataset.tab;
    renderExtensionStore();
  });
}

if (els.extStoreSearch) {
  var extSearchTimer = null;
  els.extStoreSearch.addEventListener('input', function () {
    if (extSearchTimer) clearTimeout(extSearchTimer);
    extSearchTimer = setTimeout(function () {
      extSearchTimer = null;
      renderExtensionStore();
    }, 300);
  });
}

if (els.btnInstallExtFile) {
  els.btnInstallExtFile.addEventListener('click', function () {
    showExtStoreStatus('Opening file picker…');
    const installRequest = typeof api.installExtensionFromFile === 'function'
      ? api.installExtensionFromFile()
      : Promise.reject(new Error('Extension installer is unavailable'));
    installRequest.then(function (result) {
      if (result && result.canceled) {
        hideExtStoreStatus();
        return;
      }
      var name = result && result.name ? result.name : 'Extension';
      showExtStoreStatus(name + ' installed!');
      renderExtensionStore();
      renderExtensionToolbar();
      setTimeout(hideExtStoreStatus, 3000);
    }).catch(function (err) {
      showExtStoreStatus('Install failed: ' + errorMessage(err));
      setTimeout(hideExtStoreStatus, 5000);
    });
  });
}

// Category filter pills.
if (els.extCategoryFilter) {
  els.extCategoryFilter.addEventListener('click', function (e) {
    var pill = e.target.closest('.ext-category-pill');
    if (!pill) return;
    // Update active pill.
    var allPills = els.extCategoryFilter.querySelectorAll('.ext-category-pill');
    allPills.forEach(function (p) { p.classList.remove('active'); });
    pill.classList.add('active');
    state.extensionStoreCategory = pill.dataset.category || 'All';
    renderExtensionStore();
  });
}

// Chrome Web Store link — open in new browser tab.
if (els.extWebstoreLink) {
  els.extWebstoreLink.addEventListener('click', function (e) {
    e.preventDefault();
    var href = els.extWebstoreLink.href || 'https://chromewebstore.google.com/';
    invokeOptional('newTab', href);
    closeExtensionStore();
  });
}


if (typeof api.on === 'function') {
  api.on('extension-installed', function () {
    renderExtensionStore();
    renderExtensionToolbar();
  });

  api.on('extension-status-changed', function () {
    renderExtensionToolbar();
  });
}

initialize().catch(function (error) {
  notify('Renderer initialization failed: ' + errorMessage(error), 'error', 8000);
});

// Load extension toolbar on startup.
renderExtensionToolbar();
