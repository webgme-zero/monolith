/*globals define*/
/*eslint-env node, browser*/
/**
 * Plugin for generating AddOns.
 *
 * @author pmeijer / https://github.com/pmeijer
 * @module CorePlugins:GenerateAll
 */
import PluginBase from "plugin/PluginBase";
import pluginMetadata from "./metadata.json";
import Q from "q";
export default (function (PluginBase: any, pluginMetadata: any, Q: any) {
  'use strict';

  function GenerateAll(this: any) {
    // Call base class's constructor
    PluginBase.call(this);
    this.pluginMetadata = pluginMetadata;
  }
  GenerateAll.metadata = pluginMetadata;

  // Prototypical inheritance from PluginBase.
  GenerateAll.prototype = Object.create(PluginBase.prototype);
  GenerateAll.prototype.constructor = GenerateAll;
  GenerateAll.prototype.main = function (this: any, callback: any) {
    var self = this;
    Q.all(this.getPluginDependencies().map(function (id: any) {
      return self.invokePlugin(id);
    })).then(function (results: any) {
      var hasFailures = false;
      results.forEach(function (result: any) {
        // Result is instance of InterPluginResult
        if (result.getSuccess() === false) {
          hasFailures = true;
        } else {
          // Notifications from the invoked plugin are already emitted.

          // Artifacts are stored on the blob - we want them reported in the final result.
          result.getArtifacts().forEach(function (metadataHash: any) {
            self.result.addArtifact(metadataHash);
          });

          // Plugin message are available at getMessages (here we prepend the plugin name)
          result.getMessages().forEach(function (message: any) {
            message.message = result.getPluginName() + ' : ' + message.message;
            self.result.addMessage(message);
          });

          // Attempted saves are not persisted and committed. The messages are accessible.
          // result.getCommitMessages();
        }

        // The instance of the invoked plugin is available at result.pluginInstance
      });
      if (hasFailures) {
        throw new Error('Called plugin failed with error');
      }
      self.result.setSuccess(true);
      callback(null, self.result);
    }).catch(function (err: any) {
      self.result.setSuccess(false);
      self.logger.error(err.stack);
      callback(err, self.result);
    }).done();
  };
  return GenerateAll;
})(PluginBase, pluginMetadata, Q);
