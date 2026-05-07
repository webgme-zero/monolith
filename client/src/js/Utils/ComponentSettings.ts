/*globals define, WebGMEGlobal*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import UTIL from "common/util/util";
import superagent from "superagent";
export default (function (UTIL: any, superagent: any) {
  'use strict';

  // Only send out one setting update at a time.
  var ongoingRequests: any[] = [];
  function _sendUpdate(updateInfo: any) {
    superagent[updateInfo.method]('api/user/settings/' + updateInfo.componentId).send(updateInfo.newSettings).end(function (err: any, res: any) {
      ongoingRequests.shift();
      if (ongoingRequests.length > 0) {
        _sendUpdate(ongoingRequests[0]);
      }
      if (err || res.status !== 200) {
        updateInfo.cb(err || new Error('Did not return status 200: ' + res.status));
      } else {
        if (typeof WebGMEGlobal !== 'undefined') {
          if (WebGMEGlobal.userInfo && WebGMEGlobal.userInfo.settings) {
            WebGMEGlobal.userInfo.settings[updateInfo.componentId] = res.body;
          }
        }
        updateInfo.cb(null, res.body);
      }
    });
  }
  function _queueUpdate(updateInfo: any) {
    ongoingRequests.push(updateInfo);
    if (ongoingRequests.length === 1) {
      _sendUpdate(updateInfo);
    }
  }

  /**
   * Updates the defaultSettings based on passed settings.
   *
   * @param {object} defaultSettings - hardcoded in the component.
   * @param {object} [deploymentSettings] - defined on the server at config/components.json.
   * @param {object} [userSettings] - defined for the specific user.
   */
  function resolveSettings(defaultSettings: any, deploymentSettings: any, userSettings: any) {
    if (deploymentSettings && typeof deploymentSettings === 'object') {
      UTIL.updateFieldsRec(defaultSettings, deploymentSettings);
    }
    if (userSettings && typeof userSettings === 'object') {
      UTIL.updateFieldsRec(defaultSettings, userSettings);
    }
    return defaultSettings;
  }

  /**
   * Updates the defaultSettings trying ot extract values from WebGMEGlobal.
   *
   * @param {object} defaultSettings - Defined in the component itself.
   * @param {string} componentID - UniqueId for component.
   */
  function resolveWithWebGMEGlobal(defaultSettings: any, componentId: any) {
    var deploymentSettings, userSettings;
    if (typeof WebGMEGlobal === 'undefined') {
      throw new Error('WebGMEGlobal must be defined for this function, use resolveSettings');
    }
    deploymentSettings = WebGMEGlobal.componentSettings && WebGMEGlobal.componentSettings[componentId];
    userSettings = WebGMEGlobal.userInfo && WebGMEGlobal.userInfo.settings && WebGMEGlobal.userInfo.settings[componentId];
    return resolveSettings(defaultSettings, deploymentSettings, userSettings);
  }

  /**
   * Merges the currently stored settings for the user with the given new ones.
   *
   * If WebGMEGlobal is defined it will be updated to fit the new settings stored for the user.
   *
   * @param {string} componentID - UniqueId for component.
   * @param {object} newSettings - Settings that will be merged with the current stored ones.
   */
  function updateComponentSettings(componentId: any, newSettings: any, callback: any) {
    _queueUpdate({
      method: 'patch',
      componentId: componentId,
      newSettings: newSettings,
      cb: callback
    });
  }

  /**
   * Overwrites the currently stored settings for the user with the given new ones.
   *
   * If WebGMEGlobal is defined it will be updated to fit the new settings stored for the user.
   *
   * @param {string} componentID - UniqueId for component.
   * @param {object} newSettings - Settings that will be merged with the current stored ones.
   */
  function overwriteComponentSettings(componentId: any, newSettings: any, callback: any) {
    _queueUpdate({
      method: 'put',
      componentId: componentId,
      newSettings: newSettings,
      cb: callback
    });
  }
  return {
    resolveSettings: resolveSettings,
    resolveWithWebGMEGlobal: resolveWithWebGMEGlobal,
    updateComponentSettings: updateComponentSettings,
    overwriteComponentSettings: overwriteComponentSettings
  };
})(UTIL, superagent);
