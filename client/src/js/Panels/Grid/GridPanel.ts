/*globals define, _, WebGMEGlobal*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import PanelBaseWithHeader from "js/PanelBase/PanelBaseWithHeader";
import IActivePanel from "js/PanelManager/IActivePanel";
import DataGridWidget from "js/Widgets/DataGrid/DataGridWidget";
import GridPanelContainmentControl from "./GridPanelContainmentControl";
export default (function (PanelBaseWithHeader: any, IActivePanel: any, DataGridWidget: any, GridPanelContainmentControl: any) {
  'use strict';

  var GridPanel;
  GridPanel = function (this: any, layoutManager: any, params: any) {
    var options: Record<string, any> = {};
    //set properties from options
    options[PanelBaseWithHeader.OPTIONS.LOGGER_INSTANCE_NAME] = 'GridPanel';
    options[PanelBaseWithHeader.OPTIONS.FLOATING_TITLE] = true;

    //call parent's constructor
    PanelBaseWithHeader.apply(this, [options, layoutManager]);
    this._client = params.client;

    //initialize UI
    this._initialize();
    this.logger.debug('GridPanel ctor finished');
  };

  //inherit from PanelBaseWithHeader
  _.extend(GridPanel.prototype, PanelBaseWithHeader.prototype);
  _.extend(GridPanel.prototype, IActivePanel.prototype);
  GridPanel.prototype._initialize = function (this: any) {
    //set Widget title
    this.setTitle('ContainmentGrid');
    this.widget = new DataGridWidget(this.$el);
    this.control = new GridPanelContainmentControl({
      client: this._client,
      widget: this.widget,
      panel: this
    });
    this.onActivate();
  };

  /* OVERRIDE FROM WIDGET-WITH-HEADER */
  /* METHOD CALLED WHEN THE WIDGET'S READ-ONLY PROPERTY CHANGES */
  GridPanel.prototype.onReadOnlyChanged = function (this: any, isReadOnly: any) {
    //apply parent's onReadOnlyChanged
    PanelBaseWithHeader.prototype.onReadOnlyChanged.call(this, isReadOnly);
    this.widget.setReadOnly(isReadOnly);
  };
  GridPanel.prototype.destroy = function (this: any) {
    this.control.destroy();
    this.widget.destroy();
    PanelBaseWithHeader.prototype.destroy.call(this);
    WebGMEGlobal.KeyboardManager.setListener(undefined);
    WebGMEGlobal.Toolbar.refresh();
  };
  GridPanel.prototype.onActivate = function (this: any) {
    this.widget.onActivate();
    this.control.attachClientEventListeners();
    WebGMEGlobal.KeyboardManager.setListener(this.widget);
    WebGMEGlobal.Toolbar.refresh();
  };
  GridPanel.prototype.onDeactivate = function (this: any) {
    this.widget.onDeactivate();
    this.control.detachClientEventListeners();
    WebGMEGlobal.KeyboardManager.setListener(undefined);
    WebGMEGlobal.Toolbar.refresh();
  };
  return GridPanel;
})(PanelBaseWithHeader, IActivePanel, DataGridWidget, GridPanelContainmentControl);
