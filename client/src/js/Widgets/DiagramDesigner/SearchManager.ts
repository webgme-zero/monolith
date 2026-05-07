/*globals define, WebGMEGlobal, _*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import Logger from "client/logger";
import DiagramDesignerWidgetConstants from "./DiagramDesignerWidget.Constants";
export default (function (Logger: any, DiagramDesignerWidgetConstants: any) {
  'use strict';

  var SearchManager;
  SearchManager = function (this: any, options: any) {
    var loggerName = options && options.loggerName || 'gme:Widgets:DiagramDesigner:SearchManager';
    this.logger = options && options.logger || Logger.create(loggerName, WebGMEGlobal.gmeConfig.client.log);
    this._diagramDesigner = options ? options.diagramDesigner : null;
    if (this._diagramDesigner === undefined || this._diagramDesigner === null) {
      this.logger.error('Trying to initialize a SearchManager without a diagramDesigner...');
      throw 'SearchManager can not be created';
    }
    this._highlightedElements = [];
    this._lastSearchDesc = '';
    this.logger.debug('SearchManager ctor finished');
  };
  SearchManager.prototype.initialize = function (this: any, el: any) {
    var self = this;
    this.$el = el;
    this._diagramDesigner.addEventListener(this._diagramDesigner.events.ON_COMPONENT_DELETE, function (__diagramDesigner: any, componentId: any) {
      self._onComponentDelete(componentId);
    });
  };
  SearchManager.prototype.activate = function (this: any) {
    if (this._diagramDesigner.toolbarItems && this._diagramDesigner.toolbarItems.filterBox) {
      this._diagramDesigner.toolbarItems.filterBox.enabled(true);
      this._diagramDesigner.toolbarItems.filterBox.setText('');
    }
    this.filterItems('');
  };
  SearchManager.prototype.deactivate = function (this: any) {
    if (this._diagramDesigner.toolbarItems && this._diagramDesigner.toolbarItems.filterBox) {
      this._diagramDesigner.toolbarItems.filterBox.setText('');
      this._diagramDesigner.toolbarItems.filterBox.enabled(false);
    }
    this.filterItems('');
  };
  SearchManager.prototype.filterItems = function (this: any, searchDesc: any) {
    if (searchDesc && searchDesc !== '') {
      this.$el.addClass(DiagramDesignerWidgetConstants.HIGHLIGHT_MODE_CLASS);
      this._doSearch(searchDesc);
    } else {
      this.$el.removeClass(DiagramDesignerWidgetConstants.HIGHLIGHT_MODE_CLASS);
      this._clear();
    }
  };
  SearchManager.prototype.applyLastSearch = function (this: any) {
    var lastSearchDesc = this._lastSearchDesc;
    this._clear();
    this.filterItems(lastSearchDesc);
  };
  SearchManager.prototype._doSearch = function (this: any, searchDesc: any) {
    var results: any[] = [],
      itemIDs = this._diagramDesigner.itemIds,
      items = this._diagramDesigner.items,
      len,
      id,
      diff,
      idx;
    this._lastSearchDesc = searchDesc;

    //go through the items first
    len = itemIDs.length;
    while (len--) {
      id = itemIDs[len];
      if (items[id].doSearch(searchDesc)) {
        results.push(id);
      }
    }

    //check deleted nodes
    diff = _.difference(this._highlightedElements, results);
    len = diff.length;
    while (len--) {
      id = diff[len];
      if (items[id]) {
        items[id].unHighlight();
      }
      idx = this._highlightedElements.indexOf(id);
      this._highlightedElements.splice(idx, 1);
    }

    //check added nodes
    diff = _.difference(results, this._highlightedElements);
    len = diff.length;
    while (len--) {
      id = diff[len];
      if (items[id]) {
        items[id].highlight();
      }
      this._highlightedElements.push(id);
    }
  };
  SearchManager.prototype._onComponentDelete = function (this: any, componentId: any) {
    var idx = this._highlightedElements.indexOf(componentId);
    if (idx !== -1) {
      this._highlightedElements.splice(idx, 1);
    }
  };
  SearchManager.prototype._clear = function (this: any) {
    //unhighlight all the highlighted
    var i = this._highlightedElements.length;
    while (i--) {
      if (this._diagramDesigner.items.hasOwnProperty(this._highlightedElements[i])) {
        this._diagramDesigner.items[this._highlightedElements[i]].unHighlight();
      }
    }
    this._highlightedElements = [];
    this._lastSearchDesc = '';
  };
  return SearchManager;
})(Logger, DiagramDesignerWidgetConstants);
