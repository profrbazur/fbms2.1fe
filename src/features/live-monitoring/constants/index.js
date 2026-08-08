export const LIVE_MONITORING_PAGE_SIZE = 10;

/**
 * The one shared polling-interval constant this phase's "Real-Time
 * Strategy" requires (Version 1: polling only, no WebSockets/SignalR/
 * Socket.IO). Both useLiveMonitoringSummary and useMonitoredTablets read
 * this same value — changing the cadence anywhere changes it everywhere.
 * A future phase can replace the setInterval this constant drives with a
 * WebSocket subscription without changing any consumer's public shape
 * (both hooks already just expose { ...data, reload }).
 */
export const LIVE_MONITORING_POLL_INTERVAL_MS = 30_000;

export const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'Offline' },
  { value: 'inactive', label: 'Inactive' },
];

export const STATUS_BADGE_CONFIG = {
  online: { variant: 'success', label: 'Online' },
  offline: { variant: 'warning', label: 'Offline' },
  inactive: { variant: 'danger', label: 'Inactive' },
};
