/*globals define, $*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import DiagramDesignerWidgetConstants from "./DiagramDesignerWidget.Constants";
export default (function (DiagramDesignerWidgetConstants: any) {
  'use strict';

  var DiagramDesignerWidgetMouse,
    EVENT_POSTFIX = 'DiagramDesignerWidget';
  DiagramDesignerWidgetMouse = function () {};
  DiagramDesignerWidgetMouse.prototype.initialize = function (this: any, el: any) {
    this.$el = el;
    this._activateMouseListeners();
  };
  DiagramDesignerWidgetMouse.prototype._activateMouseListeners = function (this: any) {
    var self = this,
      logger = this.logger;

    //handle click on designer-items
    this.$el.on('mousedown.' + EVENT_POSTFIX, 'div.' + DiagramDesignerWidgetConstants.DESIGNER_ITEM_CLASS, function (this: any, event: any) {
      var itemId = $(this).attr('id'),
        eventDetails = self._processMouseEvent(event, true, true, true, true),
        mouseMoved = false,
        selected = self.selectionManager.getSelectedElements(),
        newSelection = selected.indexOf(itemId) === -1;

      // If we are creating a new selection, we update the selection on mousedown
      if (newSelection && self.onItemMouseDown) {
        self.onItemMouseDown(itemId, eventDetails, mouseMoved);
      }
      logger.debug('mousedown.item, ItemID: ' + itemId + ' eventDetails: ' + JSON.stringify(eventDetails));

      // keep track of mouse movement
      self.$el.on('mousemove.' + EVENT_POSTFIX, function () {
        mouseMoved = true;
      });
      self.$el.on('mouseup.' + EVENT_POSTFIX, function () {
        self.$el.off('mousemove.' + EVENT_POSTFIX);
        self.$el.off('mouseup.' + EVENT_POSTFIX);
        if (self.onItemMouseDown && !newSelection) {
          self.onItemMouseDown.call(self, itemId, eventDetails, mouseMoved);
        } else {
          logger.warn('onItemMouseDown(itemId, eventDetails) is undefined, ItemID: ' + itemId + ' eventDetails: ' + JSON.stringify(eventDetails) + ' mouseMoved: ' + mouseMoved);
        }
      });
    });

    //handle click on designer-connections
    this.$el.on('mousedown.' + EVENT_POSTFIX, 'path[class~="' + DiagramDesignerWidgetConstants.DESIGNER_CONNECTION_CLASS + '"]', function (this: any, event: any) {
      var connId = $(this).attr('id').replace(DiagramDesignerWidgetConstants.PATH_SHADOW_ARROW_END_ID_PREFIX, '').replace(DiagramDesignerWidgetConstants.PATH_SHADOW_ID_PREFIX, ''),
        eventDetails = self._processMouseEvent(event, true, true, true, true);
      logger.debug('mousedown.connection, connId: ' + connId + ' eventDetails: ' + JSON.stringify(eventDetails));
      if (self.onConnectionMouseDown) {
        self.onConnectionMouseDown.call(self, connId, eventDetails);
      } else {
        logger.warn('onConnectionMouseDown(connId, eventDetails) is undefined, connId: ' + connId + ' eventDetails: ' + JSON.stringify(eventDetails));
      }
    });

    //handle mouse down on background
    this.$el.on('mousedown.' + EVENT_POSTFIX, function (event: any) {
      var eventDetails = self._processMouseEvent(event, true, true, true, true);
      logger.debug('mousedown.background, eventDetails: ' + JSON.stringify(eventDetails));
      if (self.onBackgroundMouseDown) {
        self.onBackgroundMouseDown.call(self, eventDetails);
      } else {
        logger.warn('onBackgroundMouseDown(eventDetails) is undefined, eventDetails: ' + JSON.stringify(eventDetails));
      }
    });

    //handle double-click on background
    this.$el.on('dblclick.' + EVENT_POSTFIX, function (event: any) {
      var eventDetails = self._processMouseEvent(event, true, true, true, true);
      if (self.onBackgroundDblClick) {
        self.onBackgroundDblClick.call(self, eventDetails);
      } else {
        logger.warn('onBackgroundDblClick(eventDetails) is undefined, eventDetails: ' + JSON.stringify(eventDetails));
      }
      logger.warn('dblclick.background, eventDetails: ' + JSON.stringify(eventDetails));
    });

    //disable context-menu on right-click
    this.$el.on('contextmenu.' + EVENT_POSTFIX, function (event: any) {
      //prevent default actions
      event.preventDefault();
      event.stopImmediatePropagation();
    });
  };
  DiagramDesignerWidgetMouse.prototype._processMouseEvent = function (this: any, event: any, triggerUIActivity: any, preventDefault: any, stopPropagation: any, stopImmediatePropagation: any) {
    //trigger that the user switched to this widget
    if (triggerUIActivity === true) {
      this._triggerUIActivity();
    }
    if (preventDefault === true) {
      event.preventDefault();
    }
    if (stopPropagation === true) {
      event.stopPropagation();
    }
    if (stopImmediatePropagation === true) {
      event.stopImmediatePropagation();
    }
    return this._getMouseEventDetails(event);
  };
  DiagramDesignerWidgetMouse.prototype._getMouseEventDetails = function (this: any, event: any) {
    var mousePos = this.getAdjustedMousePos(event),
      eventDetails = {
        'rightClick': event.which === 3,
        'ctrlKey': event.ctrlKey,
        'metaKey': event.metaKey,
        'altKey': event.altKey,
        'shiftKey': event.shiftKey,
        'mouseX': mousePos.mX,
        'mouseY': mousePos.mY
      };
    return eventDetails;
  };
  DiagramDesignerWidgetMouse.prototype.trackMouseMoveMouseUp = function (this: any, fnMouseMove: any, fnMouseUp: any) {
    var self = this;
    $(document).on('mousemove.' + EVENT_POSTFIX, function (event: any) {
      var mouseDetails = self._processMouseEvent(event, false, true, true, true);
      if (fnMouseMove) {
        fnMouseMove.call(self, mouseDetails);
      }
    });
    $(document).on('mouseup.' + EVENT_POSTFIX, function (event: any) {
      var mouseDetails = self._processMouseEvent(event, false, true, true, true);
      $(document).off('mousemove.' + EVENT_POSTFIX);
      $(document).off('mouseup.' + EVENT_POSTFIX);
      if (fnMouseUp) {
        fnMouseUp.call(self, mouseDetails);
      }
    });
  };
  return DiagramDesignerWidgetMouse;
})(DiagramDesignerWidgetConstants);
