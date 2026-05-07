/*globals define, $*/
/*jshint browser: true*/
/**
 * @author kecso / https://github.com/kecso
 */
import WidgetBase from "js/Controls/PropertyGrid/Widgets/WidgetBase";
import Clipboard from "clipboard";
import CodeEditorDialog from "js/Dialogs/CodeEditor/CodeEditorDialog";
export default (function (WidgetBase: any, Clipboard: any, CodeEditorDialog: any) {
  'use strict';

  var MultilineWidget,
    BTN_DIALOG_OPEN_BASE = $('<a class="btn btn-link btn-sm">Edit content ...</a>');
  MultilineWidget = function (this: any, propertyDesc: any) {
    var self = this;
    WidgetBase.call(this, propertyDesc);
    this._readOnly = false;
    this.__btnDialogOpen = BTN_DIALOG_OPEN_BASE.clone();
    this.__btnDialogOpen.css({
      'font-size': '11px',
      'color': '#3160ab',
      'padding-left': '0',
      'padding-right': '0'
    });
    this.el.append(this.__btnDialogOpen);
    this.__btnDialogOpen.on('click', function (e: any) {
      var dialog = new CodeEditorDialog();
      e.stopPropagation();
      e.preventDefault();
      propertyDesc.readOnly = self._readOnly;
      propertyDesc.title = 'Edit Attribute "' + propertyDesc.name + '"';
      dialog.show(propertyDesc);
    });
    this.updateDisplay();
  };
  MultilineWidget.prototype = Object.create(WidgetBase.prototype);
  MultilineWidget.prototype.constructor = MultilineWidget;

  // MultilineWidget.prototype.updateDisplay = function () {
  //     return WidgetBase.prototype.updateDisplay.call(this);
  // };

  MultilineWidget.prototype.setReadOnly = function (this: any, isReadOnly: any) {
    WidgetBase.prototype.setReadOnly.call(this, isReadOnly);
    this._readOnly = isReadOnly;
    if (isReadOnly) {
      this.__btnDialogOpen.text('View content ...');
    } else {
      this.__btnDialogOpen.text('Edit content ...');
    }
  };
  return MultilineWidget;
})(WidgetBase, Clipboard, CodeEditorDialog);
