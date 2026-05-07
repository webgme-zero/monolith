/*globals define, $*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import WidgetBase from "js/Controls/PropertyGrid/Widgets/WidgetBase";
export default (function (WidgetBase: any) {
  'use strict';

  var BooleanWidget,
    CHECKBOX_BASE = $('<input/>', {
      type: 'checkbox'
    });
  BooleanWidget = function (this: any, propertyDesc: any) {
    var self = this;
    WidgetBase.call(this, propertyDesc);
    this.__checkbox = CHECKBOX_BASE.clone();
    this.__checkbox.prop('checked', this.propertyValue);
    this.__checkbox.on('change', function /* e */
    (this: any) {
      self.setValue($(this).is(':checked'));
      self.fireFinishChange();
    });
    this.updateDisplay();
    this.el.append(this.__checkbox);
  };
  BooleanWidget.prototype = Object.create(WidgetBase.prototype);
  BooleanWidget.prototype.constructor = BooleanWidget;
  BooleanWidget.prototype.updateDisplay = function (this: any) {
    if (this.getValue() === true) {
      this.__checkbox.attr('checked', true);
    } else {
      this.__checkbox.attr('checked', false);
    }
    return WidgetBase.prototype.updateDisplay.call(this);
  };
  BooleanWidget.prototype.setReadOnly = function (this: any, isReadOnly: any) {
    WidgetBase.prototype.setReadOnly.call(this, isReadOnly);
    if (this._isReadOnly === true) {
      this.__checkbox.attr('disabled', 'disabled');
    } else {
      this.__checkbox.removeAttr('disabled');
    }
  };
  return BooleanWidget;
})(WidgetBase);
