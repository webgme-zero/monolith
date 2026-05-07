/*globals define, $, _*/
/*jshint browser: true, camelcase: false*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import Logger from "client/logger";
import clientUtil from "js/util";
import DragHelper from "js/DragDrop/DragHelper";
import DiagramDesignerWidget from "js/Widgets/DiagramDesigner/DiagramDesignerWidget";
import ICheckBox from "js/Controls/iCheckBox";
import MetaInconsistencyResultWidget from "js/Widgets/MetaInconsistencyResult/MetaInconsistencyResultWidget";
import MetaEditorPointerNamesDialog from "./MetaEditorPointerNamesDialog";
import "./styles/MetaEditorWidget.css";
export default (function (Logger: any, clientUtil: any, DragHelper: any, DiagramDesignerWidget: any, ICheckBox: any, MetaInconsistencyResultWidget: any, MetaEditorPointerNamesDialog: any, __unused_7: any) {
  'use strict';

  function MetaEditorWidget(this: any, container: any, params: any) {
    params = params || {};
    params.loggerName = 'gme:Widgets:MetaEditor:MetaEditorWidget';

    //disable line style parameter controls in toolbar
    params.lineStyleControls = false;
    params.tabsEnabled = true;
    params.addTabs = true;
    params.deleteTabs = true;
    params.reorderTabs = true;
    DiagramDesignerWidget.call(this, container, params);
    this.$el.parent().addClass('meta-editor-widget');
    this.logger.debug('MetaEditorWidget ctor');
  }
  _.extend(MetaEditorWidget.prototype, DiagramDesignerWidget.prototype);
  MetaEditorWidget.prototype._initializeUI = function /*containerElement*/
  (this: any) {
    DiagramDesignerWidget.prototype._initializeUI.apply(this, arguments);
    this.logger.debug('MetaEditorWidget._initializeUI');

    //disable connection to a connection
    this._connectToConnection = false;
    this._initializeFilterPanel();
    this._initializeMetaConsistencyResult();
  };
  MetaEditorWidget.prototype._afterManagersInitialized = function (this: any) {
    //turn off item rotation
    this.enableRotate(false);
  };
  MetaEditorWidget.prototype._initializeFilterPanel = function (this: any) {
    /**** create FILTER PANEL ****/
    this.$filterPanel = $('<div/>', {
      class: 'filterPanel no-print'
    });
    this.$filterPanel.html('<div class="header">FILTER</div><ul class="body"></ul>');
    this.$filterHeader = this.$filterPanel.find('.header');
    this.$filterUl = this.$filterPanel.find('ul.body');
    this.$el.parent().append(this.$filterPanel);
    this._filterCheckboxes = {};
  };
  MetaEditorWidget.prototype._initializeMetaConsistencyResult = function (this: any) {
    var self = this;
    this.$metaConsistencyResults = $('<div/>', {
      class: 'meta-consistency-result-container'
    });
    this.$metaConsistencyResults.append($('<h3>', {
      text: 'Meta-model Inconsistencies',
      class: 'meta-inconsistency-header'
    }).append($('<i/>', {
      class: 'fa fa-check-circle-o close-result pull-left',
      title: 'Close result view'
    }).on('click', function () {
      self.showMetaConsistencyResults([]);
    })));
    this._metaInconsistencyWidget = new MetaInconsistencyResultWidget(this.$metaConsistencyResults, {
      dividerAtTop: true,
      dividerAtBottom: true
    });
    this.$el.parent().append(this.$metaConsistencyResults);
  };
  MetaEditorWidget.prototype._checkChanged = function (this: any, value: any, isChecked: any) {
    this._refreshHeaderText();
    this.logger.debug('CheckBox checkChanged: ' + value + ', checked: ' + isChecked);
    this.onCheckChanged(value, isChecked);
  };
  MetaEditorWidget.prototype.onCheckChanged = function /*value, isChecked*/
  (this: any) {
    this.logger.warn('MetaEditorWidget.onCheckChanged(value, isChecked) is not overridden!');
  };
  MetaEditorWidget.prototype.showMetaConsistencyResults = function (this: any, results: any) {
    this._metaInconsistencyWidget.destroy();
    this._metaInconsistencyWidget._onLinkClickHandler = this.onInconsistencyLinkClicked;
    if (results.length > 0) {
      this._metaInconsistencyWidget.showResults(results);
      this.$el.parent().addClass('show-meta-consistency-result');
    } else {
      this.$el.parent().removeClass('show-meta-consistency-result');
    }
  };
  MetaEditorWidget.prototype.onInconsistencyLinkClicked = function (this: any, gmeId: any) {
    this.logger.warn('MetaEditorWidget.onInconsistencyLinkClicked not overwritten in controller, gmeId:', gmeId);
  };
  MetaEditorWidget.prototype.addFilterItem = function (this: any, text: any, value: any, iconEl: any) {
    var item = $('<li/>', {
        class: 'filterItem'
      }),
      checkBox,
      self = this;
    checkBox = new ICheckBox({
      checkChangedFn: function (data: any, isChecked: any) {
        self._checkChanged(value, isChecked);
      }
    });
    item.append(iconEl.addClass('inline'));
    item.append(text);
    item.append(checkBox.el);
    this.$filterUl.append(item);
    this._refreshHeaderText();
    this._filterCheckboxes[value] = checkBox;
    return item;
  };
  MetaEditorWidget.prototype._refreshHeaderText = function (this: any) {
    var all = this.$filterUl.find('.iCheckBox').length,
      on = this.$filterUl.find('.iCheckBox.checked').length;
    this.$filterHeader.html('FILTER' + (all === on ? '' : ' *'));
  };
  MetaEditorWidget.prototype.selectNewPointerName = function (existingPointerNames: any, notAllowedPointerNames: any, isSet: any, callback: any) {
    new MetaEditorPointerNamesDialog().show({
      existingNames: existingPointerNames,
      notAllowedNames: notAllowedPointerNames,
      isSet: isSet,
      addPopularPointerNames: isSet === false
    }, callback);
  };
  MetaEditorWidget.prototype.setFilterChecked = function (this: any, value: any) {
    if (this._filterCheckboxes[value] && !this._filterCheckboxes[value].isChecked()) {
      this._filterCheckboxes[value].setChecked(true);
    }
  };
  MetaEditorWidget.prototype.getDragEffects = function /*selectedElements, event*/
  () {
    //the only drag is a MOVE
    return [DragHelper.DRAG_EFFECTS.DRAG_MOVE];
  };

  /* OVERWRITE DiagramDesignerWidget.prototype._dragHelper */
  MetaEditorWidget.prototype._dragHelper = function (this: any, el: any, event: any, dragInfo: any) {
    var helperEl = DiagramDesignerWidget.prototype._dragHelper.apply(this, [el, event, dragInfo]);

    //clear out default 'Move' text from helperEl
    helperEl.empty();
    return helperEl;
  };
  return MetaEditorWidget;
})(Logger, clientUtil, DragHelper, DiagramDesignerWidget, ICheckBox, MetaInconsistencyResultWidget, MetaEditorPointerNamesDialog, undefined);
