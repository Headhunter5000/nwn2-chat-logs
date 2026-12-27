import { StrictMode, type ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import App from './components/App';

const { createRootMock, renderMock } = vi.hoisted(() => {
  const render = vi.fn();
  return {
    createRootMock: vi.fn(() => ({ render })),
    renderMock: render,
  };
});

vi.mock('react-dom/client', () => ({
  createRoot: createRootMock,
}));

vi.mock('./components/App', () => ({
  default: () => <div data-testid="app" />,
}));

vi.mock('./config/i18n.ts', () => ({}));

describe('main', () => {
  it('mounts the app into the root element', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    const root = document.getElementById('root');

    await import('./main');

    expect(createRootMock).toHaveBeenCalledWith(root);
    expect(renderMock).toHaveBeenCalledOnce();
    const strictModeElement = renderMock.mock.calls[0][0] as ReactElement<{
      children: ReactElement;
    }>;
    expect(strictModeElement.type).toBe(StrictMode);
    expect(strictModeElement.props.children.type).toBe(App);
  });
});
