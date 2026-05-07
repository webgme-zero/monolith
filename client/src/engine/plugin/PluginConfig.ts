/*globals define*/
/*eslint-env node, browser*/

/**
 * @author lattmann / https://github.com/lattmann
 */

'use strict';

/**
 * Initializes a new instance of plugin configuration.
 *
 * Note: this object is JSON serializable see serialize method.
 *
 * @param {object} config - deserializes an existing configuration to this object.
 * @alias PluginConfig
 * @constructor
 */
var PluginConfig = function (this: any, config?: any) {
  if (config) {
    var keys = Object.keys(config);
    for (var i = 0; i < keys.length; i += 1) {
      // TODO: check for type on deserialization
      this[keys[i]] = config[keys[i]];
    }
  }
};

/**
 * Serializes this object to a JSON representation.
 *
 * @returns {object}
 */
PluginConfig.prototype.serialize = function (this: any) {
  var keys = Object.keys(this);
  var result: Record<string, any> = {};
  for (var i = 0; i < keys.length; i += 1) {
    // TODO: check for type on serialization
    result[keys[i]] = this[keys[i]];
  }
  return result;
};
export default PluginConfig;
