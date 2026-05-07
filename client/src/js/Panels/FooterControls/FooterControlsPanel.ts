/*globals define, _, WebGMEGlobal, $, requirejs*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import PanelBase from "js/PanelBase/PanelBase";
import NetworkStatusWidget from "js/Widgets/NetworkStatus/NetworkStatusWidget";
import BranchStatusWidget from "js/Widgets/BranchStatus/BranchStatusWidget";
import KeyboardManagerWidget from "js/Widgets/KeyboardManager/KeyboardManagerWidget";
import NotificationWidget from "js/Widgets/Notification/NotificationWidget";
import RunningPluginsDrawerButtonWidget from "js/Widgets/RunningPluginsDrawerButtonWidget/RunningPluginsDrawerButtonWidget";
import ComponentSettings from "js/Utils/ComponentSettings";
export default (function (PanelBase: any, NetworkStatusWidget: any, BranchStatusWidget: any, KeyboardManagerWidget: any, NotificationWidget: any, RunningPluginsDrawerButtonWidget: any, ComponentSettings: any) {
  'use strict';

  var FooterControlsPanel,
    __parent__ = PanelBase;
  FooterControlsPanel = function (this: any, layoutManager: any, params: any) {
    var options: Record<string, any> = {};
    //set properties from options
    options[PanelBase.OPTIONS.LOGGER_INSTANCE_NAME] = 'FooterControlsPanel';

    //call parent's constructor
    __parent__.apply(this, [options]);
    this._client = params.client;
    this._config = FooterControlsPanel.getDefaultConfig();
    ComponentSettings.resolveWithWebGMEGlobal(this._config, FooterControlsPanel.getComponentId());
    this._widgets = [];
    //initialize UI
    this._initialize();
    this.logger.debug('FooterControlsPanel ctor finished');
  };

  //inherit from PanelBaseWithHeader
  _.extend(FooterControlsPanel.prototype, __parent__.prototype);
  FooterControlsPanel.prototype._initialize = function (this: any) {
    //main container
    var navBar = $('<div/>', {
        class: 'navbar navbar-inverse navbar-fixed-bottom'
      }),
      navBarInner = $('<div/>', {
        class: 'navbar-inner'
      }),
      separator = $('<div class="spacer pull-right"></div>');
    navBar.append(navBarInner);
    this.$el.append(navBar);

    //add ISIS link
    this.createCredits(navBarInner);

    //padding from screen right edge
    navBarInner.append(separator.clone());
    this.createWidgets(navBarInner);
  };
  FooterControlsPanel.prototype.createCredits = function (navBarInner: any) {
    var pullLeft = $('<div class="pull-left inline"></div>'),
      version;
    pullLeft.append($('<div class="navbar-text"><div class="webgme-copyright">&copy; 2023 <a href="http://www.isis.vanderbilt.edu/" title="Vanderbilt University" target="_blank">Vanderbilt University</a></div></div>'));
    navBarInner.append(pullLeft);

    //add version UI piece
    pullLeft = $('<div class="pull-left inline"></div>');
    version = 'version: <a href="https://github.com/webgme/webgme/releases/tag/v' + WebGMEGlobal.version + '">' + WebGMEGlobal.version + '</a>';
    pullLeft.append($('<div class="navbar-text"><div class="webgme-version">' + version + '</div></div>'));
    navBarInner.append(pullLeft);
  };
  FooterControlsPanel.prototype.createWidgets = function (this: any, navBarInner: any) {
    var widgetPlaceHolder = $('<div class="pull-right"></div>'),
      separator = $('<div class="spacer pull-right"></div>'),
      extraWidgets = Object.keys(this._config.extraWidgets),
      i,
      branchStatusEl,
      extraEl,
      notificationEl,
      networkStatusEl,
      drawerOpenEl,
      keyBoardManagerEl;

    //keyboard enable/disbale widget (NOTE: only on non touch device)
    if (WebGMEGlobal.SUPPORTS_TOUCH !== true) {
      keyBoardManagerEl = widgetPlaceHolder.clone();
      this._widgets.push(new KeyboardManagerWidget(keyBoardManagerEl));
      navBarInner.append(keyBoardManagerEl).append(separator.clone());
    }
    for (i = 0; i < extraWidgets.length; i += 1) {
      extraEl = widgetPlaceHolder.clone();
      navBarInner.append(extraEl).append(separator.clone());
      this._loadExtraWidget(extraWidgets[i], extraEl, navBarInner);
    }
    networkStatusEl = widgetPlaceHolder.clone();
    this._widgets.push(new NetworkStatusWidget(networkStatusEl, this._client));
    navBarInner.append(networkStatusEl).append(separator.clone());
    notificationEl = widgetPlaceHolder.clone();
    this._widgets.push(new NotificationWidget(notificationEl, this._client));
    navBarInner.append(notificationEl).append(separator.clone());
    branchStatusEl = widgetPlaceHolder.clone();
    this._widgets.push(new BranchStatusWidget(branchStatusEl, this._client));
    navBarInner.append(branchStatusEl).append(separator.clone());

    //drawer open button
    drawerOpenEl = widgetPlaceHolder.clone();
    this._widgets.push(new RunningPluginsDrawerButtonWidget(drawerOpenEl, this._client));
    navBarInner.append(drawerOpenEl).append(separator.clone());
  };
  FooterControlsPanel.prototype.clear = function (this: any) {
    this._widgets.forEach(function (widget: any) {
      if (typeof widget.destroy === 'function') {
        widget.destroy();
      }
    });
    this._widgets = [];
  };
  FooterControlsPanel.prototype._loadExtraWidget = function (this: any, widgetId: any, container: any, navBarInner: any) {
    var self = this;
    requirejs([this._config.extraWidgets[widgetId].path], function (Widget: any) {
      // Ensure that the container is still part of the DOM
      // https://api.jquery.com/jQuery.contains/
      if ($.contains(navBarInner[0], container[0])) {
        self._widgets.push(new Widget(container, self._client));
      } else {
        self.logger.error('FooterPanel destroyed before widget loaded.');
      }
    }, function (err: any) {
      self.logger.error(err);
    });
  };
  FooterControlsPanel.getDefaultConfig = function () {
    return {
      extraWidgets: {
        // UIRecorder: {
        //     path: 'UIRecorder/UIRecorderWidget'
        // }
      }
    };
  };
  FooterControlsPanel.getComponentId = function () {
    return 'GenericUIFooterControlsPanel';
  };
  return FooterControlsPanel;
})(PanelBase, NetworkStatusWidget, BranchStatusWidget, KeyboardManagerWidget, NotificationWidget, RunningPluginsDrawerButtonWidget, ComponentSettings);
