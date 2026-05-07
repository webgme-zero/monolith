/*globals define*/
/*eslint-env node*/
/**
 * //TODO: Consider moving this to src/server/..
 * Socket io client used on the server. Typical use-case is from the users.
 * @author pmeijer / https://github.com/pmeijer
 */
import io from "socket.io-client";
export default (function (io: any) {
  'use strict';

  function IoClient(this: any, hostUrl: any, webgmeToken: any, mainLogger: any, gmeConfig: any) {
    var logger = mainLogger.fork('socketio-nodeclient');
    this.connect = function (callback: any) {
      var socketIoOptions = JSON.parse(JSON.stringify(gmeConfig.socketIO.clientOptions));
      logger.debug('Connecting to "' + hostUrl + '" with options', {
        metadata: socketIoOptions
      });
      if (webgmeToken) {
        socketIoOptions.extraHeaders = {
          Cookie: gmeConfig.authentication.jwt.cookieId + '=' + webgmeToken
        };
        logger.debug('webgmeToken was defined adding it as an extra header in the cookie..');
      }
      callback(null, io(hostUrl, socketIoOptions));
    };
    this.getToken = function () {
      return webgmeToken;
    };
    this.setToken = function (newToken: any) {
      webgmeToken = newToken;
    };
  }
  return IoClient;
})(io);
