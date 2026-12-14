import { deleteSync } from 'del';

import { build } from './grails-builder.js';
import { paths } from './paths.js';

// Emits a GSP expression building the webjar's URL: the version comes from the
// runtime classpath (webjars carrying a build-time version fall back to it; the
// ones the Grails BOM manages have none), and the base from
// grails.plugin.console.webjars.baseUrl, so an app can serve these files from a
// CDN it already mirrors static files to. Resolution can only fail when the app
// has excluded the dependency outright — in which case the link would 404
// whatever version it named.
const webjarUrlExpression = (name, file, defaultVersion) => defaultVersion
    ? `\${org.grails.plugins.console.WebjarVersions.url(request.contextPath, '${name}', '${file}', '${defaultVersion}')}`
    : `\${org.grails.plugins.console.WebjarVersions.url(request.contextPath, '${name}', '${file}')}`;

// The import map must carry a concrete version per specifier, so each is resolved
// from the runtime classpath. A module missing from the classpath yields an empty
// version and a broken URL, which only happens when the app has excluded the
// dependency — the same situation in which it would 404 whatever we wrote.
const importMapEntry = m =>
    `    "${m.specifier}": "${webjarUrlExpression(m.webjar, m.file)}"`;

const moduleShim = modules => [
    '<script type="importmap">',
    '{',
    '  "imports": {',
    modules.map(importMapEntry).join(',\n'),
    '  }',
    '}',
    '</script>',
    '<script type="module">',
    '  import { EditorState, Compartment } from "@codemirror/state"',
    '  import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from "@codemirror/view"',
    '  import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands"',
    '  import { bracketMatching, indentUnit, syntaxHighlighting, defaultHighlightStyle, HighlightStyle,',
    '      foldGutter, foldKeymap, indentOnInput, syntaxTree } from "@codemirror/language"',
    '  import { autocompletion, CompletionContext } from "@codemirror/autocomplete"',
    '  import { tags } from "@lezer/highlight"',
    '  import { groovy } from "codemirror-lang-groovy"',
    '  import { oneDark } from "@codemirror/theme-one-dark"',
    '  // the classic console bundle reads this on jQuery ready, which is after',
    '  // deferred module scripts have run',
    '  window.CM6 = { EditorState, EditorView, Compartment, keymap, lineNumbers,',
    '      highlightActiveLine, highlightActiveLineGutter, defaultKeymap, history,',
    '      historyKeymap, indentWithTab, bracketMatching, indentUnit,',
    '      syntaxHighlighting, defaultHighlightStyle, HighlightStyle, tags, groovy, oneDark,',
    '      foldGutter, foldKeymap, indentOnInput, syntaxTree, autocompletion, CompletionContext }',
    '</script>',
].join('\n');

const options = {
    outputDir:   './plugin/grails-app/views/console/',
    relativeDir: './plugin/src/main/resources/public',
    webDir:      './plugin/src/main/resources/public/console/',
    faviconWrap: path => `<link rel="icon" type="image/png" href="\${resource(file: '${path}')}" />`,
    jsWrap:      path => `<script type="text/javascript" src="\${resource(file: '${path}')}" ></script>`,
    moduleWrap:  path => `<script type="module" src="\${resource(file: '${path}')}" ></script>`,
    cssWrap:     path => `<link rel="stylesheet" media="screen" href="\${resource(file: '${path}')}" />`,
    webjarJsWrap:  webjar => `<script type="text/javascript" src="${webjarUrlExpression(webjar.name, webjar.file, webjar.defaultVersion)}" ></script>`,
    webjarCssWrap: webjar => `<link rel="stylesheet" media="screen" href="${webjarUrlExpression(webjar.name, webjar.file, webjar.defaultVersion)}" />`,
    moduleShim,
    paths:       paths
};

export const grailsCleanTask = (cb) => {
    deleteSync([
        './plugin/src/main/resources/public/**/*',
        './plugin/grails-app/views/console/_*.gsp',
    ]);
    cb();
};

export const grailsDebugTask = () => {
    return build(true, options);
};

export const grailsReleaseTask = () => {
    return build(false, options);
};
