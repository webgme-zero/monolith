/*globals define, $, _*/
/*jshint browser: true*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import buttonBase from "./ButtonBase";
import ToolbarItemBase from "./ToolbarItemBase";
import dragSource from "js/DragDrop/DragSource";
export default (function (buttonBase: any, ToolbarItemBase: any, dragSource: any) {
  'use strict';

  function ToolbarDragItem(this: any, params: any) {
    this.el = $('<div class="toolbar-drag-item"></div>');
    this._dragBtn = buttonBase.createButton(params);
    dragSource.makeDraggable(this.el, params);
    this.el.append(this._dragBtn);
  }
  _.extend(ToolbarDragItem.prototype, ToolbarItemBase.prototype);
  ToolbarDragItem.prototype.enabled = function (this: any, enabled: any) {
    this._dragBtn.enabled(enabled);
    dragSource.enableDraggable(this.el, enabled);
  };
  ToolbarDragItem.prototype.destroy = function (this: any) {
    dragSource.destroyDraggable(this.el);
    ToolbarItemBase.prototype.destroy.call(this);
  };
  return ToolbarDragItem;
})(buttonBase, ToolbarItemBase, dragSource);
