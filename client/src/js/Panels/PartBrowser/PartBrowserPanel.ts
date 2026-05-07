/*globals define,  _*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import PanelBaseWithHeader from "js/PanelBase/PanelBaseWithHeader";
import PartBrowserWidget from "js/Widgets/PartBrowser/PartBrowserWidget";
import PartBrowserPanelControl from "./PartBrowserPanelControl";
export default (function (PanelBaseWithHeader: any, PartBrowserWidget: any, PartBrowserPanelControl: any) {
  'use strict';

  var PartBrowserPanel,
    __parent__ = PanelBaseWithHeader;
  PartBrowserPanel = function (this: any, layoutManager: any, params: any) {
    var options: Record<string, any> = {};
    //set properties from options
    options[PanelBaseWithHeader.OPTIONS.LOGGER_INSTANCE_NAME] = 'PartBrowserPanel';
    options[PanelBaseWithHeader.OPTIONS.HEADER_TITLE] = false;
    options[PanelBaseWithHeader.OPTIONS.NO_SCROLLING] = true;

    //call parent's constructor
    __parent__.apply(this, [options]);
    this._client = params.client;

    //initialize UI
    this._initialize();
    this.logger.debug('PartBrowserPanel ctor finished');
  };

  //inherit from PanelBaseWithHeader
  _.extend(PartBrowserPanel.prototype, __parent__.prototype);
  PartBrowserPanel.prototype._initialize = function (this: any) {
    var self = this;
    //set Widget title
    this.setTitle('Part Browser');
    this._partBrowserWidget = new PartBrowserWidget(this.$el);
    this._panelControl = new PartBrowserPanelControl(this._client, this._partBrowserWidget);
    this._panelControl.setReadOnly = function (isReadOnly: any) {
      self.setReadOnly(isReadOnly);
    };
  };

  /* OVERRIDE FROM WIDGET-WITH-HEADER */
  /* METHOD CALLED WHEN THE WIDGET'S READ-ONLY PROPERTY CHANGES */
  PartBrowserPanel.prototype.onReadOnlyChanged = function (this: any, isReadOnly: any) {
    //apply parent's onReadOnlyChanged
    __parent__.prototype.onReadOnlyChanged.call(this, isReadOnly);
    this._partBrowserWidget.setReadOnly(isReadOnly);
  };
  return PartBrowserPanel;
})(PanelBaseWithHeader, PartBrowserWidget, PartBrowserPanelControl);
