/*globals define, _, $ */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import buttonBase from "./ButtonBase";
import ToolbarItemBase from "./ToolbarItemBase";
export default (function (buttonBase: any, ToolbarItemBase: any) {
  'use strict';

  var ToolbarToggleButton,
    EL_BASE = $('<div class="toolbar-button"></div>');
  ToolbarToggleButton = function (this: any, params: any) {
    var oClickFn = params.clickFn,
      toggleClickFn,
      btn;
    toggleClickFn = function (this: any, data: any) {
      btn.toggleClass('active');
      if (oClickFn) {
        oClickFn.call(this, data, btn.hasClass('active'));
      }
    };
    params.clickFn = toggleClickFn;
    btn = this._btn = buttonBase.createButton(params);
    this.el = EL_BASE.clone();
    this.el.append(this._btn);
  };
  _.extend(ToolbarToggleButton.prototype, ToolbarItemBase.prototype);
  ToolbarToggleButton.prototype.setToggled = function (this: any, toggled: any) {
    this._btn.removeClass('active');
    if (toggled === true) {
      this._btn.addClass('active');
    }
  };
  ToolbarToggleButton.prototype.enabled = function (this: any, enabled: any) {
    this._btn.enabled(enabled);
  };
  return ToolbarToggleButton;
})(buttonBase, ToolbarItemBase);
