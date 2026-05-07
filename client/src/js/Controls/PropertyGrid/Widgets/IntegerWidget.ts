/*globals define, $*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import WidgetBase from "js/Controls/PropertyGrid/Widgets/WidgetBase";
export default (function (WidgetBase: any) {
  'use strict';

  var IntegerWidget,
    INPUT_BASE = $('<input/>', {
      type: 'number',
      step: '1'
    });
  IntegerWidget = function (this: any, propertyDesc: any) {
    var self = this,
      attr;
    WidgetBase.call(this, propertyDesc);
    this._input = INPUT_BASE.clone();
    this._input.val(this.propertyValue);
    if (typeof propertyDesc.minValue === 'number') {
      attr = {};
      attr.min = propertyDesc.minValue;
    }
    if (typeof propertyDesc.maxValue === 'number') {
      attr = attr || {};
      attr.max = propertyDesc.maxValue;
    }
    if (attr) {
      this._input.attr(attr);
    }
    this._input.on('change click', function /* e */
    () {
      self._onChange();
    });
    this._input.on('blur', function /* e */
    () {
      self._onBlur();
    });
    this._input.on('keydown', function (this: any, e: any) {
      if (e.keyCode === 13) {
        this.blur();
      }
    });
    this.el.append(this._input);
  };
  IntegerWidget.prototype = Object.create(WidgetBase.prototype);
  IntegerWidget.prototype.constructor = IntegerWidget;
  IntegerWidget.prototype.setValue = function (this: any, v: any) {
    WidgetBase.prototype.setValue.call(this, v);
    this.updateDisplay();
    return this;
  };
  IntegerWidget.prototype._onChange = function (this: any) {
    var currentVal = this._input.val();
    currentVal = parseFloat(currentVal);
    if (isNaN(currentVal)) {
      this._input.val(this.getValue());
    } else {
      this.setValue(Math.round(currentVal));
    }
  };
  IntegerWidget.prototype._onBlur = function (this: any) {
    this._onChange();
    this.fireFinishChange();
  };
  IntegerWidget.prototype.setReadOnly = function (this: any, isReadOnly: any) {
    WidgetBase.prototype.setReadOnly.call(this, isReadOnly);
    if (this._isReadOnly === true) {
      this._input.attr('disabled', 'disabled');
    } else {
      this._input.removeAttr('disabled');
    }
  };
  IntegerWidget.prototype.destroy = function (this: any) {
    this._input.off('change');
    this._input.off('blur');
    this._input.off('keydown');
    WidgetBase.prototype.destroy.call(this);
  };
  IntegerWidget.prototype.focus = function (this: any) {
    this._input.focus();
  };
  return IntegerWidget;
})(WidgetBase);
