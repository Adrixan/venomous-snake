import React, { useEffect, useRef, useCallback, useImperativeHandle, forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { EditorState, Compartment } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
} from '@codemirror/view';
import { python } from '@codemirror/lang-python';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from '@codemirror/autocomplete';
import { terminalTheme, syntaxTheme } from './terminalTheme';
import './terminal.css';

export interface TerminalEditorHandle {
  insertAtCursor: (text: string) => void;
  deleteAtCursor: () => void;
}

interface TerminalEditorProps {
  initialCode?: string;
  readOnlyRanges?: Array<{ from: number; to: number }>;
  onRun: (code: string) => void;
  onSubmit?: (code: string) => void;
  onChange?: (code: string) => void;
  disabled?: boolean;
  isAndroid?: boolean;
}

function TerminalEditorInner(
  {
    initialCode = '',
    readOnlyRanges,
    onRun,
    onSubmit,
    onChange,
    disabled = false,
    isAndroid = false,
  }: TerminalEditorProps,
  ref: React.ForwardedRef<TerminalEditorHandle>,
): React.JSX.Element {
  const { t } = useTranslation('ui');
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const readOnlyCompartment = useRef(new Compartment());
  const onRunRef = useRef(onRun);
  const onSubmitRef = useRef(onSubmit);
  const onChangeRef = useRef(onChange);

  onRunRef.current = onRun;
  onSubmitRef.current = onSubmit;
  onChangeRef.current = onChange;

  // Dynamically update readOnly when disabled prop changes
  useEffect(() => {
    const view = viewRef.current;
    if (view) {
      view.dispatch({
        effects: readOnlyCompartment.current.reconfigure(EditorState.readOnly.of(disabled)),
      });
    }
  }, [disabled]);

  const handleRunClick = useCallback(() => {
    const view = viewRef.current;
    if (view) {
      onRunRef.current(view.state.doc.toString());
    }
  }, []);

  const handleSubmitClick = useCallback(() => {
    const view = viewRef.current;
    if (view) {
      onSubmitRef.current?.(view.state.doc.toString());
    }
  }, []);

  useImperativeHandle(ref, () => ({
    insertAtCursor: (text: string) => {
      const view = viewRef.current;
      if (!view) return;
      const { from, to } = view.state.selection.main;
      view.dispatch({
        changes: { from, to, insert: text },
        selection: { anchor: from + text.length },
      });
      view.focus();
    },
    deleteAtCursor: () => {
      const view = viewRef.current;
      if (!view) return;
      const { from, to } = view.state.selection.main;
      if (from !== to) {
        view.dispatch({ changes: { from, to, insert: '' }, selection: { anchor: from } });
      } else if (from > 0) {
        view.dispatch({ changes: { from: from - 1, to: from } });
      }
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const extensions = [
      lineNumbers(),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      history(),
      closeBrackets(),
      autocompletion(),
      python(),
      EditorState.phrases.of({
        Completions: t('terminal.editor.phrases.completions'),
        'Selection deleted': t('terminal.editor.phrases.selection_deleted'),
        'Control character': t('terminal.editor.phrases.control_character'),
        close: t('terminal.editor.phrases.close'),
      }),
      terminalTheme,
      syntaxTheme,
      keymap.of([
        {
          key: 'Ctrl-Enter',
          mac: 'Cmd-Enter',
          run: (view) => {
            onRunRef.current(view.state.doc.toString());
            return true;
          },
        },
        indentWithTab,
        ...closeBracketsKeymap,
        ...defaultKeymap,
        ...historyKeymap,
        ...completionKeymap,
      ]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          onChangeRef.current?.(update.state.doc.toString());
        }
      }),
      readOnlyCompartment.current.of(EditorState.readOnly.of(disabled)),
      // On Android with custom keyboard, suppress the system IME
      EditorView.contentAttributes.of({
        inputmode: isAndroid ? 'none' : 'text',
        enterkeyhint: 'done',
        autocapitalize: 'off',
        autocorrect: 'off',
        spellcheck: 'false',
        tabindex: '0',
        'aria-label': t('terminal.editor.aria'),
      }),
    ];

    if (readOnlyRanges && readOnlyRanges.length > 0) {
      const ranges = readOnlyRanges;
      extensions.push(
        EditorState.changeFilter.of((tr) => {
          let dominated = false;
          tr.changes.iterChanges((fromA, toA) => {
            for (const range of ranges) {
              if (fromA < range.to && toA > range.from) {
                dominated = true;
              }
            }
          });
          return !dominated;
        }),
      );
    }

    const state = EditorState.create({
      doc: initialCode,
      extensions,
    });

    const view = new EditorView({ state, parent: container });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`terminal-editor-wrapper${isAndroid ? ' android-custom-kb' : ''}`}>
      <div ref={containerRef} className="terminal-editor-cm" />
      <div data-tutorial="run-submit-buttons" className="terminal-editor-toolbar">
        <button
          className="terminal-btn terminal-btn-run"
          onClick={handleRunClick}
          disabled={disabled}
          aria-label={t('terminal.editor.run_aria')}
        >
          {t('terminal.editor.run')}
        </button>
        {onSubmit !== undefined && (
          <button
            className="terminal-btn terminal-btn-submit"
            onClick={handleSubmitClick}
            disabled={disabled}
            aria-label={t('terminal.editor.submit_aria')}
          >
            {t('terminal.editor.submit')}
          </button>
        )}
        <span style={{ fontSize: '11px', color: 'var(--term-muted)' }}>
          {t('terminal.run_shortcut')}
        </span>
      </div>
    </div>
  );
}

export const TerminalEditor = React.memo(forwardRef(TerminalEditorInner));
