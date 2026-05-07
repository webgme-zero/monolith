/*globals define*/
/*eslint-env node, browser*/
/**
 * @author kecso / https://github.com/kecso
 */
import ASSERT from "common/core/CoreAssert";
import TASYNC from "common/core/tasync";
export default (function (ASSERT: any, TASYNC: any) {
  'use strict';

  var CoreTreeLoader = function (this: any, innerCore: any, options: any) {
    ASSERT(typeof options === 'object');
    ASSERT(typeof options.globConf === 'object');
    ASSERT(typeof options.logger !== 'undefined');
    var logger = options.logger,
      self = this,
      key;
    for (key in innerCore) {
      this[key] = innerCore[key];
    }
    logger.debug('initialized CoreTreeLoader');

    //<editor-fold=Helper Functions>
    function loadSubTree(root: any, own: any) {
      var loadSubTrees = function (nodes: any) {
          for (var i = 0; i < nodes.length; i++) {
            nodes[i] = self.loadSubTree(nodes[i], own);
          }
          return TASYNC.lift(nodes);
        },
        childLoading = own === true ? self.loadOwnChildren : self.loadChildren;
      return TASYNC.call(function (children: any) {
        if (children.length < 1) {
          return [root];
        } else {
          return TASYNC.call(function (subArrays: any) {
            var nodes: any[] = [],
              i;
            for (i = 0; i < subArrays.length; i++) {
              nodes = nodes.concat(subArrays[i]);
            }
            nodes.unshift(root);
            return nodes;
          }, loadSubTrees(children));
        }
      }, childLoading(root));
    }

    //</editor-fold>

    //<editor-fold=Added Methods>
    this.loadTree = function (rootHash: any) {
      return TASYNC.call(self.loadSubTree, self.loadRoot(rootHash));
    };
    this.loadSubTree = function (root: any) {
      return loadSubTree(root, false);
    };
    this.loadOwnSubTree = function (root: any) {
      return loadSubTree(root, true);
    };
    function traverse(root: any, options: any, visitFn: any, callback: any) {
      ASSERT(self.isValidNode(root) && typeof visitFn === 'function' && typeof callback === 'function');
      var loadQueue: any[] = [],
        ongoingVisits = 0,
        error = null,
        projectRoot = self.getRoot(root),
        timerId,
        addToQueue,
        loadByPath = TASYNC.unwrap(self.loadByPath),
        extendLoadQueue = function (node: any) {
          var keys = self.getChildrenPaths(node),
            i;
          if (self.getPath(node) !== self.getPath(root)) {
            for (i = 0; i < keys.length; i += 1) {
              addToQueue.call(loadQueue, keys[i]);
            }
          }
        },
        visitNext = function (err: any) {
          error = error || err;
          ongoingVisits -= 1;
          if (error && options.stopOnError) {
            loadQueue = [];
          }
        },
        nodeLoaded = function (err: any, node: any) {
          error = error || err;
          if (!err && node) {
            extendLoadQueue(node);
          }
          if (!node) {
            visitNext(err);
          } else {
            visitFn(node, visitNext);
          }
        };
      options = options || {};
      options.maxParallelLoad = options.maxParallelLoad || 100; //the amount of nodes we preload
      options.excludeRoot = options.excludeRoot === true || false;
      options.stopOnError = options.stopOnError === false ? false : true;
      if (options.order === 'DFS') {
        addToQueue = loadQueue.unshift;
      } else {
        addToQueue = loadQueue.push;
      }
      if (options.maxParallelLoad < 1 || options.order === 'DFS') {
        options.maxParallelLoad = 1;
      }
      loadQueue = self.getChildrenPaths(root);
      if (options.excludeRoot === false) {
        loadQueue.unshift(self.getPath(root));
      }
      timerId = setInterval(function () {
        if (loadQueue.length === 0 && ongoingVisits === 0) {
          clearInterval(timerId);
          callback(error);
        } else if (loadQueue.length > 0 && ongoingVisits < options.maxParallelLoad && (!error || options.stopOnError === false)) {
          ongoingVisits += 1;
          loadByPath(projectRoot, loadQueue.shift(), nodeLoaded);
        }
      }, 0);
    }
    this.traverse = TASYNC.wrap(traverse);
    //</editor-fold>
  };
  return CoreTreeLoader;
})(ASSERT, TASYNC);
