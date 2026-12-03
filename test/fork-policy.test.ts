import { afterEach, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({ app: { isPackaged: true } }));
vi.mock('../src/main/logger.js', () => ({ logInfo: vi.fn(), logWarn: vi.fn() }));

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

it('never requests, schedules or installs upstream application updates', async () => {
  vi.useFakeTimers();
  const fetch = vi.fn(() => { throw new Error('Unexpected update request'); });
  vi.stubGlobal('fetch', fetch);
  const updater = await import('../src/main/update.js');
  updater.startUpdateChecks();
  await updater.checkForUpdates();
  await updater.checkForUpdatesIfStale();
  await updater.applyStagedUpdate();
  expect(updater.markInstallOnQuit('99.0.0')).toBe(false);
  expect(updater.installingVersion()).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('does not offer or prepare a companion extension update', async () => {
  const extension = await import('../src/main/extension-path.js');
  extension.setShippedExtensionBuildForTest('new-build');
  expect(extension.extensionUpdateOffer('old-build')).toBeNull();
  expect(extension.prepareExtensionUpdate('old-build')).toBeNull();
});
