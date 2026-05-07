/*globals define, $*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 * @author nabana / https://github.com/nabana
 */
import dragSource from "js/DragDrop/DragSource";
import dragHelper from "js/DragDrop/DragHelper";
import DiagramDesignerWidgetConstants from "./DiagramDesignerWidget.Constants";
export default (function (dragSource: any, dragHelper: any, DiagramDesignerWidgetConstants: any) {
  'use strict';

  var DiagramDesignerWidgetDraggable,
    DRAG_HELPER_CLASS = 'diagram-designer-drag-outline',
    DRAG_HELPER_EL_BASE = $('<div/>', {
      class: DRAG_HELPER_CLASS
    }),
    DRAG_HELPER_ICON_MOVE = $('<i class="glyphicon glyphicon-move"></i>'),
    DRAG_HELPER_ICON_COPY = $('<i class="glyphicon glyphicon-plus"></i>');
  DiagramDesignerWidgetDraggable = function () {};
  DiagramDesignerWidgetDraggable.prototype._makeDraggable = function (this: any, item: any) {
    var self = this,
      delta = self._zoomRatio * self.gridSize;
    dragSource.makeDraggable(item.$el, {
      helper: function (this: any, event: any, dragInfo: any) {
        return self._dragHelper(this, event, dragInfo);
      },
      dragItems: function /*el*/
      () {
        return self.getDragItems(self.selectionManager.getSelectedElements());
      },
      dragEffects: function (el: any, event: any) {
        return self.getDragEffects(self.selectionManager.getSelectedElements(), event);
      },
      dragParams: function (el: any, event: any) {
        return self.getDragParams(self.selectionManager.getSelectedElements(), event);
      },
      start: function (event: any) {
        var ret = false;
        //enable drag mode only in
        //- DESIGN MODE
        //- if the mousedown is not on a connection drawing start point
        if (self.mode === self.OPERATING_MODES.DESIGN) {
          //we need to check if the target element is SVGElement or not
          //because jQuery does not work well on SVGElements
          if (event.originalEvent.target instanceof SVGElement) {
            var classDef = event.originalEvent.target.getAttribute('class');
            if (classDef) {
              ret = classDef.split(' ').indexOf(DiagramDesignerWidgetConstants.CONNECTOR_CLASS) === -1;
            } else {
              ret = true;
            }
          } else {
            ret = !$(event.originalEvent.target).hasClass(DiagramDesignerWidgetConstants.CONNECTOR_CLASS);
          }
        }
        return ret;
      },
      grid: [delta, delta],
      cursorAt: {
        top: delta,
        left: delta
      }
    });
  };
  DiagramDesignerWidgetDraggable.prototype._destroyDraggable = function (item: any) {
    dragSource.destroyDraggable(item.$el);
  };

  /* OVERWRITE DragSource.prototype.dragHelper */
  DiagramDesignerWidgetDraggable.prototype._dragHelper = function (this: any, el: any, event: any, dragInfo: any) {
    var helperEl = DRAG_HELPER_EL_BASE.clone(),
      selectionBBox = this.selectionManager._getSelectionBoundingBox(),
      mousePos = this.getAdjustedMousePos(event),
      dragEffects = dragHelper.getDragEffects(dragInfo);
    this.logger.debug('_dragHelper\'s dragInfo: ' + JSON.stringify(dragInfo));
    if (selectionBBox) {
      helperEl.css({
        width: (selectionBBox.x2 - selectionBBox.x) * this._zoomRatio,
        height: (selectionBBox.y2 - selectionBBox.y) * this._zoomRatio,
        'line-height': (selectionBBox.y2 - selectionBBox.y) * this._zoomRatio + 'px',
        'text-align': 'center',
        border: '2px dashed #666',
        'background-color': 'rgba(100, 100, 100, 0.1)',
        'margin-top': (selectionBBox.y - mousePos.mY + this.gridSize) * this._zoomRatio,
        'margin-left': (selectionBBox.x - mousePos.mX + this.gridSize) * this._zoomRatio
      });
      if (dragEffects.length === 1) {
        if (dragEffects[0] === dragSource.DRAG_EFFECTS.DRAG_MOVE) {
          helperEl.append(DRAG_HELPER_ICON_MOVE.clone()).append(' Move...');
        } else if (dragEffects[0] === dragSource.DRAG_EFFECTS.DRAG_COPY) {
          helperEl.append(DRAG_HELPER_ICON_COPY.clone()).append(' Copy...');
        }
      }
    }
    return helperEl;
  };
  DiagramDesignerWidgetDraggable.prototype.getDragItems = function (this: any, selectedElements: any) {
    this.logger.warn('DiagramDesignerWidgetDraggable.getDragItems is not overridden in the controller!!!' + 'selectedElements: ' + selectedElements);
    return [];
  };
  DiagramDesignerWidgetDraggable.prototype.getDragEffects = function (selectedElements: any, event: any) {
    var ctrlKey = event.ctrlKey || event.metaKey,
      effects = [dragSource.DRAG_EFFECTS.DRAG_MOVE];

    //by default the drag is a MOVE

    //CTRL key --> copy
    if (ctrlKey) {
      effects = [dragSource.DRAG_EFFECTS.DRAG_COPY];
    }
    return effects;
  };
  DiagramDesignerWidgetDraggable.prototype.getDragParams = function (this: any, selectedElements: any, event: any) {
    var params = {
        positions: {}
      },
      i = selectedElements.length,
      itemID,
      mousePos = this.getAdjustedMousePos(event);
    while (i--) {
      itemID = selectedElements[i];
      if (this.itemIds.indexOf(itemID) !== -1) {
        params.positions[itemID] = {
          x: this.items[itemID].positionX - mousePos.mX,
          y: this.items[itemID].positionY - mousePos.mY
        };
      }
    }
    return params;
  };
  DiagramDesignerWidgetDraggable.prototype.DRAG_EFFECTS = dragSource.DRAG_EFFECTS;
  return DiagramDesignerWidgetDraggable;
})(dragSource, dragHelper, DiagramDesignerWidgetConstants);
