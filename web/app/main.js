// The bundle's entry point. index.gsp starts the console with App.start(config)
// on jQuery ready, so the application is exposed as a global.
import { App } from './app.js';

window.App = App;
