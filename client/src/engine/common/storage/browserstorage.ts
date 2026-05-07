/*globals define*/
/*eslint-env browser*/
/**
 *
 * @author pmeijer / https://github.com/pmeijer
 */
import EditorStorage from "common/storage/storageclasses/editorstorage";
import BrowserIoClient from "common/storage/socketio/browserclient";
import WebSocket from "common/storage/socketio/websocket";
export default (function (EditorStorage: any, BrowserIoClient: any, WebSocket: any) {
  'use strict';

  var _storage;
  function _createStorage(logger: any, gmeConfig: any) {
    var ioClient = new BrowserIoClient(logger, gmeConfig),
      webSocket = new WebSocket(ioClient, logger, gmeConfig),
      storage = new EditorStorage(webSocket, logger, gmeConfig);
    return storage;
  }
  function getStorage(logger: any, gmeConfig: any, forceNew: any) {
    logger.debug('getStorage');
    if (!_storage) {
      logger.debug('No storage existed, will create new one..');
      _storage = _createStorage(logger, gmeConfig);
    } else {
      logger.debug('Storage existed...');
      if (forceNew === true) {
        logger.debug('Force new set to true, will create new one.');
        _storage = _createStorage(logger, gmeConfig);
      }
    }
    return _storage;
  }
  return {
    getStorage: getStorage
  };
})(EditorStorage, BrowserIoClient, WebSocket);
