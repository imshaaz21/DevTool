import { render, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { JsonEditorComponent } from '@/components/JsonEditorComponent';

let capturedOptions: any = null;
const mockSet = jest.fn();
const mockGet = jest.fn();
const mockDestroy = jest.fn();
const mockAceSetReadOnly = jest.fn();

jest.mock('jsoneditor', () => {
  return jest.fn().mockImplementation((_container: HTMLElement, options: any) => {
    capturedOptions = options;
    return {
      set: mockSet,
      get: mockGet,
      destroy: mockDestroy,
      aceEditor: {
        setReadOnly: mockAceSetReadOnly,
      },
    };
  });
});

jest.mock('jsoneditor/dist/jsoneditor.css', () => ({}));

describe('JsonEditorComponent', () => {
  beforeEach(() => {
    capturedOptions = null;
    mockSet.mockReset();
    mockGet.mockReset();
    mockDestroy.mockReset();
    mockAceSetReadOnly.mockReset();
  });

  it('initializes JSONEditor, propagates valid edits, and handles invalid JSON', () => {
    const onChange = jest.fn();
    const onValidationChange = jest.fn();
    const initialJson = { a: 1 };

    const { unmount } = render(
      <JsonEditorComponent
        json={initialJson}
        onChange={onChange}
        onValidationChange={onValidationChange}
        mode="code"
        readOnly={false}
      />
    );

    expect(mockSet).toHaveBeenCalledWith(initialJson);
    expect(mockAceSetReadOnly).toHaveBeenCalledWith(false);
    expect(capturedOptions.onEditable()).toBe(true);

    // Valid edit
    mockGet.mockReturnValue({ a: 2 });
    act(() => {
      capturedOptions.onChange();
    });
    expect(onValidationChange).toHaveBeenCalledWith(true);
    expect(onChange).toHaveBeenCalledWith({ a: 2 });

    // Invalid JSON mid-edit
    mockGet.mockImplementation(() => {
      throw new Error('Parse error');
    });
    act(() => {
      capturedOptions.onChange();
    });
    expect(onValidationChange).toHaveBeenCalledWith(false);
    expect(onChange).toHaveBeenCalledTimes(1);

    unmount();
    expect(mockDestroy).toHaveBeenCalledTimes(1);
  });

  it('locks editing and suppresses onChange when readOnly is true', () => {
    const onChange = jest.fn();
    render(
      <JsonEditorComponent
        json={{ a: 1 }}
        onChange={onChange}
        mode="code"
        readOnly={true}
      />
    );

    expect(capturedOptions.onEditable()).toBe(false);
    expect(mockAceSetReadOnly).toHaveBeenCalledWith(true);

    mockGet.mockReturnValue({ a: 2 });
    act(() => {
      capturedOptions.onChange();
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('updates editor content when json prop changes', () => {
    const onChange = jest.fn();
    const onValidationChange = jest.fn();
    mockGet.mockReturnValue({ a: 1 });

    const { rerender } = render(
      <JsonEditorComponent
        json={{ a: 1 }}
        onChange={onChange}
        onValidationChange={onValidationChange}
      />
    );

    rerender(
      <JsonEditorComponent
        json={{ a: 99 }}
        onChange={onChange}
        onValidationChange={onValidationChange}
      />
    );

    expect(mockSet).toHaveBeenLastCalledWith({ a: 99 });
    expect(onValidationChange).toHaveBeenCalledWith(true);

    // Covers catch branch when editor.get() throws during external json prop update
    mockGet.mockImplementation(() => {
      throw new Error('Invalid intermediate text');
    });
    rerender(
      <JsonEditorComponent
        json={{ a: 100 }}
        onChange={onChange}
        onValidationChange={onValidationChange}
      />
    );
    expect(mockSet).toHaveBeenLastCalledWith({ a: 100 });

    // Covers onError callback
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    capturedOptions.onError(new Error('Editor error'));
    expect(errSpy).toHaveBeenCalled();
    errSpy.mockRestore();
  });
});
