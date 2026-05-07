/*globals define, require*/
/*eslint-env browser*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import URL from "common/util/url";
import { io as socketIoClient } from "socket.io-client";
export default (function (URL: any) {
  'use strict';

  function IoClient(this: any, mainLogger: any, gmeConfig: any) {
    var logger = mainLogger.fork('socketio-browserclient');
    this.connect = function (callback: any) {
      var hostAddress = window.location.protocol + '//' + window.location.host,
        socketOptions: Record<string, unknown> = Object.assign({}, gmeConfig.socketIO.clientOptions),
        socket;
      if (window.__karma__) {
        // Karma runs its own server; connect to the WebGME engine port from config.
        hostAddress = window.location.protocol + '//localhost:' + gmeConfig.server.port;
      }
      if (gmeConfig.client.mountedPath && socketOptions.path === undefined) {
        socketOptions.path = gmeConfig.client.mountedPath + '/socket.io';
      }
      logger.debug('Connecting to "' + hostAddress + '" with options', socketOptions);
      try {
        socket = socketIoClient(hostAddress, socketOptions);
        callback(null, socket);
      } catch (err) {
        callback(err);
      }
    };
    this.getToken = function () {
      var cookies = URL.parseCookie(document.cookie);
      if (cookies[gmeConfig.authentication.jwt.cookieId]) {
        return cookies[gmeConfig.authentication.jwt.cookieId];
      }
    };
    this.setToken = function (newToken: any) {
      document.cookie = gmeConfig.authentication.jwt.cookieId + '=' + newToken;
    };
  }
  return IoClient;
})(URL);
