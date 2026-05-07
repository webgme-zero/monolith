/*globals define*/
/*eslint-env browser*/
/**
 * @author kecso / https://github.com/kecso
 * @author pmeijer / https://github.com/pmeijer
 */
import CONSTANTS from "common/storage/constants";
import Q from "q";
export default (function (CONSTANTS: any, Q: any) {
  'use strict';

  class WebsocketRouterAccessClient {
    _id!: any;
    _logger!: any;
    _send!: any;
    _isConnected!: boolean;
    _onMessageHandle!: unknown;
    _onDisconnectHandle!: unknown;

    constructor(routerId: any, logger: any, send: any, connectReceiveFunctions: any) {
      this._id = routerId;
      this._logger = logger;
      this._send = send;
      this._isConnected = false;
      const handleObject: Record<string, any> = {};
      handleObject[CONSTANTS.WEBSOCKET_ROUTER_MESSAGE_TYPES.MESSAGE] = (payload: any) => {
        if (typeof this._onMessageHandle === 'function') {
          this._onMessageHandle(payload);
        } else {
          logger.warn('Receiving message without handle [' + routerId + ']');
        }
      };
      handleObject[CONSTANTS.WEBSOCKET_ROUTER_MESSAGE_TYPES.DISCONNECT] = (payload: any) => {
        if (typeof this._onDisconnectHandle === 'function') {
          this._onDisconnectHandle(payload);
        } else {
          logger.warn('Receiving disconnect without handle [' + routerId + ']');
        }
      };
      connectReceiveFunctions(this._id, handleObject);
    }
    connect(callback: any) {
      const deferred = Q.defer();
      this._send(this._id, CONSTANTS.WEBSOCKET_ROUTER_MESSAGE_TYPES.CONNECT, null, (err: any, data: any) => {
        if (!err) {
          this._isConnected = true;
          deferred.resolve(data);
        } else {
          deferred.reject(err);
        }
      });
      return deferred.promise.nodeify(callback);
    }
    send(payload: any, callback: any) {
      return this._send(this._id, CONSTANTS.WEBSOCKET_ROUTER_MESSAGE_TYPES.MESSAGE, payload).nodeify(callback);
    }
    disconnect(reason: any, callback: any) {
      this._isConnected = false;
      return this._send(this._id, CONSTANTS.WEBSOCKET_ROUTER_MESSAGE_TYPES.DISCONNECT, reason).nodeify(callback);
    }
    onMessage(handleFn: any) {
      this._onMessageHandle = handleFn;
    }
    onDisconnect(handleFn: any) {
      this._onDisconnectHandle = handleFn;
    }
    isConnected() {
      return this._isConnected;
    }
  }

  /**
   * @param {string} _id - Path of node.
   * @param {GmeLogger} logger - logger.
   * @param {object} state - state of the client.
   * @param {function} storeNode - invoked when storing new nodes.
   * @constructor
   */
  function WebsocketRouterAccess(logger: any, client: any, storage: any) {
    const routers: Record<string, any> = {};
    const handles: Record<string, any> = {};
    function send(routerId: any, messageType: any, payload: any, callback: any) {
      const deferred = Q.defer();
      logger.debug('outgoing message to websocket router', {
        metadata: {
          routerId: routerId,
          messageType: messageType,
          payload: payload
        }
      });
      storage.sendWsRouterMessage(routerId, messageType, payload, (err: any, result: any) => {
        if (err) {
          deferred.reject(err);
        } else {
          deferred.resolve(result);
        }
      });
      return deferred.promise.nodeify(callback);
    }
    function connectHandles(routerId: any, clientHandles: any) {
      logger.debug('access binding [' + routerId + ']');
      handles[routerId] = clientHandles;
    }
    function processMessage(routerId: any, messageType: any, payload: any) {
      if (handles[routerId] && routers[routerId]) {
        switch (messageType) {
          case CONSTANTS.WEBSOCKET_ROUTER_MESSAGE_TYPES.MESSAGE:
          case CONSTANTS.WEBSOCKET_ROUTER_MESSAGE_TYPES.DISCONNECT:
            logger.debug('incoming message from websocket router', {
              metadata: {
                routerId: routerId,
                messageType: messageType,
                payload: payload
              }
            });
            handles[routerId][messageType](payload);
            return;
        }
      }
      logger.debug('bad incoming message from websocket router', {
        metadata: {
          routerId: routerId,
          messageType: messageType,
          payload: payload
        }
      });
    }
    function getWebsocketRouterAccess(routerId: any) {
      logger.debug('getting websocket router access [' + routerId + ']');
      if (routers[routerId]) {
        return routers[routerId];
      }
      routers[routerId] = new WebsocketRouterAccessClient(routerId, logger.fork(routerId), send, connectHandles);
      return routers[routerId];
    }
    storage.onWebsocketRouterMessage(processMessage);
    return {
      getWebsocketRouterAccess: getWebsocketRouterAccess
    };
  }
  return WebsocketRouterAccess;
})(CONSTANTS, Q);
