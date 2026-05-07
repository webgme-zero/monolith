/*globals define*/
/*eslint-env node, browser*/
/*eslint no-console: 0*/
/**
 * @author mmaroti / https://github.com/mmaroti
 */
export default (function () {
  'use strict';

  /**
   * Checks given condition and throws new Error if "falsy".
   * @param {boolean|*} cond
   * @param {string} [msg='ASSERT failed']
   */
  var assert = function (cond: any, msg?: any) {
    if (!cond) {
      var error = new Error(msg || 'ASSERT failed');
      if (typeof TESTING === 'undefined') {
        console.log('Throwing', error.stack);
        console.log();
      }
      throw error;
    }
  };
  return assert;
})();
