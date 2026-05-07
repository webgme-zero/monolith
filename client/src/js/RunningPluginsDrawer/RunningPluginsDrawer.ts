/*globals define, $, WebGMEGlobal*/
/*jshint browser: true*/
/**
 * @author kecso / https://github.com/kecso
 */
import Logger from "client/logger";
import CONSTANTS from "js/Constants";
import PluginResultsDialog from "js/Dialogs/PluginResults/PluginResultsDialog";
import PluginResult from "plugin/PluginResult";
import PluginConfigDialog from "js/Dialogs/PluginConfig/PluginConfigDialog";
import ComponentSettings from "js/Utils/ComponentSettings";
import moment from "moment";
import ejs from "ejs";
import PluginEntryTemplate from "./templates/Entry.html?raw";
import "./styles/RunningPluginsDrawer.css";
export default (function (Logger: any, CONSTANTS: any, PluginResultsDialog: any, PluginResult: any, PluginConfigDialog: any, ComponentSettings: any, moment: any, ejs: any, PluginEntryTemplate: any, __unused_9: any) {
  'use strict';

  var RunningPluginsDrawer,
    DRAWER_CLASS = 'webgme-running-plugin-drawer',
    STAY_ALIVE_TIME = 5000,
    CLOCK_TICK_TIME = 1000,
    drawer = null;
  function _createDrawer(client: any, buttonEl: any) {
    if (!drawer) {
      drawer = new RunningPluginsDrawer(client, buttonEl);
    }
    return drawer;
  }
  function _getDefaultConfig() {
    return {
      useRunningPluginsDrawer: true
    };
  }
  function _getComponentId() {
    return 'GenericUIPluginNotification';
  }
  function _getConfig() {
    return ComponentSettings.resolveWithWebGMEGlobal(_getDefaultConfig(), _getComponentId());
  }
  RunningPluginsDrawer = function (this: any, client: any, buttonEl: any) {
    var self = this;
    this._el = $('<div id="webgme-drawer" class=' + DRAWER_CLASS + '/>');
    var table = $('<table class="table table-hover table-dark table-bordered table-sm"></table>'),
      thead = $('<thead><tr><th scope="col">ID</th><th scope="col">Plugin</th><th scope="col">Env.</th>' + '<th scope="col">Config</th><th scope="col">Elapsed Time</th>' + '<th scope="col">Actions</th></tr></thead>');
    this._table = $('<tbody></tbody>');
    table.append(thead);
    table.append(this._table);
    this._logger = Logger.create('gme:RunningPluginsDrawer:RunningPluginsDrawer', WebGMEGlobal.gmeConfig.client.log);
    this._plugins = [];
    this._button = buttonEl;
    this._client = client;
    this._isOpened = false;
    this._closeBtn = $('<a class="closebtn"><i class="fa fa-times"></i></a>');
    this._el.append(table);
    this._el.append(this._closeBtn);
    $('body').append(this._el);
    this._button.on('click', function (event: any) {
      event.stopPropagation();
      event.preventDefault();
      self.toggle();
    });
    this._closeBtn.on('click', function (event: any) {
      event.stopPropagation();
      event.preventDefault();
      self.close();
    });

    // This is only active when the drawer is open.
    this._onEscDown = function (e: any) {
      if (e.keyCode === 27) {
        self.close();
      }
    };
    setInterval(function () {
      self._refreshTimes();
    }, CLOCK_TICK_TIME);
    client.addEventListener(CONSTANTS.CLIENT.PLUGIN_INITIATED, self.onPluginInitiated);
    client.addEventListener(CONSTANTS.CLIENT.PLUGIN_FINISHED, self.onPluginFinished);
  };
  RunningPluginsDrawer.prototype.getComponentId = function () {
    return _getComponentId();
  };
  RunningPluginsDrawer.prototype.getDefaultConfig = function () {
    return _getDefaultConfig();
  };
  RunningPluginsDrawer.prototype.getConfig = function () {
    return _getConfig();
  };
  RunningPluginsDrawer.prototype.onPluginInitiated = function (sender: any, event: any) {
    drawer._logger.debug('plugin initiated:', {
      metadata: event
    });
    drawer._addPluginEntry(event);
  };
  RunningPluginsDrawer.prototype.onPluginFinished = function (sender: any, event: any) {
    drawer._logger.debug('plugin finished:', {
      metadata: event
    });
    drawer._addResultButton(event);
    drawer._removePluginEntry(event.executionId);
  };
  RunningPluginsDrawer.prototype._clear = function (this: any) {
    this._table.empty();
  };
  RunningPluginsDrawer.prototype.open = function (this: any) {
    this._el.css('height', '250px');
    this._isOpened = true;
    $('body').on('keydown', this._onEscDown);
  };
  RunningPluginsDrawer.prototype.close = function (this: any) {
    this._el.css('height', '0px');
    this._isOpened = false;
    $('body').off('keydown', this._onEscDown);
  };
  RunningPluginsDrawer.prototype.toggle = function (this: any) {
    if (this._isOpened) {
      this.close();
    } else {
      this.open();
    }
  };
  RunningPluginsDrawer.prototype._removePluginEntry = function (this: any, executionId: any) {
    var i;
    for (i = this._plugins.length - 1; i >= 0; i -= 1) {
      if (this._plugins[i].executionId === executionId) {
        this._plugins.splice(i, 1);
      }
    }
    this._button.setElementNumber(this._plugins.length);
    setTimeout(function () {
      $('#' + executionId).remove();
    }, STAY_ALIVE_TIME);
  };
  RunningPluginsDrawer.prototype._viewConfig = function (this: any, pluginEntry: any) {
    var dialog = new PluginConfigDialog({
      client: this._client
    });
    dialog.displayConfig(pluginEntry.metadata, pluginEntry.context.pluginConfig, function () {
      //TODO should we even handle it? - or should we just remove from the function
    });
  };
  RunningPluginsDrawer.prototype._addPluginEntry = function (this: any, pluginEntry: any) {
    var self = this,
      entry = $(ejs.render(PluginEntryTemplate, {
        entry: pluginEntry
      })),
      client = this._client;
    this._plugins.push(pluginEntry);
    if (pluginEntry.canBeAborted !== true) {
      entry.find('.action_btn').prop('disabled', true);
    } else {
      entry.find('.action_btn').on('click', function (event: any) {
        event.stopPropagation();
        event.preventDefault();
        client.abortPlugin(pluginEntry.executionId);
      });
    }
    if (Object.keys(pluginEntry.context.pluginConfig).length === 0) {
      entry.find('.config_btn').prop('disabled', true);
    } else {
      entry.find('.config_btn').on('click', function (event: any) {
        event.stopPropagation();
        event.preventDefault();
        self._viewConfig(pluginEntry);
      });
    }
    this._table.prepend(entry);
    this._button.setElementNumber(this._plugins.length);
    this._refreshTimes();
  };
  RunningPluginsDrawer.prototype._redraw = function (this: any) {
    var self = this;
    this._clear();
    this._plugins.forEach(function (pluginEntry: any) {
      self._addPluginEntry(pluginEntry);
    });
  };
  RunningPluginsDrawer.prototype._refreshTimes = function (this: any) {
    this._plugins.forEach(function (pluginEntry: any) {
      $('#' + pluginEntry.executionId).find('.time_field').text(moment().diff(pluginEntry.start, 'seconds') + ' s');
    });
  };
  RunningPluginsDrawer.prototype._addResultButton = function (this: any, pluginEntry: any) {
    var entry = this._el.find('#' + pluginEntry.executionId),
      action = entry.find('.action_field'),
      client = this._client;
    action.empty();
    action.append('<button type="button" class="btn btn-primary btn-xs">Show result</button>');
    action.find('button').on('click', function /*event*/
    () {
      var dialog = new PluginResultsDialog();
      dialog.show(client, [new PluginResult(pluginEntry.result)], null);
    });
  };
  return {
    createDrawer: _createDrawer,
    getConfig: _getConfig
  };
})(Logger, CONSTANTS, PluginResultsDialog, PluginResult, PluginConfigDialog, ComponentSettings, moment, ejs, PluginEntryTemplate, undefined);
