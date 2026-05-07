/*globals define*/
/*eslint-env node, browser*/
/*eslint no-console: 0*/
/**
 * @author kecso / https://github.com/kecso
 */
import CoreInternalError from "common/core/CoreInternalError";
export default (function (CoreInternalError: any) {
  'use strict';

  var assert = function (cond: any, msg: any) {
    if (!cond) {
      var error = new CoreInternalError(msg || 'ASSERT failed');
      if (typeof TESTING === 'undefined') {
        console.log('Throwing', error.stack);
        console.log();
      }
      throw error;
    }
  };
  return assert;
})(CoreInternalError);
