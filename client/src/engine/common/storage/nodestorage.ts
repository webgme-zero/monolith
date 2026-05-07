/*globals define*/
/*eslint-env node*/
/**
 *
 * @author pmeijer / https://github.com/pmeijer
 */
import EditorStorage from "common/storage/storageclasses/editorstorage";
import NodeIoClient from "common/storage/socketio/nodeclient";
import WebSocket from "common/storage/socketio/websocket";
export default (function (EditorStorage: any, NodeIoClient: any, WebSocket: any) {
  'use strict';

  function createStorage(hostUrl: any, token: any, logger: any, gmeConfig: any) {
    var ioClient, webSocket;
    hostUrl = hostUrl || 'http://127.0.0.1:' + gmeConfig.server.port;
    ioClient = new NodeIoClient(hostUrl, token, logger, gmeConfig);
    webSocket = new WebSocket(ioClient, logger, gmeConfig);
    return new EditorStorage(webSocket, logger, gmeConfig);
  }
  return {
    createStorage: createStorage
  };
})(EditorStorage, NodeIoClient, WebSocket);
