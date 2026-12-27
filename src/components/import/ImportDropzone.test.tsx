import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import importLogFile from '../../utils/importLogFile';
import { renderWithProviders } from '../../utils/testUtils';
import ImportDropzone from './ImportDropzone';

// ImportModal renders a grommet Layer; render it as a plain div (see DeleteModal.test).
vi.mock('grommet', async () => ({
  ...(await vi.importActual('grommet')),
  Layer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../utils/importLogFile', () => ({
  default: vi.fn(),
}));

const FILE_NAME = 'TestChar (Chatlog) 2021-01-01.log';
const FILE_CONTENT = '[10:00] TestChar says hello';

// react-dropzone wires the file input's onChange to the drop callback,
// so defining files and firing change simulates a drop.
const dropFile = async (name: string, content: BlobPart) => {
  const file = new File([content], name, { type: 'text/html' });
  const input = screen.getByLabelText('file upload');
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  fireEvent.change(input);
};

describe('ImportDropzone', () => {
  beforeEach(() => {
    vi.mocked(importLogFile).mockReset();
  });

  it('reads the dropped file and passes its content to importLogFile', async () => {
    renderWithProviders(<ImportDropzone />);
    await dropFile(FILE_NAME, FILE_CONTENT);
    await waitFor(() =>
      expect(importLogFile).toHaveBeenCalledWith(FILE_NAME, FILE_CONTENT),
    );
  });

  it('keeps the dropzone usable when the import fails', async () => {
    // The component logs import errors via console.error; silence the
    // expected noise and assert on it instead.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failure = new Error('Missing timestamp');
    vi.mocked(importLogFile).mockRejectedValue(failure);
    renderWithProviders(<ImportDropzone />);
    await dropFile(FILE_NAME, 'no timestamp here');
    await waitFor(() => expect(importLogFile).toHaveBeenCalled());
    expect(screen.getByTestId('import-dropzone')).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(failure);
    consoleError.mockRestore();
  });

  it('decodes a Windows-1252 file before importing it', async () => {
    renderWithProviders(<ImportDropzone />);
    // "[10:00] ä" with "ä" as the single byte 0xE4
    const bytes = new Uint8Array([...new TextEncoder().encode('[10:00] '), 0xe4]);
    await dropFile(FILE_NAME, bytes);
    await waitFor(() =>
      expect(importLogFile).toHaveBeenCalledWith(FILE_NAME, '[10:00] ä'),
    );
  });

  it('shows the hover hint while a file is dragged over the dropzone', async () => {
    renderWithProviders(<ImportDropzone />);
    const dropzone = screen.getByTestId('import-dropzone').parentElement;
    if (!dropzone) throw new Error('Dropzone not found');
    const file = new File([FILE_CONTENT], FILE_NAME, { type: 'text/html' });
    const dataTransfer = { files: [file], items: [], types: ['Files'] };

    fireEvent.dragEnter(dropzone, { dataTransfer });
    expect(await screen.findByText('component.import_dropzone.hint_hovered')).toBeInTheDocument();

    fireEvent.dragLeave(dropzone, { dataTransfer });
    expect(await screen.findByText('component.import_dropzone.hint_default')).toBeInTheDocument();
  });

  it('logs aborted and failed file reads', async () => {
    const readers: MockFileReader[] = [];
    class MockFileReader {
      onabort: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onload: (() => void) | null = null;

      constructor() {
        readers.push(this);
      }

      readAsArrayBuffer() {}
    }

    vi.stubGlobal('FileReader', MockFileReader);
    const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => {});

    try {
      renderWithProviders(<ImportDropzone />);
      await dropFile(FILE_NAME, FILE_CONTENT);
      await waitFor(() => expect(readers).toHaveLength(1));

      act(() => {
        readers[0].onabort?.();
        readers[0].onerror?.();
      });

      expect(consoleLog).toHaveBeenCalledWith('file reading was aborted');
      expect(consoleLog).toHaveBeenCalledWith('file reading has failed');
    } finally {
      consoleLog.mockRestore();
      vi.unstubAllGlobals();
    }
  });
});
