/*globals define, $*/
/*jshint browser: true*/
/**
 * @author finger563 / https://github.com/finger563
 */
import WidgetBase from "js/Controls/PropertyGrid/Widgets/WidgetBase";
export default (function (WidgetBase: any) {
  'use strict';

  var SortableWidget,
    SORTABLE_EL = $(),
    SORTABLE_BASE = $('<ul class="ui-sortable" style="padding: 5px 0 0 0; list-style-type: none;"></ul>');
  SortableWidget = function (this: any, propertyDesc: any) {
    var self = this;
    WidgetBase.call(this, propertyDesc);
    this._readOnly = false;
    this.__sortable = SORTABLE_BASE.clone();
    this.valueItems.map(function (sortable: any) {
      self.addSortable(sortable);
    });
    this.__sortable.sortable({
      stop: function (event: any, ui: any) {
        self.propertyValue = self.getResult();
      }
    }).disableSelection();
    this.el.append(this.__sortable);
  };
  SortableWidget.prototype = Object.create(WidgetBase.prototype);
  SortableWidget.prototype.constructor = SortableWidget;
  SortableWidget.prototype.setReadOnly = function (this: any, isReadOnly: any) {
    WidgetBase.prototype.setReadOnly.call(this, isReadOnly);
    if (this._isReadOnly === true) {
      this.__sortable.attr('disabled', 'disabled');
    } else {
      this.__sortable.removeAttr('disabled');
    }
  };
  SortableWidget.prototype.addSortable = function (this: any, sortable: any) {
    var self = this;
    self.__sortable.append($('<li>', {
      class: "alert alert-info ui-sortable-handle",
      style: "margin: 0 4px 4px 4px; padding: 4px;",
      title: sortable,
      text: sortable
    }));
  };
  SortableWidget.prototype.getResult = function (this: any) {
    var result: any[] = [];
    this.__sortable.children('li').each(function (index: any, li: any) {
      result.push($(li).text().trim());
    });
    return result;
  };
  return SortableWidget;
})(WidgetBase);
