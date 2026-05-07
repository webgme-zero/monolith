/*globals define, WebGMEGlobal, $*/
/*jshint browser: true*/
/**
 * @author lattmann / https://github.com/lattmann
 */
import Logger from "client/logger";
import DropDownMenu from "js/Controls/DropDownMenu";
import PopoverBox from "js/Controls/PopoverBox";
import CONSTANTS from "js/Constants";
import "./styles/NotificationWidget.css";
export default (function (Logger: any, DropDownMenu: any, PopoverBox: any, CONSTANTS: any, __unused_4: any) {
  'use strict';

  var NotificationWidget,
    ITEM_VALUE_CLEAR = 'clearAll',
    CLEAR_ALL_HTML = '<li><a class="notification-drop-down-menu-item notification-drop-down-menu-item-clear ' + 'empty"><i class="glyphicon glyphicon-trash clear-all-icon"/></a></li>';
  NotificationWidget = function (this: any, containerEl: any, client: any) {
    this._logger = Logger.create('gme:Widgets:NotificationWidget', WebGMEGlobal.gmeConfig.client.log);
    this._client = client;
    this._el = containerEl;
    this._el.addClass('notification-widget');
    this._notifications = [];
    this._initializeUI();
    this._logger.debug('Created');
  };
  NotificationWidget.prototype._initializeUI = function (this: any) {
    var self = this;
    this._el.empty();

    //BranchStatus DropDownMenu
    this._ddNotification = new DropDownMenu({
      dropUp: true,
      pullRight: true,
      size: 'micro'
    });
    this._ddNotification.setTitle('NOTIFICATIONS [0]');
    this._ddNotification.setColor(DropDownMenu.prototype.COLORS.BLUE);
    this._ddNotification.onDropDownMenuOpen = function () {
      self._popoverBox.hide();
    };
    this._ddNotification.onItemClicked = function (value: any) {
      if (value === ITEM_VALUE_CLEAR) {
        self._notifications = [];
        //self._ddNotification.setColor(DropDownMenu.prototype.COLORS.GRAY);
        self._ddNotification.clear();
        self._ddNotification.setTitle('NOTIFICATIONS [0]');
      }
    };
    this._el.append(this._ddNotification.getEl());
    this._popoverBox = new PopoverBox(this._ddNotification.getEl());
    this._client.addEventListener(CONSTANTS.CLIENT.NOTIFICATION, function (__client: any, eventData: any) {
      //self._logger.warn('TODO: process new notification ', eventData);

      self._refreshNotifications(eventData);
    });

    //this._refreshNotifications({}); // initial notification
  };
  NotificationWidget.prototype._refreshNotifications = function (this: any, eventData: any) {
    var self = this,
      alertLevel = self._popoverBox.alertLevels[eventData.severity] || self._popoverBox.alertLevels.INFO;
    if (self._notifications.length === 0) {
      self._ddNotification.addItem({
        el: $(CLEAR_ALL_HTML),
        value: ITEM_VALUE_CLEAR
      });
    }
    self._notifications.push(eventData);
    self._ddNotification.setTitle('NOTIFICATIONS [' + self._notifications.length + ']');
    this._ddNotification.addItem({
      el: $('<li/>').append($('<i/>', {
        class: 'fa fa-circle notification-drop-down-icon notification-drop-down-menu-item-' + eventData.severity.toLowerCase()
      })).append($('<a/>', {
        class: 'notification-drop-down-menu-item notification-drop-down-menu-item-' + eventData.severity.toLowerCase()
      }).text(eventData.message))
    });
    if (this._ddNotification._el.hasClass('open') === false) {
      // Don't show popover when dropdown list is open
      if (eventData.severity.toLowerCase() === 'error') {
        self._popoverBox.show(eventData.message, alertLevel, 3000);
      } else {
        self._popoverBox.show(eventData.message, alertLevel, 1000);
      }
    }
    //self._ddNotification.addItem({
    //    text: 'Text',
    //    value: 123
    //});
  };
  return NotificationWidget;
})(Logger, DropDownMenu, PopoverBox, CONSTANTS, undefined);
