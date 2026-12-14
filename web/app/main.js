// The bundle's entry point: starts the console with the configuration
// index.gsp embeds as JSON. Module scripts run once the document is parsed,
// so the element is there.
import { App } from './app.js';

App.start(JSON.parse(document.getElementById('console-config').textContent));
