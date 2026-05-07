/*globals define */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import DragConstants from "./DragConstants";
import DragEffects from "./DragEffects";
export default (function (DragConstants: any, DragEffects: any) {
  'use strict';

  function getParams(dragInfo: any, params: any, defaultValue: any) {
    var result = defaultValue;
    if (dragInfo && params) {
      if (dragInfo.hasOwnProperty(params)) {
        result = dragInfo[params];
      }
    }
    return result;
  }
  function getDragItems(dragInfo: any) {
    return getParams(dragInfo, DragConstants.DRAG_ITEMS, []);
  }
  function getDragEffects(dragInfo: any) {
    return getParams(dragInfo, DragConstants.DRAG_EFFECTS, []);
  }
  function getDragParams(dragInfo: any) {
    return getParams(dragInfo, DragConstants.DRAG_PARAMS, undefined);
  }
  return {
    getDragItems: getDragItems,
    getDragEffects: getDragEffects,
    getDragParams: getDragParams,
    DRAG_EFFECTS: DragEffects
  };
})(DragConstants, DragEffects);
