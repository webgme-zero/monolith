/*globals define, WebGMEGlobal, _, $ */
/*jshint browser: true*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import WidgetBase from "js/Controls/PropertyGrid/Widgets/WidgetBase";
import PointerWidget from "./PointerWidget";
export default (function (WidgetBase: any, PointerWidget: any) {
  'use strict';

  var MetaTypeWidget;
  MetaTypeWidget = function (this: any, propertyDesc: any) {
    var self = this,
      activeNode,
      activeSelection;
    this._gmeNodeId = null;
    this.USE_ACTUAL_POINTER_NAME = true;
    WidgetBase.call(this, propertyDesc);
    activeSelection = propertyDesc.activeSelection || WebGMEGlobal.State.getActiveSelection();
    activeNode = propertyDesc.activeObject || WebGMEGlobal.State.getActiveObject();
    if (activeSelection && activeSelection.length > 0) {
      if (activeSelection.length === 1) {
        this._gmeNodeId = activeSelection[0];
      }
    } else if (activeNode) {
      this._gmeNodeId = activeNode;
    }
    //#940000
    this._client = propertyDesc.client;
    this._div = $('<div/>', {
      class: 'ptr-widget'
    });
    this.el.append(this._div);
    this.__label = $('<span/>', {
      class: 'user-select-on'
    });
    if (this._gmeNodeId === this.propertyValue) {
      this.isMetaNode = true;
      this.__label.css('color', '#940000');
    }
    this._div.append(this.__label);
    this.__label.on('click', function (e: any) {
      e.stopPropagation();
      e.preventDefault();
      self._followPointer();
    });
    this.updateDisplay();
  };
  _.extend(MetaTypeWidget.prototype, PointerWidget.prototype);
  MetaTypeWidget.prototype._updatePointerName = function (this: any, isReadOnly: any) {
    PointerWidget.prototype._updatePointerName.call(this);
    if (this.isMetaNode) {
      this.__label.attr('title', 'This is the meta type - click to open node');
    }
  };
  MetaTypeWidget.prototype.setReadOnly = function (this: any, isReadOnly: any) {
    WidgetBase.prototype.setReadOnly.call(this, isReadOnly);
  };
  return MetaTypeWidget;
})(WidgetBase, PointerWidget);
