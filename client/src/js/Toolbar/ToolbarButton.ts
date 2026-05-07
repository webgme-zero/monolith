/*globals define, $, _*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import buttonBase from "./ButtonBase";
import ToolbarItemBase from "./ToolbarItemBase";
export default (function (buttonBase: any, ToolbarItemBase: any) {
  'use strict';

  var ToolbarButton;
  ToolbarButton = function (this: any, params: any) {
    this.el = $('<div class="toolbar-button"></div>');
    this._btn = buttonBase.createButton(params);
    this.el.append(this._btn);
  };
  _.extend(ToolbarButton.prototype, ToolbarItemBase.prototype);
  ToolbarButton.prototype.enabled = function (this: any, enabled: any) {
    this._btn.enabled(enabled);
  };
  return ToolbarButton;
})(buttonBase, ToolbarItemBase);
