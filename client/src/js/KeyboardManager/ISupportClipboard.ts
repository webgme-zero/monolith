/*globals define */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
export default (function () {
  'use strict';

  var ISupportClipboard;
  ISupportClipboard = function () {};
  ISupportClipboard.prototype.onCopy = function (this: any) {
    this.logger.warn('ISupportClipboard.prototype.onCopy IS NOT IMPLEMENTED!!!');
    return undefined;
  };
  ISupportClipboard.prototype.onPaste = function (this: any, data: any) {
    this.logger.warn('ISupportClipboard.prototype.onPaste IS NOT IMPLEMENTED!!! DATA: ' + data);
  };
  return ISupportClipboard;
})();
