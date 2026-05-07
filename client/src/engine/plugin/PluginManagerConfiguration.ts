/*globals define*/
/*eslint-env node, browser*/

/**
 * @author lattmann / https://github.com/lattmann
 */

'use strict';

/**
 * Initializes a new instance of plugin manager configuration.
 *
 * Note: this object is JSON serializable see serialize method.
 *
 * @param config - deserializes an existing configuration to this object.
 * @constructor
 */
var PluginManagerConfiguration = function (this: any, config: any) {
  if (config) {
    var keys = Object.keys(config);
    for (var i = 0; i < keys.length; i += 1) {
      // TODO: check for type on deserialization
      this[keys[i]] = config[keys[i]];
    }
  }
};

//  TODO: something like this
//        config = {
//           "host": CONFIG.mongoip,
//           "port": CONFIG.mongoport,
//            "database": "multi",
//            "project": "CyPhyLight",
//            "token": "",
//            "selected": selectedID,
//            "commit": null, //"#668b3babcdf2ddcd7ba38b51acb62d63da859d90",
//            "branchName": "master"
//        }

/**
 * Serializes this object to a JSON representation.
 *
 * @returns {{}}
 */
PluginManagerConfiguration.prototype.serialize = function (this: any) {
  var keys = Object.keys(this);
  var result: Record<string, any> = {};
  for (var i = 0; i < keys.length; i += 1) {
    // TODO: check for type on serialization
    result[keys[i]] = this[keys[i]];
  }
  return result;
};
export default PluginManagerConfiguration;
