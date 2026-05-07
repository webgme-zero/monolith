/*globals define, _*/
/*jshint browser: true*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import util from "js/util";
import CONSTANTS from "js/Constants";
import GMEConcepts from "js/Utils/GMEConcepts";
export default (function (util: any, CONSTANTS: any, GMEConcepts: any) {
  'use strict';

  function PropertyEditorControllerHelpers() {}
  PropertyEditorControllerHelpers.prototype._getNodeAttributeValues = function (node: any) {
    var result: Record<string, any> = {},
      attrNames = _.union(node.getAttributeNames() || [], node.getValidAttributeNames() || []),
      len = attrNames.length;
    while (--len >= 0) {
      var attrName = String(attrNames[len]);
      result[attrName] = node.getAttribute(attrName);
    }
    return util.flattenObject(result);
  };
  PropertyEditorControllerHelpers.prototype._getNodeRegistryValues = function (node: any, registryNames: any) {
    var result: Record<string, any> = {},
      len = registryNames.length;
    while (--len >= 0) {
      var registryName = String(registryNames[len]);
      result[registryName] = node.getRegistry(registryName);
    }
    return util.flattenObject(result);
  };
  PropertyEditorControllerHelpers.prototype._getPointerInfo = function (node: any) {
    var result: Record<string, any> = {},
      availablePointers = _.union(node.getValidPointerNames() || [], node.getPointerNames() || []),
      len = availablePointers.length,
      ptrTo;
    while (len--) {
      var pointerName = String(availablePointers[len]);
      if (pointerName === CONSTANTS.POINTER_BASE) {
        ptrTo = node.getBaseId();
      } else {
        ptrTo = node.getPointerId(pointerName);
      }
      ptrTo = ptrTo === null ? CONSTANTS.CORE.NULLPTR_RELID : ptrTo;
      result[pointerName] = ptrTo || '';
    }
    return util.flattenObject(result);
  };
  PropertyEditorControllerHelpers.prototype._isInvalidAttribute = function (selectedNodes: any, attrName: any) {
    var i = selectedNodes.length,
      node,
      validNames;
    while (i--) {
      node = selectedNodes[i];
      validNames = selectedNodes[i].getValidAttributeNames();
      if (validNames.indexOf(attrName) !== -1) {
        return false;
      }
    }
    return true;
  };
  PropertyEditorControllerHelpers.prototype._isInvalidAttributeValue = function (this: any, selectedNodes: any, attrName: any) {
    var result = false,
      attrValue,
      node;
    if (selectedNodes.length === 1) {
      node = selectedNodes[0];
      if (node) {
        attrValue = node.getAttribute(attrName);

        // We should not complain when there is no value at all.
        if (typeof attrValue === 'undefined') {
          return false;
        }
        try {
          result = !node.isValidAttributeValueOf(attrName, attrValue);
        } catch (e) {
          if (e.message.indexOf('Invalid regular expression') > -1) {
            this._logger.error('Invalid regular expression defined in the meta model for attribute "' + attrName + '"');
            result = true;
          } else {
            throw e;
          }
        }
      }
    }
    return result;
  };
  PropertyEditorControllerHelpers.prototype._getAttributeRange = function (selectedNodes: any, attrName: any) {
    var i = selectedNodes.length,
      range: Record<string, any> = {},
      nodeObj,
      schema;
    while (i--) {
      nodeObj = selectedNodes[i];
      schema = nodeObj.getAttributeMeta(attrName) || {};
      if (schema.hasOwnProperty('min')) {
        if (range.hasOwnProperty('min')) {
          range.min = schema.min > range.min ? schema.min : range.min;
        } else {
          range.min = schema.min;
        }
      }
      if (schema.hasOwnProperty('max')) {
        if (range.hasOwnProperty('max')) {
          range.max = schema.max < range.max ? schema.max : range.max;
        } else {
          range.max = schema.max;
        }
      }
    }
    return range;
  };
  PropertyEditorControllerHelpers.prototype._isInvalidPointer = function (this: any, selectedNodes: any, pointerName: any) {
    var i = selectedNodes.length,
      node,
      validNames;
    while (i--) {
      node = selectedNodes[i];
      if (node) {
        validNames = node.getValidPointerNames();
        if (validNames.indexOf(pointerName) !== -1 || this.NON_INVALID_PTRS.indexOf(pointerName) !== -1) {
          return false;
        }
      }
    }
    return true;
  };
  PropertyEditorControllerHelpers.prototype._isResettableRegistry = function (selectedNodes: any, regName: any) {
    var i = selectedNodes.length,
      ownRegistryNames,
      node;
    while (i--) {
      node = selectedNodes[i];
      if (node) {
        ownRegistryNames = node.getOwnRegistryNames();
        if (node.getOwnRegistryNames().indexOf(regName) === -1) {
          return false;
        }
      }
    }
    return true;
  };
  PropertyEditorControllerHelpers.prototype._isResettableAttribute = function (this: any, selectedNodes: any, attrName: any) {
    var i = selectedNodes.length,
      ownAttrNames,
      validNames,
      baseValidNames,
      node,
      baseNode;
    while (i--) {
      node = selectedNodes[i];
      if (node) {
        baseNode = this._client.getNode(node.getBaseId());
        validNames = node.getValidAttributeNames();
        baseValidNames = baseNode === null ? [] : baseNode.getValidAttributeNames();
        ownAttrNames = node.getOwnAttributeNames();
        if (ownAttrNames.indexOf(attrName) === -1) {
          return false;
        }
        if (baseValidNames.indexOf(attrName) === -1 && validNames.indexOf(attrName) !== -1) {
          return false;
        }
      }
    }
    return true;
  };
  PropertyEditorControllerHelpers.prototype._isReadonlyAttribute = function (selectedNodes: any, attrName: any) {
    var i;
    for (i = 0; i < selectedNodes.length; i += 1) {
      if ((selectedNodes[i].getAttributeMeta(attrName) || {}).readonly && selectedNodes[i].isMetaNode() !== true) {
        return true;
      }
    }
    return false;
  };
  PropertyEditorControllerHelpers.prototype._isResettablePointer = function (this: any, selectedNodes: any, pointerName: any) {
    var i = selectedNodes.length,
      ownPointerNames,
      node,
      validNames,
      baseValidNames,
      baseNode;
    while (i--) {
      node = selectedNodes[i];
      if (node) {
        baseNode = this._client.getNode(node.getBaseId());
        ownPointerNames = node.getOwnPointerNames();
        validNames = node.getValidPointerNames();
        baseValidNames = baseNode === null ? [] : baseNode.getValidPointerNames();
        if (ownPointerNames.indexOf(pointerName) === -1) {
          return false;
        }
        if (baseValidNames.indexOf(pointerName) === -1 && validNames.indexOf(pointerName) !== -1) {
          return false;
        }
      }
    }
    return true;
  };
  PropertyEditorControllerHelpers.prototype._canBeReplaceable = function (selectedNodes: any) {
    var i = selectedNodes.length;
    while (i--) {
      if (GMEConcepts.canBeReplaceable(selectedNodes[i].getId())) {
        // continue
      } else {
        return false;
      }
    }
    return true;
  };
  return PropertyEditorControllerHelpers;
})(util, CONSTANTS, GMEConcepts);
