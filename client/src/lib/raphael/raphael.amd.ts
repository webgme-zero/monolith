/**
 * Legacy RequireJS `raphaeljs` entry: load Eve + core + backends, then expose `Raphael`.
 */
import 'eve';
import './raphael.core';
import './raphael.svg_fixed.js';
import './raphael.vml.js';
const RaphaelCtor = (globalThis as typeof globalThis & {
  Raphael?: any;
}).Raphael;
export default RaphaelCtor;
