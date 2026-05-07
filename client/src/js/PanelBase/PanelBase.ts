/*globals define, WebGMEGlobal, $ */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import _jquery from "jquery";
import Logger from "client/logger";
export default (function (_jquery: any, Logger: any) {
  'use strict';

  var PanelBase;
  PanelBase = function (this: any, options /*, layoutManager */: any) {
    //this.logger --- logger instance for the Panel
    var loggerName = 'gme:PanelBase:PanelBase';
    if (options && options[PanelBase.OPTIONS.LOGGER_INSTANCE_NAME]) {
      loggerName = 'gme:' + options[PanelBase.OPTIONS.LOGGER_INSTANCE_NAME];
    }
    this.logger = Logger.create(loggerName, WebGMEGlobal.gmeConfig.client.log);
    this.$pEl = this.$el = $('<div/>');

    //by default Panel is in EDIT mode
    this._isReadOnly = false;
  };
  PanelBase.OPTIONS = {
    LOGGER_INSTANCE_NAME: 'LOGGER_INSTANCE_NAME'
  };
  PanelBase.READ_ONLY_CLASS = 'read-only';

  /************ SET READ-ONLY MODE *************/
  PanelBase.prototype.setReadOnly = function (this: any, isReadOnly: any) {
    if (this._isReadOnly !== isReadOnly) {
      this._isReadOnly = isReadOnly;
      this.logger.debug('ReadOnly mode changed to "' + isReadOnly + '"');
      this.onReadOnlyChanged(this._isReadOnly);
    }
  };
  PanelBase.prototype.isReadOnly = function (this: any) {
    return this._isReadOnly;
  };

  /* METHOD CALLED WHEN THE WIDGET'S READ-ONLY PROPERTY CHANGES */
  PanelBase.prototype.onReadOnlyChanged = function (this: any, isReadOnly: any) {
    if (isReadOnly === true) {
      this.$el.addClass(PanelBase.READ_ONLY_CLASS);
    } else {
      this.$el.removeClass(PanelBase.READ_ONLY_CLASS);
    }
  };
  /***** END OF --- SET READ-ONLY MODE *********/

  PanelBase.prototype._getSize = function (this: any) {
    this.size = {
      width: this.$el.outerWidth(true),
      height: this.$el.outerHeight(true)
    };
  };

  /************** WIDGET-BASE INTERFACE *******************/

  /* METHOD CALLED WHEN THE WIDGET HAS TO CLEAR ITSELF */
  PanelBase.prototype.clear = function () {};

  /* METHOD CALLED BEFORE IT WILL BE REMOVED FROM SCREEN */
  /* DO THE NECESSARY CLEANUP */
  PanelBase.prototype.destroy = function (this: any) {
    this.clear();
    this.$el.remove();
    this._destroyedInstance = true;
  };

  /* METHOD CALLED WHEN THE PARENT CONTAINER SIZE HAS CHANGED AND WIDGET SHOULD RESIZE ITSELF ACCORDINGLY */
  PanelBase.prototype.setSize = function (this: any, width: any, height: any) {
    this.size = {
      width: width,
      height: height
    };
    this.onResize(this.size.width, this.size.height);
  };
  PanelBase.prototype.onResize = function (this: any, width: any, height: any) {
    this.logger.debug('onResize --> width: ' + width + ', height: ' + height);
  };
  PanelBase.prototype.afterAppend = function (this: any) {
    //get panel's offset
    this.offset = this.$el.offset();
    //get panel's size
    this._getSize();
  };
  PanelBase.prototype.setContainerUpdateFn = function (this: any, currentLayout: any, containerSizeUpdateFn: any) {
    if (containerSizeUpdateFn) {
      this.updateContainerSize = function () {
        containerSizeUpdateFn.call(currentLayout);
      };
    } else {
      this.updateContainerSize = function (this: any) {
        this.logger.warn('updateContainerSize not implemented for container in current-layout');
      };
    }
  };
  return PanelBase;
})(_jquery, Logger);
