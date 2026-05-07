/*globals define, WebGMEGlobal*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import Logger from "client/logger";
import ICheckBox from "js/Controls/iCheckBox";
export default (function (Logger: any, ICheckBox: any) {
  'use strict';

  var KeyboardManagerWidget;
  KeyboardManagerWidget = function (this: any, containerEl: any) {
    this._logger = Logger.create('gme:Widgets:KeyboardManager:KeyboardManagerWidget', WebGMEGlobal.gmeConfig.client.log);
    this._el = containerEl;

    //initialize UI
    this._initializeUI();
    this._logger.debug('Created');
  };
  KeyboardManagerWidget.prototype._initializeUI = function (this: any) {
    this.__checkbox = new ICheckBox({
      checkedText: 'ON',
      uncheckedText: 'OFF',
      icon: 'gme icon-gme_keyboard',
      checkChangedFn: function (data: any, isChecked: any) {
        WebGMEGlobal.KeyboardManager.setEnabled(isChecked);
      }
    });

    //this.__checkbox.setChecked(false);

    this._el.append(this.__checkbox.el);
  };
  return KeyboardManagerWidget;
})(Logger, ICheckBox);
