/*globals define */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
export default (function () {
  'use strict';

  var ToolbarItemBase;
  ToolbarItemBase = function (this: any) {
    this._toolbar = undefined;
  };
  ToolbarItemBase.prototype.show = function (this: any) {
    if (this.el) {
      this.el.show();
    }
  };
  ToolbarItemBase.prototype.hide = function (this: any) {
    if (this.el) {
      this.el.hide();
    }
  };
  ToolbarItemBase.prototype.enabled = function /* enabled */
  () {};
  ToolbarItemBase.prototype.destroy = function (this: any) {
    if (this.el) {
      this.el.remove();
      this.el = undefined;
    }
  };
  return ToolbarItemBase;
})();
