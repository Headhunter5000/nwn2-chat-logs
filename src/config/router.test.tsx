import { afterEach, describe, expect, it, vi } from 'vitest';

const ALWAYS_EXISTING_ROUTES = [
  '/',
  'characters/:char/:date?/:index?',
  '/settings',
];

const getRoutePaths = async (dev: boolean) => {
  vi.stubEnv('DEV', dev);
  vi.resetModules();

  const { default: router } = await import('./router');
  return router.routes[0].children?.map(route => route.path);
};

describe('router', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('registers all routes in development', async () => {
    expect(await getRoutePaths(true)).toEqual([
      ...ALWAYS_EXISTING_ROUTES,
      '/colors',
    ]);
  });

  it('omits only the color palette route outside development', async () => {
    expect(await getRoutePaths(false)).toEqual(ALWAYS_EXISTING_ROUTES);
  });
});
