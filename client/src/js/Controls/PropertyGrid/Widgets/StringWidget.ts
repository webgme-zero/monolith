/*globals define, $*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import WidgetBase from "js/Controls/PropertyGrid/Widgets/WidgetBase";
export default (function (WidgetBase: any) {
  'use strict';

  var StringWidget,
    INPUT_BASE = $('<input/>', {
      type: 'text'
    });
  StringWidget = function (this: any, propertyDesc: any) {
    var self = this;
    WidgetBase.call(this, propertyDesc);
    this.__input = INPUT_BASE.clone();
    this.__input.val(this.propertyValue);
    if (propertyDesc.options && propertyDesc.options.isPassword) {
      this.__isPassword = true;
      this.__input.prop('type', 'password');
      this.__input.css("width", "100%");
    }
    if (propertyDesc.regex) {
      propertyDesc.regexMessage = propertyDesc.regexMessage || 'Value has to match regex: ' + propertyDesc.regex;
      this.__input.attr('pattern', propertyDesc.regex);
      this.__input.attr('title', propertyDesc.regexMessage);
    }
    this.__input.on('keyup change', function (e: any) {
      e.stopPropagation();
      e.preventDefault();
      self.setValue(self.__input.val());
    });
    this.__input.on('blur', function /* e */
    () {
      self.fireFinishChange();
    });
    this.__input.on('keydown', function (this: any, e: any) {
      if (e.keyCode === 13) {
        this.blur();
      }
    });
    this.updateDisplay();
    this.el.append(this.__input);
  };
  StringWidget.prototype = Object.create(WidgetBase.prototype);
  StringWidget.prototype.constructor = StringWidget;
  StringWidget.prototype.updateDisplay = function (this: any) {
    // Stops the caret from moving on account of:
    // keyup -> setValue -> updateDisplay
    if (document.activeElement !== this.__input[0]) {
      this.__input.val(this.getValue());
    }
    return WidgetBase.prototype.updateDisplay.call(this);
  };
  StringWidget.prototype.setReadOnly = function (this: any, isReadOnly: any) {
    WidgetBase.prototype.setReadOnly.call(this, isReadOnly);
    if (this._isReadOnly === true) {
      this.__input.attr('disabled', 'disabled');
    } else {
      this.__input.removeAttr('disabled');
    }
  };
  StringWidget.prototype.focus = function (this: any) {
    this.__input.focus();
  };
  StringWidget.prototype.showPassword = function (this: any, show: any) {
    if (this.__isPassword) {
      if (show) {
        this.__input.prop('type', 'text');
      } else {
        this.__input.prop('type', 'password');
      }
    }
  };
  return StringWidget;
})(WidgetBase);
