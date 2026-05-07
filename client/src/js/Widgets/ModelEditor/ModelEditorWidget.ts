/*globals define, $, _*/
/*jshint browser: true, camelcase: false*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import DragHelper from "js/DragDrop/DragHelper";
import DiagramDesignerWidget from "js/Widgets/DiagramDesigner/DiagramDesignerWidget";
export default (function (DragHelper: any, DiagramDesignerWidget: any) {
  'use strict';

  var ModelEditorWidget;
  ModelEditorWidget = function (this: any, container: any, params: any) {
    params = params || {};
    params.loggerName = 'gme:Widgets:ModelEditor:ModelEditorWidget';
    params.tabsEnabled = true;
    params.addTabs = false;
    params.deleteTabs = false;
    params.reorderTabs = false;
    DiagramDesignerWidget.call(this, container, params);
    this.logger.debug('ModelEditorWidget ctor');
  };
  _.extend(ModelEditorWidget.prototype, DiagramDesignerWidget.prototype);
  ModelEditorWidget.prototype._afterManagersInitialized = function (this: any) {
    //turn on open btn
    this.enableOpenButton(true);
  };
  ModelEditorWidget.prototype.getDragEffects = function (this: any, selectedElements: any, event: any) {
    var ctrlKey = event.ctrlKey || event.metaKey,
      altKey = event.altKey,
      shiftKey = event.shiftKey,
      effects = DiagramDesignerWidget.prototype.getDragEffects.apply(this, [selectedElements, event]);

    //ALT_KEY --> DRAG_CREATE_INSTANCE
    if (!ctrlKey && altKey && !shiftKey) {
      effects = [DragHelper.DRAG_EFFECTS.DRAG_CREATE_INSTANCE];
    } else if (!ctrlKey && !altKey && shiftKey) {
      effects = [DragHelper.DRAG_EFFECTS.DRAG_CREATE_POINTER];
    }
    return effects;
  };

  /* OVERWRITE DiagramDesignerWidget.prototype._dragHelper */
  ModelEditorWidget.prototype._dragHelper = function (this: any, el: any, event: any, dragInfo: any) {
    var helperEl = DiagramDesignerWidget.prototype._dragHelper.apply(this, [el, event, dragInfo]),
      dragEffects = DragHelper.getDragEffects(dragInfo);
    if (dragEffects.length === 1) {
      if (dragEffects[0] === DragHelper.DRAG_EFFECTS.DRAG_CREATE_INSTANCE) {
        helperEl.html($('<i class="glyphicon glyphicon-share-alt"></i>')).append(' Create instance...');
      } else if (dragEffects[0] === DragHelper.DRAG_EFFECTS.DRAG_CREATE_POINTER) {
        helperEl.html($('<i class="glyphicon glyphicon-share"></i>')).append(' Create pointer...');
      }
    }
    return helperEl;
  };
  return ModelEditorWidget;
})(DragHelper, DiagramDesignerWidget);
