/**
 * Vite ESM entry — replaces legacy `main.js` + RequireJS bootstrap.
 * Static assets and vendor CSS are pulled from npm + `src/assets/`.
 */
import _ from 'underscore';
import angular from 'angular';
const g = globalThis as typeof globalThis & {
  _: typeof _;
  angular: typeof angular;
};
g._ = _;
g.angular = angular;
import 'bootstrap/dist/css/bootstrap.min.css';
import 'jquery-ui-dist/jquery-ui.min.css';
import 'font-awesome/css/font-awesome.min.css';

/** Ensure global container exists before `js/start` runs (see legacy `main.js`). */
globalThis.WebGMEGlobal ??= {};
globalThis.WebGMEGlobal.SUPPORTS_TOUCH =
  'ontouchstart' in window || Boolean((navigator as Navigator & { msMaxTouchPoints?: number }).msMaxTouchPoints);
void import('./js/start');
