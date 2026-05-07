/*globals define, WebGMEGlobal, $*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import Logger from "client/logger";
import PropertyGridPart from "js/Controls/PropertyGrid/PropertyGridPart";
export default (function (Logger: any, PropertyGridPart: any) {
  'use strict';

  var PropertyGrid;
  PropertyGrid = function (this: any) {
    var self = this;
    this._logger = Logger.create('gme:Controls:PropertyGrid:PropertyGrid', WebGMEGlobal.gmeConfig.client.log);
    this.$el = $('<div/>', {
      class: 'property-list'
    });
    this._propertyList = {};

    //this._widgetList = {};
    this._initDefaultWidgets();
    this._isReadOnly = false;
    this._ordered = false;
    this.__onChange = null;
    this.__onFinishChange = null;
    this.__onReset = null;
    this._pendingChange = null;
    this._gui = new PropertyGridPart({
      el: this.$el
    });
    this._gui.onChange(function (args: any) {
      self._logger.debug('onChange: ' + JSON.stringify(args));
      self._pendingChange = args;
      if (self.__onChange) {
        self.__onChange.call(self, args);
      }
    });
    this._gui.onFinishChange(function (args: any) {
      self._logger.debug('onFinishChange: ' + JSON.stringify(args));
      self._pendingChange = null;
      if (self.__onFinishChange) {
        self.__onFinishChange.call(self, args);
      }
    });
    this._gui.onReset(function (propertyName: any) {
      self._logger.debug('onReset: ' + propertyName);
      if (self.__onReset) {
        self.__onReset.call(self, propertyName);
      }
    });
    this._logger.debug('Created');
  };
  PropertyGrid.prototype._initDefaultWidgets = function () {
    //this._widgetList['default'] = new TextWidget();
  };
  PropertyGrid.prototype.registerWidgetForType = function (this: any, type: any, widget: any) {
    this._gui.registerWidgetForType(type, widget);
  };
  PropertyGrid.prototype._render = function (this: any) {
    var i,
      orderedPropNames: any[] = [];
    this._folders = {};
    this._widgets = {};
    this._gui.clear();
    if (this._ordered === true) {
      for (i in this._propertyList) {
        if (this._propertyList.hasOwnProperty(i)) {
          this._propertyList[i].id = i;
          orderedPropNames.push(i);
        }
      }
      orderedPropNames.sort();
      for (i = 0; i < orderedPropNames.length; i += 1) {
        this._addPropertyItem(orderedPropNames[i].split('.'), '', this._propertyList[orderedPropNames[i]], this._gui);
      }
    } else {
      for (i in this._propertyList) {
        if (this._propertyList.hasOwnProperty(i)) {
          this._propertyList[i].id = i;
          this._addPropertyItem(i.split('.'), '', this._propertyList[i], this._gui);
        }
      }
    }
  };
  PropertyGrid.prototype._addPropertyItem = function (this: any, attrID: any, prefix: any, propDesc: any, guiObj: any) {
    var parentFolderKey, parentFolderName;
    if (attrID.length > 1) {
      parentFolderName = attrID[0];
      parentFolderKey = prefix === '' ? parentFolderName : prefix + parentFolderName;
      this._folders[parentFolderKey] = this._folders[parentFolderKey] || guiObj.addFolder(parentFolderName);
      attrID.splice(0, 1);
      this._addPropertyItem(attrID, parentFolderKey + '.', propDesc, this._folders[parentFolderKey]);
    } else {
      if (propDesc.isFolder === true) {
        this._folders[propDesc.name] = guiObj.addFolder(propDesc.name, propDesc.text);
      } else {
        if (this._pendingChange && this._pendingChange.id === propDesc.id) {
          propDesc.originalValue = propDesc.value;
          propDesc.value = this._pendingChange.newValue;
          propDesc.focusWidget = true;
          this._pendingChange = null;
        }
        this._widgets[propDesc.id] = guiObj.add(propDesc);
      }
    }
  };

  /****************** PUBLIC FUNCTIONS ***********************************/

  PropertyGrid.prototype.setPropertyList = function (this: any, pList: any) {
    this._propertyList = pList || {};
    this._render();
    this.setReadOnly(this._isReadOnly);
  };
  PropertyGrid.prototype.onChange = function (this: any, fnc: any) {
    this.__onChange = fnc;
  };
  PropertyGrid.prototype.onFinishChange = function (this: any, fnc: any) {
    this.__onFinishChange = fnc;
  };
  PropertyGrid.prototype.onReset = function (this: any, fnc: any) {
    this.__onReset = fnc;
  };
  PropertyGrid.prototype.destroy = function (this: any) {
    this._gui.clear();
  };
  PropertyGrid.prototype.setOrdered = function (this: any, isOrdered: any) {
    if (this._ordered !== isOrdered) {
      this._ordered = isOrdered;
      this._render();
    }
  };
  PropertyGrid.prototype.setReadOnly = function (this: any, isReadOnly: any) {
    this._isReadOnly = isReadOnly;
    this._gui.setReadOnly(isReadOnly);
  };
  return PropertyGrid;
})(Logger, PropertyGridPart);
