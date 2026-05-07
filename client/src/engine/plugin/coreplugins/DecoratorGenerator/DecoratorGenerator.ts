/*globals define*/
/*eslint-env node, browser*/
/**
 * Plugin for generating a decorator. Generating a META aware plugin is experimental and the generated code
 * may need some tweaks.
 * @author zhangpn / https://github.com/zhangpn
 * @module CorePlugins:DecoratorGenerator
 */
import PluginBase from "plugin/PluginBase";
import pluginMetadata from "./metadata.json";
import TEMPLATES_INHERIT from "plugin/DecoratorGenerator/DecoratorGenerator/TemplatesInherit/Templates";
import TEMPLATES_MINIMAL from "plugin/DecoratorGenerator/DecoratorGenerator/TemplatesMinimal/Templates";
import ejs from "ejs";
export default (function (PluginBase: any, pluginMetadata: any, TEMPLATES_INHERIT: any, TEMPLATES_MINIMAL: any, ejs: any) {
  'use strict';

  /**
   * Initializes a new instance of DecoratorGenerator.
   * @class
   * @augments {PluginBase}
   * @classdesc This class represents the plugin DecoratorGenerator.
   * @constructor
   */
  function DecoratorGenerator(this: any) {
    // Call base class' constructor.
    PluginBase.call(this);
    this.pluginMetadata = pluginMetadata;
  }
  DecoratorGenerator.metadata = pluginMetadata;

  // Prototypical inheritance from PluginBase.
  DecoratorGenerator.prototype = Object.create(PluginBase.prototype);
  DecoratorGenerator.prototype.constructor = DecoratorGenerator;

  /**
   * Main function for the plugin to execute. This will perform the execution.
   * Notes:
   * - Always log with the provided logger.[error,warning,info,debug].
   * - Do NOT put any user interaction logic UI, etc. inside this method.
   * - callback always has to be called even if error happened.
   *
   * @param {function(string, plugin.PluginResult)} callback - the result callback
   */
  DecoratorGenerator.prototype.main = function (this: any, callback: any) {
    // Use self to access core, project, result, logger etc from PluginBase.
    // These are all instantiated at this point.
    var self = this,
      config = self.getCurrentConfig(),
      filesToAdd: Record<string, any> = {},
      success,
      artifact;
    if (config.inherit) {
      success = self.renderInheritTemplates(filesToAdd, config);
    } else {
      success = self.renderMinimalTemplates(filesToAdd, config);
    }
    artifact = self.blobClient.createArtifact(config.decoratorName + 'Decorator');
    artifact.addFiles(filesToAdd, function (err /*, hashes*/: any) {
      if (err) {
        callback(err, self.result);
        return;
      }
      artifact.save(function (err: any, hash: any) {
        if (err) {
          callback(err, self.result);
          return;
        }
        self.result.addArtifact(hash);
        self.result.setSuccess(success);
        callback(null, self.result);
      });
    });
  };
  DecoratorGenerator.prototype.renderMinimalTemplates = function (filesToAdd: any, config: any) {
    var baseDir = config.decoratorName + 'Decorator/',
      path,
      dataModel = {
        id: config.decoratorName
      },
      templateName;
    for (templateName in TEMPLATES_MINIMAL) {
      if (Object.hasOwn(TEMPLATES_MINIMAL, templateName)) {
        path = templateName.substring(0, templateName.length - '.ejs'.length);
        path = baseDir + path.replace('__ID__', config.decoratorName);
        filesToAdd[path] = ejs.render(TEMPLATES_MINIMAL[templateName], dataModel);
      }
    }
    return true;
  };
  DecoratorGenerator.prototype.renderInheritTemplates = function (filesToAdd: any, config: any) {
    var baseDir = config.decoratorName + 'Decorator/',
      path,
      dataModel = {
        id: config.decoratorName
      },
      templateName;
    for (templateName in TEMPLATES_INHERIT) {
      if (Object.hasOwn(TEMPLATES_INHERIT, templateName)) {
        path = templateName.substring(0, templateName.length - '.ejs'.length);
        path = baseDir + path.replace('__ID__', config.decoratorName);
        filesToAdd[path] = ejs.render(TEMPLATES_INHERIT[templateName], dataModel);
      }
    }
    return true;
  };
  return DecoratorGenerator;
})(PluginBase, pluginMetadata, TEMPLATES_INHERIT, TEMPLATES_MINIMAL, ejs);
