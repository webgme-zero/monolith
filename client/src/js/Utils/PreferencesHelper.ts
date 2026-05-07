/*globals define, _*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import _underscore from "underscore";
import ASSERT from "common/util/assert";
export default (function (_underscore: any, ASSERT: any) {
  'use strict';

  var Preferences, _client;
  Preferences = function (this: any, registyList: any) {
    this._registryList = registyList ? JSON.parse(JSON.stringify(registyList)) : [];
  };
  Preferences.prototype.getRegistry = function (this: any, objID: any, regKey: any, includeItemRegistry: any) {
    var i,
      len = this._registryList.length,
      result,
      registryDesc,
      container,
      setNames,
      memberIds;
    for (i = 0; i < len; i += 1) {
      registryDesc = this._registryList[i];
      container = _client.getNode(registryDesc.containerID);
      if (container) {
        setNames = container.getSetNames();
        if (registryDesc.setID && setNames.indexOf(registryDesc.setID) !== -1) {
          memberIds = container.getMemberIds(registryDesc.setID);
          if (memberIds.indexOf(objID) !== -1) {
            result = container.getMemberRegistry(registryDesc.setID, objID, regKey);
            if (result !== undefined && result !== null) {
              break;
            }
          }
        }
      }
    }

    //if still not found and interested in item's registry, try that
    if ((result === undefined || result === null) && includeItemRegistry === true) {
      container = _client.getNode(objID);
      if (container) {
        result = container.getRegistry(regKey);
      }
    }
    return result;
  };
  Preferences.prototype.setRegistry = function (this: any, objID: any, regKey: any, value: any) {
    var registryDesc;
    if (this._registryList.length === 0) {
      //no prefernece list, writing item's registry
      _client.setRegistry(objID, regKey, value);
    } else {
      registryDesc = this._registryList[0];
      _client.setMemberRegistry(registryDesc.containerID, objID, registryDesc.setID, regKey, value);
    }
  };
  Preferences.prototype.delRegistry = function (this: any, objID: any, regKey: any) {
    var registryDesc;
    if (this._registryList.length === 0) {
      //no prefernece list, writing item's registry
      _client.delRegistry(objID, regKey);
    } else {
      registryDesc = this._registryList[0];
      _client.delMemberRegistry(registryDesc.containerID, objID, registryDesc.setID, regKey);
    }
  };
  var _initialize = function (c: any) {
    //if already initialized, just return
    if (_client) {
      return;
    }
    _client = c;
  };
  var _getPreferencesInstance = function (registyList: any) {
    if (registyList) {
      ASSERT(registyList);
      ASSERT(_.isArray(registyList));
      ASSERT(registyList.length > 0);
    }
    return new Preferences(registyList);
  };

  //return utility functions
  return {
    initialize: _initialize,
    getPreferences: _getPreferencesInstance
  };
})(_underscore, ASSERT);
