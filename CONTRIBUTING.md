# Contributing

The console's front end is plain JavaScript: ES modules under `web/app`,
bundled by [esbuild](https://esbuild.github.io/) into one module script.
[Gulp](https://gulpjs.com/) drives the build: it bundles the scripts, compiles
the LESS, and copies the result into the plugin along with the GSP fragments
that link it.

## Building

1. Change to the project's root directory.
1. Install project dependencies with `npm ci`.
1. Build the resources into the plugin with `npm run grails:release`, or
   `npm run grails:debug` for an unminified build with a source map.

## NPM tasks

| Task | Description |
| --- | --- |
| test           | Runs the Jasmine specs in jsdom. |
| grails:debug   | Builds the debug resources and copies them into the plugin. |
| grails:release | Builds the release resources and copies them into the plugin. |
| watch          | Rebuilds the debug resources into the plugin whenever `web/` changes. |

## File structure
    .
    │── app             # demo app, which runs the console
    │── plugin          # plugin
    ├── web                 # the console's web resources
    │   ├── app             # ES modules; main.js is the entry point
    │   │   ├── editor      # CodeMirror editor and themes
    │   │   ├── entities    # settings, files and the file stores
    │   │   ├── files       # scripts pane and save-as dialog
    │   │   ├── main        # page layout, header, settings menu, help, routing
    │   │   ├── result      # results pane
    │   │   └── util        # View, Model, html`` templates, requests, DOM helpers
    │   ├── img
    │   ├── spec            # Jasmine specs, mirroring web/app
    │   └── styles          # less
    ├── gulpfile.js
    └── package.json

Views extend `View` (`web/app/util/view.js`) and render a template function
from the `templates.js` beside them. Templates are `html` tagged template
literals (`web/app/util/html.js`), which escape every interpolated value unless
it is itself markup. CodeMirror is imported by bare specifier: in the browser
the import map in `index.gsp` resolves it to the plugin's webjars, and in the
specs esbuild bundles it from `node_modules`.

## Running

When developing, use `app`: build the resources with `npm run grails:debug`,
then start it with `./gradlew :app:bootRun` and open `/console`.
