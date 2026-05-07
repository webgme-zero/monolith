/*globals define*/
/*eslint-env node, browser*/
/**
 * Plugin for generating layouts.
 * @author brollb / https://github.com/brollb
 * @module CorePlugins:LayoutGenerator
 */
import PluginBase from "plugin/PluginBase";
import pluginMetadata from "./metadata.json";
import ejs from "ejs";
import TEMPLATES from "plugin/LayoutGenerator/LayoutGenerator/Templates/Templates";
export default (function (PluginBase: any, pluginMetadata: any, ejs: any, TEMPLATES: any) {
  'use strict';

  /**
   * Initializes a new instance of LayoutGenerator.
   * @class
   * @augments {PluginBase}
   * @classdesc This class represents the plugin LayoutGenerator.
   * @constructor
   */
  function LayoutGenerator(this: any) {
    // Call base class' constructor.
    PluginBase.call(this);
    this.pluginMetadata = pluginMetadata;
  }
  LayoutGenerator.metadata = pluginMetadata;

  // Prototypical inheritance from PluginBase.
  LayoutGenerator.prototype = Object.create(PluginBase.prototype);
  LayoutGenerator.prototype.constructor = LayoutGenerator;

  /**
   * Main function for the plugin to execute. This will perform the execution.
   * Notes:
   * - Always log with the provided logger.[error,warning,info,debug].
   * - Do NOT put any user interaction logic UI, etc. inside this method.
   * - callback always has to be called even if error happened.
   *
   * @param {function(string, plugin.PluginResult)} callback - the result callback
   */
  LayoutGenerator.prototype.main = function (this: any, callback: any) {
    var self = this,
      content,
      artifact,
      count,
      files,
      file,
      filePath,
      getFilePath,
      onAddFile = function (err: any) {
        if (err) {
          callback(err, self.result);
          return;
        }
        if (--count === 0) {
          self.blobClient.saveAllArtifacts(function (err: any, hashes: any) {
            if (err) {
              callback(err, self.result);
              return;
            }
            // Layout instructions
            self.createMessage(null, 'Extract the layoutFiles.zip' + ' in your repository root.');
            self.createMessage(null, 'Set "config.visualization.layout.default" to "' + content.layoutID + '"');
            self.createMessage(null, 'Reload the browser and server to use the new layout');
            self.result.addArtifact(hashes[0]);
            self.logger.info('Artifacts are saved here: ' + hashes.toString());
            self.result.setSuccess(true);
            callback(null, self.result);
          });
        }
      };

    // Create the content used in the template files
    content = self.getCurrentConfig();
    content.date = new Date();
    content.version = this.getVersion();
    getFilePath = LayoutGenerator.getFilePath.bind(null, content.layoutID);
    files = Object.keys(TEMPLATES);
    count = files.length;
    artifact = self.blobClient.createArtifact('layoutFiles');
    for (var i = files.length; i--;) {
      file = ejs.render(TEMPLATES[files[i]], content);
      filePath = getFilePath(files[i]);
      artifact.addFile(filePath, file, onAddFile);
    }
  };
  LayoutGenerator.getFilePath = function (layoutName: any, fileName: any) {
    var baseUrl = 'src/client/js/Layouts/' + layoutName;

    // Create the appropriate file name
    fileName = fileName.replace(/\.ejs$/, '');
    fileName = fileName.replace(/Layout/g, layoutName);
    return [baseUrl, fileName].join('/');
  };
  return LayoutGenerator;
})(PluginBase, pluginMetadata, ejs, TEMPLATES);
