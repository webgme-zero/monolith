/*globals define*/
/*eslint-env node, browser*/
/**
 * @author pmeijer / https://github.com/pmeijer
 */
import Core from "common/core/core";
import Q from "q";
export default (function (Core: any, Q: any) {
  'use strict';

  /**
   * @param {object} storage
   * @param {object} options - contains logging information
   * @extends Core
   * @constructor
   */
  function CoreQ(this: any, storage: any, options: any) {
    var self = this;
    Core.call(self, storage, options);
    var loadChildOrg = this.loadChild;
    this.loadChild = function (parent: any, relativeId: any, callback: any) {
      var deferred = Q.defer();
      loadChildOrg(parent, relativeId, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadRootOrg = this.loadRoot;
    this.loadRoot = function (hash: any, callback: any) {
      var deferred = Q.defer();
      loadRootOrg(hash, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadByPathOrg = this.loadByPath;
    this.loadByPath = function (startNode: any, relativeId: any, callback: any) {
      var deferred = Q.defer();
      loadByPathOrg(startNode, relativeId, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadChildrenOrg = this.loadChildren;
    this.loadChildren = function (parent: any, callback: any) {
      var deferred = Q.defer();
      loadChildrenOrg(parent, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadOwnChildrenOrg = this.loadOwnChildren;
    this.loadOwnChildren = function (parent: any, callback: any) {
      var deferred = Q.defer();
      loadOwnChildrenOrg(parent, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadPointerOrg = this.loadPointer;
    this.loadPointer = function (source: any, pointerName: any, callback: any) {
      var deferred = Q.defer();
      loadPointerOrg(source, pointerName, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadCollectionOrg = this.loadCollection;
    this.loadCollection = function (target: any, pointerName: any, callback: any) {
      var deferred = Q.defer();
      loadCollectionOrg(target, pointerName, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadSubTreeOrg = this.loadSubTree;
    this.loadSubTree = function (node: any, callback: any) {
      var deferred = Q.defer();
      loadSubTreeOrg(node, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadOwnSubTreeOrg = this.loadOwnSubTree;
    this.loadOwnSubTree = function (node: any, callback: any) {
      var deferred = Q.defer();
      loadOwnSubTreeOrg(node, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadTreeOrg = this.loadTree;
    this.loadTree = function (rootHash: any, callback: any) {
      var deferred = Q.defer();
      loadTreeOrg(rootHash, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var applyTreeDiffOrg = this.applyTreeDiff;
    this.applyTreeDiff = function (root: any, patch: any, callback: any) {
      var deferred = Q.defer();
      applyTreeDiffOrg(root, patch, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var generateTreeDiffOrg = this.generateTreeDiff;
    this.generateTreeDiff = function (sourceRoot: any, targetRoot: any, callback: any) {
      var deferred = Q.defer();
      generateTreeDiffOrg(sourceRoot, targetRoot, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var setGuidOrg = this.setGuid;
    this.setGuid = function (node: any, guid: any, callback: any) {
      var deferred = Q.defer();
      setGuidOrg(node, guid, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var addLibraryOrg = this.addLibrary;
    this.addLibrary = function (node: any, name: any, libraryRootHash: any, libraryInfo: any, callback: any) {
      var deferred = Q.defer();
      addLibraryOrg(node, name, libraryRootHash, libraryInfo, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var updateLibraryOrg = this.updateLibrary;
    this.updateLibrary = function (node: any, name: any, updatedLibraryRootHash: any, libraryInfo: any, updateInstructions: any, callback: any) {
      var deferred = Q.defer();
      updateLibraryOrg(node, name, updatedLibraryRootHash, libraryInfo, updateInstructions, function (err: any, result: any) {
        if (err) {
          deferred.reject(err);
        } else {
          deferred.resolve(result);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var traverseOrg = this.traverse;
    this.traverse = function (node: any, options: any, visitFn: any, callback: any) {
      var deferred = Q.defer();
      traverseOrg(node, options, visitFn, function (err: any, result: any) {
        if (err) {
          deferred.reject(err);
        } else {
          deferred.resolve(result);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadInstancesOrg = this.loadInstances;
    this.loadInstances = function (node: any, callback: any) {
      var deferred = Q.defer();
      loadInstancesOrg(node, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadMembersOrg = this.loadMembers;
    this.loadMembers = function (target: any, setName: any, callback: any) {
      var deferred = Q.defer();
      loadMembersOrg(target, setName, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
    var loadOwnMembersOrg = this.loadOwnMembers;
    this.loadOwnMembers = function (target: any, setName: any, callback: any) {
      var deferred = Q.defer();
      loadOwnMembersOrg(target, setName, function (err: any, res: any) {
        if (err) {
          deferred.reject(err instanceof Error ? err : new Error(err));
        } else {
          deferred.resolve(res);
        }
      });
      return deferred.promise.nodeify(callback);
    };
  }
  CoreQ.prototype = Object.create(Core.prototype);
  CoreQ.prototype.constructor = CoreQ;
  return CoreQ;
})(Core, Q);
