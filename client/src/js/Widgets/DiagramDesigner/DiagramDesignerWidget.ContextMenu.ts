/*globals define*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import ContextMenu from "js/Controls/ContextMenu";
export default (function (ContextMenu: any) {
  'use strict';

  var DiagramDesignerWidgetContextMenu;
  DiagramDesignerWidgetContextMenu = function () {};
  DiagramDesignerWidgetContextMenu.prototype.createMenu = function (this: any, menuItems: any, fnCallback: any, position: any) {
    var logger = this.logger,
      menu;
    menu = new ContextMenu({
      items: menuItems,
      callback: function (key: any) {
        logger.debug('DiagramDesignerWidgetContextMenu_clicked: ' + key);
        if (fnCallback) {
          fnCallback(key);
        }
      }
    });
    position = position || {
      x: 200,
      y: 200
    };
    menu.show(position);
  };
  return DiagramDesignerWidgetContextMenu;
})(ContextMenu);
