/*globals define, WebGMEGlobal*/
/*jshint browser: true*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import REGISTRY_KEYS from "js/RegistryKeys";
import CONSTANTS from "js/Constants";
export default (function (REGISTRY_KEYS: any, CONSTANTS: any) {
  'use strict';

  function ObjectBrowserControlBase(this: any, client: any, treeBrowser: any, logger: any) {
    var self = this;
    this._client = client;
    this._treeBrowser = treeBrowser;
    this._treeBrowser.onMakeNodeSelected = this._makeNodeSelected;
    this._treeBrowser.getDragEffects = function /*el*/
    () {
      var nodeIds = self._treeBrowser.getSelectedIDs(),
        node,
        hasLibraryRoot = false,
        hasLibraryElement = false,
        i;
      for (i = 0; i < nodeIds.length; i += 1) {
        node = self._client.getNode(nodeIds[i]);
        if (node) {
          if (node.isLibraryRoot()) {
            hasLibraryRoot = true;
          }
          if (node.isLibraryElement()) {
            hasLibraryElement = true;
          }
        }
      }
      if (hasLibraryRoot) {
        return [];
      } else if (hasLibraryElement) {
        return [self._treeBrowser.DRAG_EFFECTS.DRAG_COPY, self._treeBrowser.DRAG_EFFECTS.DRAG_CREATE_POINTER, self._treeBrowser.DRAG_EFFECTS.DRAG_CREATE_INSTANCE, self._treeBrowser.DRAG_EFFECTS.DRAG_SET_REPLACEABLE, self._treeBrowser.DRAG_EFFECTS.DRAG_ADD_MEMBER];
      }
      return [self._treeBrowser.DRAG_EFFECTS.DRAG_COPY, self._treeBrowser.DRAG_EFFECTS.DRAG_MOVE, self._treeBrowser.DRAG_EFFECTS.DRAG_CREATE_POINTER, self._treeBrowser.DRAG_EFFECTS.DRAG_CREATE_INSTANCE, self._treeBrowser.DRAG_EFFECTS.DRAG_SET_REPLACEABLE, self._treeBrowser.DRAG_EFFECTS.DRAG_ADD_MEMBER];
    };
    this._treeBrowser.getDragItems = function /*el*/
    () {
      return self._treeBrowser.getSelectedIDs();
    };
    this._treeBrowser.onExtendMenuItems = function (nodeId: any, menuItems: any) {
      var nodeObj = self._client.getNode(nodeId);
      if (!nodeObj || nodeObj.isReadOnly() || nodeId === CONSTANTS.PROJECT_ROOT_ID) {
        delete menuItems.delete;
        delete menuItems.rename;
        delete menuItems.separatorOperationsStart;
      }
    };

    //called from the TreeBrowserWidget when a node has been renamed
    this._treeBrowser.onNodeTitleChanged = function (nodeId: any, oldText: any, newText: any) {
      //send name update to the server
      client.setAttribute(nodeId, 'name', newText);

      //reject name change on client side - need server roundtrip to notify about the name change
      return false;
    };

    //called from the TreeBrowserWidget when a node has been marked to "delete this"
    this._treeBrowser.onNodeDelete = function (selectedIds: any) {
      var i = selectedIds.length,
        node;
      //temporary fix to not allow deleting ROOT AND FCO
      while (i--) {
        node = client.getNode(selectedIds[i]);
        if (node && node.getBaseId() === null) {
          logger.warn('Can not delete item with ID: ' + selectedIds[i] + '. Possibly it is the ROOT or FCO');
          selectedIds.splice(i, 1);
        }
      }
      client.deleteNodes(selectedIds);
    };
  }
  ObjectBrowserControlBase.prototype.getIcon = function (this: any, nodeOrId: any, expanded: any) {
    var node, iconName;
    if (typeof nodeOrId === 'string') {
      node = this._client.getNode(nodeOrId);
    } else {
      node = nodeOrId;
    }
    if (node) {
      if (expanded) {
        iconName = WebGMEGlobal.SvgManager.getSvgUri(node, REGISTRY_KEYS.TREE_ITEM_EXPANDED_ICON) || WebGMEGlobal.SvgManager.getSvgUri(node, REGISTRY_KEYS.TREE_ITEM_COLLAPSED_ICON);
      } else {
        iconName = WebGMEGlobal.SvgManager.getSvgUri(node, REGISTRY_KEYS.TREE_ITEM_COLLAPSED_ICON) || WebGMEGlobal.SvgManager.getSvgUri(node, REGISTRY_KEYS.TREE_ITEM_EXPANDED_ICON);
      }
    }
    return iconName;
  };
  ObjectBrowserControlBase.prototype.getMetaInfo = function (this: any, nodeObj: any) {
    var metaId = nodeObj.getMetaTypeId(),
      result = {
        name: '',
        isMetaNode: nodeObj.isMetaNode()
      };
    if (metaId && this._client.getNode(metaId)) {
      result.name = this._client.getNode(metaId).getFullyQualifiedName();
    }
    return result;
  };
  ObjectBrowserControlBase.prototype._makeNodeSelected = function (nodeId: any) {
    WebGMEGlobal.State.registerActiveSelection([nodeId]);
  };
  return ObjectBrowserControlBase;
})(REGISTRY_KEYS, CONSTANTS);
