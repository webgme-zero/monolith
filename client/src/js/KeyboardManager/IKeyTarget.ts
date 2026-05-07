/*globals define */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
export default (function () {
  'use strict';

  var IKeyTarget;
  IKeyTarget = function () {};
  IKeyTarget.prototype.onKeyDown = function (this: any, eventArgs: any) {
    this.logger.warn('IKeyTarget.prototype.onKeyDown IS NOT IMPLEMENTED!!! eventArgs: ' + JSON.stringify(eventArgs));
    //return false if handled the keyboard event and it should stop bubbling
  };
  IKeyTarget.prototype.onKeyUp = function (this: any, eventArgs: any) {
    this.logger.warn('IKeyTarget.prototype.onKeyUp IS NOT IMPLEMENTED!!! eventArgs: ' + JSON.stringify(eventArgs));
    //return false if handled the keyboard event and it should stop bubbling
  };
  return IKeyTarget;
})();
