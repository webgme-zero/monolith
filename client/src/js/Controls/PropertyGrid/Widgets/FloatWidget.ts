/*globals define, $*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import WidgetBase from "js/Controls/PropertyGrid/Widgets/WidgetBase";
export default (function (WidgetBase: any) {
  'use strict';

  var FloatWidget,
    INPUT_BASE = $('<input/>', {
      type: 'text'
    });
  FloatWidget = function (this: any, propertyDesc: any) {
    var self = this;
    WidgetBase.call(this, propertyDesc);
    this._helpMessage = 'Enter float ';
    this._input = INPUT_BASE.clone();
    this._input.val(this.propertyValue);
    this.min = null;
    if (typeof propertyDesc.minValue === 'number') {
      this.min = propertyDesc.minValue;
      this._helpMessage += '[' + this.min;
    } else {
      this._helpMessage += '(-inf';
    }
    this.max = null;
    if (typeof propertyDesc.maxValue === 'number') {
      this.max = propertyDesc.maxValue;
      this._helpMessage += ', ' + this.max + ']';
    } else {
      this._helpMessage += ', inf)';
    }
    this._input.prop('title', this._helpMessage);
    this._input.on('change', function /* e */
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
  FloatWidget.prototype = Object.create(WidgetBase.prototype);
  FloatWidget.prototype.constructor = FloatWidget;
  FloatWidget.prototype.setValue = function (this: any, v: any) {
    WidgetBase.prototype.setValue.call(this, v);
    this.updateDisplay();
    return this;
  };
  FloatWidget.prototype._onChange = function (this: any) {
    var currentVal = parseFloat(this._input.val());
    if (isNaN(currentVal)) {
      this._input.val(this.getValue());
    } else {
      if (this.min !== null && currentVal < this.min) {
        this._input.val(this.getValue());
      } else if (this.max !== null && currentVal > this.max) {
        this._input.val(this.getValue());
      } else {
        this._input.val(currentVal);
        this.setValue(currentVal);
      }
    }
  };
  FloatWidget.prototype._onBlur = function (this: any) {
    this._onChange();
    this.fireFinishChange();
  };
  FloatWidget.prototype.setReadOnly = function (this: any, isReadOnly: any) {
    WidgetBase.prototype.setReadOnly.call(this, isReadOnly);
    if (this._isReadOnly === true) {
      this._input.attr('disabled', 'disabled');
    } else {
      this._input.removeAttr('disabled');
    }
  };
  FloatWidget.prototype.destroy = function (this: any) {
    this._input.off('change');
    this._input.off('blur');
    this._input.off('keydown');
    WidgetBase.prototype.destroy.call(this);
  };
  FloatWidget.prototype.focus = function (this: any) {
    this._input.focus();
  };
  return FloatWidget;
})(WidgetBase);
