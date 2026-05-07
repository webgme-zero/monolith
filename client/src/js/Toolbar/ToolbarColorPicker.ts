/*globals define, _ */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import ColorPicker from "js/Controls/ColorPicker";
import ToolbarButton from "./ToolbarButton";
export default (function (ColorPicker: any, ToolbarButton: any) {
  'use strict';

  var ToolbarColorPicker;
  ToolbarColorPicker = function (this: any, params: any) {
    var self = this;
    params = params || {};
    params.clickFn = function /*data*/
    () {
      var colorPicker = new ColorPicker({
        'el': self.el
      });
      colorPicker.onColorChanged = function (color: any) {
        if (params && params.colorChangedFn) {
          params.colorChangedFn.call(self, color);
        }
      };
    };
    ToolbarButton.apply(this, [params]);
  };
  _.extend(ToolbarColorPicker.prototype, ToolbarButton.prototype);
  return ToolbarColorPicker;
})(ColorPicker, ToolbarButton);
