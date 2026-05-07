/*globals define*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import WidgetBase from "js/Controls/PropertyGrid/Widgets/WidgetBase";
import ICheckBox from "js/Controls/iCheckBox";
export default (function (WidgetBase: any, ICheckBox: any) {
  'use strict';

  var iCheckBoxWidget;
  iCheckBoxWidget = function (this: any, propertyDesc: any) {
    var self = this;
    WidgetBase.call(this, propertyDesc);
    if (propertyDesc.readOnly) {
      this._alwaysReadOnly = true;
    }
    this.__checkbox = new ICheckBox({
      checkedText: 'TRUE',
      uncheckedText: 'FALSE',
      title: propertyDesc.title,
      checkChangedFn: function (data: any, isChecked: any) {
        self.setValue(isChecked);
        self.fireFinishChange();
      }
    });
    this.updateDisplay();
    this.el.append(this.__checkbox.el);
  };
  iCheckBoxWidget.prototype = Object.create(WidgetBase.prototype);
  iCheckBoxWidget.prototype.constructor = iCheckBoxWidget;
  iCheckBoxWidget.prototype.updateDisplay = function (this: any) {
    this.__checkbox.setChecked(this.getValue());
    return WidgetBase.prototype.updateDisplay.call(this);
  };
  iCheckBoxWidget.prototype.setReadOnly = function (this: any, isReadOnly: any) {
    WidgetBase.prototype.setReadOnly.call(this, isReadOnly);
    this.__checkbox.setEnabled(!this._isReadOnly);
  };
  return iCheckBoxWidget;
})(WidgetBase, ICheckBox);
