/*globals define, _ */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import iCheckBox from "js/Controls/iCheckBox";
import ToolbarItemBase from "./ToolbarItemBase";
export default (function (iCheckBox: any, ToolbarItemBase: any) {
  'use strict';

  var ToolbarCheckBox;
  ToolbarCheckBox = function (this: any, params: any) {
    iCheckBox.apply(this, [params]);
    this.el.addClass('toolbar-checkbox');
  };
  _.extend(ToolbarCheckBox.prototype, iCheckBox.prototype);
  _.extend(ToolbarCheckBox.prototype, ToolbarItemBase.prototype);
  return ToolbarCheckBox;
})(iCheckBox, ToolbarItemBase);
