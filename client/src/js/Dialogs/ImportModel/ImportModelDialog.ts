/*globals define*/
/*jshint browser: true*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import AssetWidget from "js/Controls/PropertyGrid/Widgets/AssetWidget";
import BlobHashWidget from "js/Controls/PropertyGrid/Widgets/BlobHashWidget";
import MultiTabDialog from "js/Dialogs/MultiTab/MultiTabDialog";
export default (function (AssetWidget: any, BlobHashWidget: any, MultiTabDialog: any) {
  'use strict';

  /**
   *
   * @param client
   * @param logger
   * @constructor
   */
  function ImportModelDialog(this: any, client: any, logger: any) {
    this._client = client;
    this._logger = logger;
  }
  ImportModelDialog.prototype.show = function (this: any, parentId: any) {
    var self = this,
      dialog = new MultiTabDialog(),
      parameters = {
        title: 'Import Models',
        extraClasses: 'import-model-dialog',
        iconClass: 'glyphicon glyphicon-import',
        activeTabIndex: 0,
        tabs: [self._getFileTab(), self._getBlobHashTab()]
      };
    this._parentId = parentId;
    dialog.show(parameters, function () {
      self._assetWidget.destroy();
      self._blobHashWidget.destroy();
    });
  };
  ImportModelDialog.prototype._getFileTab = function (this: any) {
    var self = this;
    this._assetWidget = new AssetWidget({
      propertyName: 'ImportModelDialog',
      propertyValue: ''
    });
    function onOK(callback: any) {
      if (!self._assetWidget.propertyValue) {
        callback('No file uploaded.');
        return;
      }
      self._client.importSelectionFromFile(self._client.getActiveProjectId(), self._client.getActiveBranchName(), self._parentId, self._assetWidget.propertyValue, function (err: any, result: any) {
        if (err) {
          callback('Failed to import model' + err);
        } else if (!self._checkCommitStatus(result.status)) {
          callback('Project updated model at commit ' + result.hash.substring(0, 7) + ' but could not update branch.');
        } else {
          callback();
        }
      });
    }
    return {
      title: 'File',
      infoTitle: 'From webgmexm file',
      infoDetails: 'The exported model(s) must come from a project that shares the same meta as the current' + ' project. Specifically all the meta-types used in exported model(s) must have matching meta-nodes ' + '(w.r.t GUIDs) in this project. If you are uncertain, there is no harm in trying to ' + 'import the model(s) - an error will just be returned.',
      formControl: self._assetWidget.el,
      onOK: onOK
    };
  };
  ImportModelDialog.prototype._getBlobHashTab = function (this: any) {
    var self = this;
    this._blobHashWidget = new BlobHashWidget({
      propertyName: 'ImportModelDialog',
      propertyValue: ''
    });
    function onOK(callback: any) {
      if (!self._blobHashWidget.propertyValue) {
        callback('No file hash was given.');
        return;
      }
      self._client.importSelectionFromFile(self._client.getActiveProjectId(), self._client.getActiveBranchName(), self._parentId, self._blobHashWidget.propertyValue, function (err: any, result: any) {
        if (err) {
          callback('Failed to import model' + err);
        } else if (!self._checkCommitStatus(result.status)) {
          callback('Project updated model at commit ' + result.hash.substring(0, 7) + ' but could not update branch.');
        } else {
          callback();
        }
      });
    }
    return {
      title: 'Hash',
      infoTitle: 'From BlobHash that represents an export',
      infoDetails: 'The exported model(s) represented by the hash must come from a project that shares ' + 'the same meta as the current project. Specifically all the meta-types used in exported model(s) must ' + 'have matching meta-nodes (w.r.t GUIDs) in this project. If you are uncertain, there is no harm in ' + 'trying to import the model(s) - an error will just be returned.',
      formControl: self._blobHashWidget.el,
      onOK: onOK
    };
  };
  ImportModelDialog.prototype._checkCommitStatus = function (this: any, commitStatus: any) {
    return commitStatus === this._client.CONSTANTS.STORAGE.SYNCED || commitStatus === this._client.CONSTANTS.STORAGE.MERGED;
  };
  return ImportModelDialog;
})(AssetWidget, BlobHashWidget, MultiTabDialog);
