/*globals define, _, $*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import DragHelper from "js/DragDrop/DragHelper";
import DiagramDesignerWidget from "js/Widgets/DiagramDesigner/DiagramDesignerWidget";
import "./styles/SetEditorWidget.css";
export default (function (DragHelper: any, DiagramDesignerWidget: any, __unused_2: any) {
  'use strict';

  var SetEditorWidget,
    BACKGROUND_TEXT_COLOR = '#FFCCFF',
    DELETE_TAB_BTN_BASE = $('<i class="glyphicon glyphicon-exclamation-sign delete-set-tab"/>');
  SetEditorWidget = function (this: any, container: any, params: any) {
    params = params || {};
    params.loggerName = 'gme:Widgets:SetEditor:SetEditorWidget';
    params.tabsEnabled = true;
    params.addTabs = false;
    params.deleteTabs = true;
    params.reorderTabs = false;
    params.lineStyleControls = false;
    params.enableConnectionDrawing = false;
    params.defaultConnectionRouteManagerType = 'basic';
    params.disableConnectionRendering = true;
    DiagramDesignerWidget.call(this, container, params);
    this.logger.debug('SetEditorWidget ctor');
  };
  _.extend(SetEditorWidget.prototype, DiagramDesignerWidget.prototype);
  SetEditorWidget.prototype._initializeUI = function /*containerElement*/
  (this: any) {
    DiagramDesignerWidget.prototype._initializeUI.apply(this, arguments);
    this.logger.debug('SetEditorWidget._initializeUI');

    //TODO: disable connecting at all

    this.$el.parent().addClass('set-editor-widget');
    //disable connection to a connection
    this._connectToConnection = false;
  };
  SetEditorWidget.prototype._afterManagersInitialized = function (this: any) {
    //turn off item rotation
    this.enableRotate(false);
  };
  SetEditorWidget.prototype.getDragEffects = function /*selectedElements, event*/
  () {
    //the only drag is a MOVE
    return [DragHelper.DRAG_EFFECTS.DRAG_MOVE];
  };

  /* OVERWRITE DiagramDesignerWidget.prototype._dragHelper */
  SetEditorWidget.prototype._dragHelper = function (this: any, el: any, event: any, dragInfo: any) {
    var helperEl = DiagramDesignerWidget.prototype._dragHelper.apply(this, [el, event, dragInfo]);

    //clear out default 'Move' text from helperEl
    helperEl.html('');
    return helperEl;
  };

  /* OVERWRITE DiagramDesignerWidget.prototype.setBackgroundText */
  SetEditorWidget.prototype.setBackgroundText = function (this: any, text: any, params: any) {
    params = params || {};
    params.color = params.color || BACKGROUND_TEXT_COLOR;
    DiagramDesignerWidget.prototype.setBackgroundText.apply(this, [text, params]);
  };

  /* OVERWRITE DiagramDesignerWidget.prototype._addTabDeleteBtn */
  SetEditorWidget.prototype._addTabDeleteBtn = function (li: any) {
    var deleteBtn = DELETE_TAB_BTN_BASE.clone();
    deleteBtn.attr('title', 'Remove meta-invalid set');
    li.find('a').append(deleteBtn);
  };
  return SetEditorWidget;
})(DragHelper, DiagramDesignerWidget, undefined);
