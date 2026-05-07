/*globals define*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import META_EDITOR_CONSTANTS from "./MetaEditorConstants";
import RANDOM from "common/util/random";
export default (function (META_EDITOR_CONSTANTS: any, RANDOM: any) {
  'use strict';

  var DEFAULT_NAME = 'Documentation',
    DEFAULT_COLOR = '#ececec',
    // Gray like any decorator.
    DEFAULT_DOCUMENTATION = 'Edit documentation ...';
  function MetaDocItem(this: any, client: any, nodeId: any, setName: any, id: any) {
    this._id = id;
    this._setName = setName;
    this._nodeId = nodeId;
    this._client = client;
    this.update();
  }
  MetaDocItem.addNew = function (client: any, nodeId: any, setName: any, position: any) {
    var nodeObj = client.getNode(nodeId),
      currentIds = nodeObj.getSetRegistryNames(setName),
      excludeList: Record<string, any> = {},
      newId;
    currentIds.forEach(function (id: any) {
      if (id.indexOf(META_EDITOR_CONSTANTS.META_DOC_REGISTRY_PREFIX) === 0) {
        excludeList[id.replace(META_EDITOR_CONSTANTS.META_DOC_REGISTRY_PREFIX, '')] = true;
      }
    });
    newId = META_EDITOR_CONSTANTS.META_DOC_REGISTRY_PREFIX + RANDOM.generateRelid(excludeList);
    position = position || {};
    position.x = typeof position.x === 'number' ? position.x : 100;
    position.y = typeof position.y === 'number' ? position.y : 100;
    client.setSetRegistry(nodeId, setName, newId, {
      name: DEFAULT_NAME,
      position: position,
      color: DEFAULT_COLOR,
      documentation: DEFAULT_DOCUMENTATION
    });
  };
  MetaDocItem.delete = function (client: any, nodeId: any, setName: any, id: any) {
    client.delSetRegistry(nodeId, setName, id);
  };
  MetaDocItem.prototype.update = function (this: any) {
    var nodeObj = this._client.getNode(this._nodeId),
      data = nodeObj.getSetRegistry(this._setName, this._id);
    this.name = data.name;
    this.documentation = data.documentation;
    this.position = {};
    this.position.x = data.position && typeof data.position.x === 'number' ? data.position.x : 100;
    this.position.y = data.position && typeof data.position.y === 'number' ? data.position.y : 100;
    this.color = data.color;
    this.borderColor = data.borderColor;
    this.textColor = data.textColor;
  };
  MetaDocItem.prototype.getObjectDescriptor = function (this: any, decoratorClass: any) {
    var self = this,
      result = {
        position: this.position,
        decoratorClass: decoratorClass,
        metaInfo: {},
        control: {
          _client: {
            getNode: function () {
              return {
                getAttribute: function (name: any) {
                  return self[name];
                },
                getRegistry: function (name: any) {
                  return self[name];
                }
              };
            },
            setAttribute: function (_id: any, name: any, value: any) {
              if (name === 'documentation' || name === 'name') {
                self.setProperty(name, value);
              }
            }
          }
        },
        preferencesHelper: {
          getRegistry: function (_: any, name: any) {
            return self[name];
          },
          setRegistry: function () {},
          delRegistry: function () {}
        }
      };
    return result;
  };
  MetaDocItem.prototype.getPersistEntry = function (this: any) {
    var result: Record<string, any> = {},
      key;
    for (key in this) {
      if (this.hasOwnProperty(key) && key.indexOf('_') !== 0 && typeof this[key] !== 'undefined') {
        result[key] = this[key];
      }
    }
    return result;
  };
  MetaDocItem.prototype.setProperty = function (this: any, name: any, value: any) {
    this[name] = value;
    var regValue = this.getPersistEntry();
    this._client.setSetRegistry(this._nodeId, this._setName, this._id, regValue);
  };
  MetaDocItem.prototype.deleteProperty = function (this: any, name: any) {
    delete this[name];
    var regValue = this.getPersistEntry();
    this._client.setSetRegistry(this._nodeId, this._setName, this._id, regValue);
  };
  MetaDocItem.prototype.deleteItem = function (this: any) {
    this._client.delSetRegistry(this._nodeId, this._setName, this._id);
  };
  return MetaDocItem;
})(META_EDITOR_CONSTANTS, RANDOM);
