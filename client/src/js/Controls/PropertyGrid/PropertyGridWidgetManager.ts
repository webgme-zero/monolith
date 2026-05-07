/*globals define, _ */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import StringWidget from "js/Controls/PropertyGrid/Widgets/StringWidget";
import NumberBoxWidget from "js/Controls/PropertyGrid/Widgets/NumberBoxWidget";
import BooleanWidget from "js/Controls/PropertyGrid/Widgets/BooleanWidget";
import LabelWidget from "js/Controls/PropertyGrid/Widgets/LabelWidget";
import iCheckBoxWidget from "js/Controls/PropertyGrid/Widgets/iCheckBoxWidget";
import OptionWidget from "js/Controls/PropertyGrid/Widgets/OptionWidget";
import ColorPickerWidget from "js/Controls/PropertyGrid/Widgets/ColorPickerWidget";
import colorUtil from "js/Utils/ColorUtil";
import DialogWidget from "js/Controls/PropertyGrid/Widgets/DialogWidget";
import AssetWidget from "js/Controls/PropertyGrid/Widgets/AssetWidget";
import FloatWidget from "js/Controls/PropertyGrid/Widgets/FloatWidget";
import IntegerWidget from "js/Controls/PropertyGrid/Widgets/IntegerWidget";
import PointerWidget from "js/Controls/PropertyGrid/Widgets/PointerWidget";
import MetaTypeWidget from "js/Controls/PropertyGrid/Widgets/MetaTypeWidget";
import MultiSelectWidget from "js/Controls/PropertyGrid/Widgets/MultiSelectWidget";
import SvgSelectWidget from "js/Controls/PropertyGrid/Widgets/SvgSelectWidget";
import MultilineWidget from "js/Controls/PropertyGrid/Widgets/MultilineWidget";
import SortableWidget from "js/Controls/PropertyGrid/Widgets/SortableWidget";
import RangeWidget from "js/Controls/PropertyGrid/Widgets/RangeWidget";
import PROPERTY_GRID_WIDGETS from "./PropertyGridWidgets";
export default (function (StringWidget: any, NumberBoxWidget: any, BooleanWidget: any, LabelWidget: any, iCheckBoxWidget: any, OptionWidget: any, ColorPickerWidget: any, colorUtil: any, DialogWidget: any, AssetWidget: any, FloatWidget: any, IntegerWidget: any, PointerWidget: any, MetaTypeWidget: any, MultiSelectWidget: any, SvgSelectWidget: any, MultilineWidget: any, SortableWidget: any, RangeWidget: any, PROPERTY_GRID_WIDGETS: any) {
  'use strict';

  var PropertyGridWidgetManager;
  PropertyGridWidgetManager = function (this: any) {
    this._registeredWidgets = {};
  };
  PropertyGridWidgetManager.prototype.getWidgetForProperty = function (this: any, propDesc: any) {
    var type = propDesc.valueType || typeof propDesc.value,
      readOnly = propDesc.readOnly === true,
      isSortable = type.toLowerCase() == 'sortable',
      isOption = _.isArray(propDesc.valueItems) && !isSortable,
      isColor = colorUtil.isColor(propDesc.value),
      specificWidget = propDesc.widget,
      widget;
    if (propDesc.multiline) {
      specificWidget = PROPERTY_GRID_WIDGETS.MULTILINE;
    }
    if (typeof propDesc.increment === 'number' && typeof propDesc.minValue === 'number' && typeof propDesc.maxValue === 'number') {
      specificWidget = PROPERTY_GRID_WIDGETS.RANGE_WIDGET;
    }
    if (readOnly && type !== 'boolean' && type !== 'asset') {
      widget = new LabelWidget(propDesc);
    } else if (specificWidget) {
      switch (specificWidget) {
        case PROPERTY_GRID_WIDGETS.DIALOG_WIDGET:
          widget = new DialogWidget(propDesc);
          break;
        case PROPERTY_GRID_WIDGETS.META_TYPE_WIDGET:
          widget = new MetaTypeWidget(propDesc);
          break;
        case PROPERTY_GRID_WIDGETS.POINTER_WIDGET:
          widget = new PointerWidget(propDesc);
          break;
        case PROPERTY_GRID_WIDGETS.MULTI_SELECT_WIDGET:
          widget = new MultiSelectWidget(propDesc);
          break;
        case PROPERTY_GRID_WIDGETS.COLOR_PICKER:
          widget = new ColorPickerWidget(propDesc);
          break;
        case PROPERTY_GRID_WIDGETS.SVG_SELECT:
          widget = new SvgSelectWidget(propDesc);
          break;
        case PROPERTY_GRID_WIDGETS.MULTILINE:
          widget = new MultilineWidget(propDesc);
          break;
        case PROPERTY_GRID_WIDGETS.RANGE_WIDGET:
          widget = new RangeWidget(propDesc);
          break;
        default:
          widget = new specificWidget(propDesc);
          break;
      }
    } else if (isOption) {
      widget = new OptionWidget(propDesc);
    } else if (isSortable) {
      widget = new SortableWidget(propDesc);
    } else if (isColor) {
      widget = new ColorPickerWidget(propDesc);
    } else if (type === 'asset') {
      widget = new AssetWidget(propDesc);
    } else if (type === 'float') {
      widget = new FloatWidget(propDesc);
    } else if (type === 'integer') {
      widget = new IntegerWidget(propDesc);
    } else {
      if (this._registeredWidgets[type]) {
        widget = new this._registeredWidgets[type](propDesc);
      } else if (type === 'number') {
        widget = new NumberBoxWidget(propDesc);
      } else if (type === 'boolean') {
        widget = new BooleanWidget(propDesc);
      } else {
        widget = new StringWidget(propDesc);
      }
    }
    widget.setReadOnly(readOnly);
    return widget;
  };
  PropertyGridWidgetManager.prototype.registerWidgetForType = function (this: any, type: any, widget: any) {
    if (typeof widget === 'string') {
      switch (widget) {
        case 'iCheckBox':
          this.registerWidgetForType(type, iCheckBoxWidget);
          break;
        default:
          break;
      }
    } else {
      this._registeredWidgets[type] = widget;
    }
  };
  return PropertyGridWidgetManager;
})(StringWidget, NumberBoxWidget, BooleanWidget, LabelWidget, iCheckBoxWidget, OptionWidget, ColorPickerWidget, colorUtil, DialogWidget, AssetWidget, FloatWidget, IntegerWidget, PointerWidget, MetaTypeWidget, MultiSelectWidget, SvgSelectWidget, MultilineWidget, SortableWidget, RangeWidget, PROPERTY_GRID_WIDGETS);
