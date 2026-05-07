/*globals define, $*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import ClipboardJS from "clipboard";
import WidgetBase from "js/Controls/PropertyGrid/Widgets/WidgetBase";
export default (function (ClipboardJS: any, WidgetBase: any) {
  'use strict';

  var LabelWidget,
    LABEL_BASE = $('<span/>', {
      class: 'user-select-on'
    });
  LabelWidget = function (this: any, propertyDesc: any) {
    WidgetBase.call(this, propertyDesc);
    this.__label = LABEL_BASE.clone();
    this.__clipboard = propertyDesc.clipboard;
    if (this.__clipboard === true) {
      new ClipboardJS(this.__label[0]);
      this.__label.attr('title', 'Copy to clipboard');
      this.__label.css('cursor', 'copy');
    }
    this.updateDisplay();
    this.el.append(this.__label);
  };
  LabelWidget.prototype = Object.create(WidgetBase.prototype);
  LabelWidget.prototype.constructor = LabelWidget;
  LabelWidget.prototype.updateDisplay = function (this: any) {
    this.__label.text(this.propertyValue);
    if (this.__clipboard) {
      this.__label.attr('data-clipboard-text', this.propertyValue);
    } else {
      this.__label.attr('title', this.propertyValue);
    }
    return WidgetBase.prototype.updateDisplay.call(this);
  };
  return LabelWidget;
})(ClipboardJS, WidgetBase);
