/*globals define, $*/
/*jshint node: true, browser: true, bitwise: false*/
/**
 * @author kecso / https://github.com/kecso
 */
import ProgressNotification from "js/Loader/ProgressNotification";
import Clipboard from "clipboard";
import saveToDisk from "client/SaveToDisk";
import BlobClient from "blob/BlobClient";
export default (function (ProgressNotification: any, Clipboard: any, saveToDisk: any, BlobClient: any) {
  'use strict';

  function exportProject(client: any, logger: any, projectParams: any, withAssets: any, callback: any) {
    var progress = ProgressNotification.start('<strong>Exporting </strong> project ...'),
      bc = new BlobClient({
        logger: logger.fork('BlobClient')
      });
    client.exportProjectToFile(projectParams ? projectParams.projectId : client.getActiveProjectId(), projectParams ? projectParams.branchName : client.getActiveBranchName(), projectParams ? projectParams.commitHash : client.getActiveCommitHash(), withAssets, function (err: any, result: any) {
      clearInterval(progress.intervalId);
      if (err) {
        logger.error('unable to save project', err);
        progress.note.update({
          message: '<strong>Failed to export: </strong>' + err.message,
          type: 'danger',
          progress: 100
        });
      } else {
        saveToDisk.saveUrlToDisk(bc.getDownloadURL(result.hash));
        progress.note.update({
          message: '<strong>Exported </strong> project <a href="' + bc.getDownloadURL(result.hash) + '" target="_blank">' + result.fileName + '</a>',
          progress: 100,
          type: 'success'
        });
      }
      if (typeof callback === 'function') {
        callback(err);
      }
    });
  }
  function exportModels(client: any, logger: any, selectedIds: any, withAssets: any, callback: any) {
    var progress = ProgressNotification.start({
        message: '<strong>Exporting </strong> models ...',
        useClipboard: true
      }),
      bc = new BlobClient({
        logger: logger.fork('BlobClient')
      });
    withAssets = withAssets === false ? false : true;
    client.exportSelectionToFile(client.getActiveProjectId(), client.getActiveCommitHash(), selectedIds, withAssets, function (err: any, result: any) {
      clearInterval(progress.intervalId);
      if (err) {
        logger.error('unable to export models', err);
        progress.note.update({
          message: '<strong>Failed to export: </strong>' + err.message,
          type: 'danger',
          progress: 100
        });
      } else {
        progress.note.update({
          message: '<strong>Exported </strong> models <a href="' + bc.getDownloadURL(result.hash) + '" target="_blank">' + result.fileName + '</a>',
          progress: 100,
          type: 'success',
          clipboardValue: result.hash
        });
        progress.btnEl.show();
      }
      if (typeof callback === 'function') {
        callback(err);
      }
    });
  }
  return {
    exportProject: exportProject,
    exportModels: exportModels
  };
})(ProgressNotification, Clipboard, saveToDisk, BlobClient);
