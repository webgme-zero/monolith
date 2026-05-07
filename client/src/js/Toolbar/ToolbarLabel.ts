/*globals define, _, $ */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import ToolbarItemBase from "./ToolbarItemBase";
export default (function (ToolbarItemBase: any) {
  'use strict';

  var ToolbarLabel,
    EL_BASE = $('<div class="toolbar-label"></div>');
  ToolbarLabel = function /* params */
  (this: any) {
    this.el = EL_BASE.clone();
  };
  _.extend(ToolbarLabel.prototype, ToolbarItemBase.prototype);
  ToolbarLabel.prototype.text = function (this: any, text: any, noToolbarRefresh: any) {
    if (this.el) {
      this.el.text(text);
      if (noToolbarRefresh !== true) {
        this._toolbar.refresh();
      }
    }
  };
  return ToolbarLabel;
})(ToolbarItemBase);
