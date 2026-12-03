'use client';

import { useEffect, useRef } from 'react';
import JSONEditor, { JSONEditorOptions } from 'jsoneditor';
import 'jsoneditor/dist/jsoneditor.css';

interface JsonEditorProps {
    json: any;
    onChange: (json: any) => void;
    onValidationChange?: (isValid: boolean) => void;
    mode?: 'tree' | 'code' | 'view' | 'form' | 'text';
    height?: string;
    readOnly?: boolean;
}

export function JsonEditorComponent({
    json,
    onChange,
    onValidationChange,
    mode = 'code',
    height = '400px',
    readOnly = false
}: JsonEditorProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const editorRef = useRef<JSONEditor | null>(null);
    const onChangeRef = useRef(onChange);
    const onValidationChangeRef = useRef(onValidationChange);
    const jsonRef = useRef(json);

    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
        onValidationChangeRef.current = onValidationChange;
    }, [onValidationChange]);

    useEffect(() => {
        jsonRef.current = json;
    }, [json]);

    useEffect(() => {
        if (!containerRef.current) return;

        const options: JSONEditorOptions = {
            mode: mode,
            modes: ['tree', 'code', 'view', 'form', 'text'], // Allow all modes
            theme: 'ace/theme/chrome', // Light theme
            onEditable: () => !readOnly,
            onChange: () => {
                if (!readOnly) {
                    try {
                        if (editorRef.current) {
                            const updatedJson = editorRef.current.get();
                            onValidationChangeRef.current?.(true);
                            onChangeRef.current(updatedJson);
                        }
                    } catch {
                        onValidationChangeRef.current?.(false);
                    }
                }
            },
            onError: (err: any) => {
                console.error('JSON Editor Error:', err);
            },
            mainMenuBar: true,
            navigationBar: false,
            statusBar: true,
            enableSort: false,
            enableTransform: false,
        };

        editorRef.current = new JSONEditor(containerRef.current, options);
        editorRef.current.set(jsonRef.current);
        (editorRef.current as unknown as { aceEditor?: { setReadOnly: (v: boolean) => void } })
            .aceEditor?.setReadOnly(readOnly);

        return () => {
            if (editorRef.current) {
                editorRef.current.destroy();
                editorRef.current = null;
            }
        };
    }, [mode, readOnly]);

    // Update editor when json prop changes
    useEffect(() => {
        if (editorRef.current) {
            try {
                const currentJson = editorRef.current.get();
                if (JSON.stringify(currentJson) !== JSON.stringify(json)) {
                    editorRef.current.set(json);
                    onValidationChangeRef.current?.(true);
                }
            } catch {
                editorRef.current.set(json);
                onValidationChangeRef.current?.(true);
            }
        }
    }, [json]);

    return (
        <div
            ref={containerRef}
            style={{ height }}
            className="jsoneditor-react-container border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden"
        />
    );
}
