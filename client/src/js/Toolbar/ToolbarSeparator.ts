/*globals define, _, $ */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 * @author nabana / https://github.com/nabana
 */
import ToolbarItemBase from "./ToolbarItemBase";
export default (function (ToolbarItemBase: any) {
  'use strict';

  var ToolbarSeparator,
    EL_BASE = $('<div class="separator"></div>');
  ToolbarSeparator = function (this: any) {
    this.el = EL_BASE.clone();
  };
  _.extend(ToolbarSeparator.prototype, ToolbarItemBase.prototype);
  return ToolbarSeparator;
})(ToolbarItemBase);
