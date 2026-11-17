'use client';
/** CodeMirror 6 editor. Loaded lazily (see CodeViews) so it never blocks first paint. */
import CodeMirror from '@uiw/react-codemirror';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import { useMemo } from 'react';

export type EditorLanguage = 'python' | 'js' | 'html' | 'css';

const LANG = { python, js: javascript, html, css } as const;

// Bitborne's own editor theme: the app's warm palette, no blues.
const CREAM = '#fff3dc', LIME = '#c8ff2e', PINK = '#ff4fa3', TANG = '#ff7a1a', SUN = '#ffd23f', MUTED = '#8f8371';

const surface = EditorView.theme({
  '&': { color: CREAM, backgroundColor: '#0a0807' },
  '.cm-content': { caretColor: LIME },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: LIME, borderLeftWidth: '2px' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': { backgroundColor: 'rgba(255, 79, 163, 0.32)' },
  '.cm-gutters': { backgroundColor: 'transparent', color: '#5c5346', border: 'none' },
  '.cm-matchingBracket, .cm-nonmatchingBracket': { backgroundColor: 'rgba(255, 210, 63, 0.25)', outline: 'none' },
}, { dark: true });

const colours = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.moduleKeyword], color: PINK, fontWeight: '700' },
  { tag: [t.string, t.special(t.string), t.attributeValue], color: LIME },
  { tag: [t.number, t.bool, t.null, t.atom, t.unit, t.color], color: TANG },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.className, t.tagName, t.propertyName], color: SUN },
  { tag: [t.comment, t.lineComment, t.blockComment, t.meta], color: MUTED, fontStyle: 'italic' },
  { tag: [t.operator, t.punctuation, t.bracket, t.angleBracket], color: '#d9c9a8' },
  { tag: [t.attributeName, t.typeName, t.self], color: '#ffa3cd' },
  { tag: t.invalid, color: '#ff4d2e' },
]);

export default function CodeEditor({ value, onChange, language, label, minHeight = '180px' }: {
  value: string; onChange: (v: string) => void; language: EditorLanguage; label: string; minHeight?: string;
}) {
  const extensions = useMemo(() => [
    LANG[language](),
    surface,
    syntaxHighlighting(colours),
    EditorView.lineWrapping,
    EditorView.contentAttributes.of({ 'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
  ], [language, label]);

  return (
    <CodeMirror
      value={value} onChange={onChange} theme="none" extensions={extensions} minHeight={minHeight} maxHeight="46vh"
      basicSetup={{ foldGutter: false, highlightActiveLine: false, highlightActiveLineGutter: false, autocompletion: false, tabSize: language === 'python' ? 4 : 2 }}
      indentWithTab
    />
  );
}
