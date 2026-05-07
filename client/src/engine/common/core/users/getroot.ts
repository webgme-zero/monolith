/*globals define*/
/*eslint-env node, browser*/
/**
 * @author kecso / https://github.com/kecso
 */
import REGEXP from "common/regexp";
import Q from "q";
export default (function (REGEXP: any, Q: any) {
  'use strict';

  function getRoot(parameters: any, callback?: any) {
    var deferred = Q.defer(),
      result: Record<string, any> = {},
      loadRoot = function (hash: any) {
        parameters.core.loadRoot(hash, function (err: any, root: any) {
          if (err) {
            deferred.reject(err);
            return;
          }
          result.root = root;
          deferred.resolve(result);
        });
      },
      loadCommit = function (hash: any) {
        result.commitHash = hash;
        parameters.project.loadObject(hash, function (err: any, commitObj: any) {
          if (err) {
            deferred.reject(err);
            return;
          }
          result.rootHash = commitObj.root;
          loadRoot(commitObj.root);
        });
      };
    if (REGEXP.HASH.test(parameters.id)) {
      loadCommit(parameters.id);
    } else {
      parameters.project.getBranches(function (err: any, branches: any) {
        if (err) {
          deferred.reject(err);
          return;
        }
        if (branches[parameters.id]) {
          result.branchName = parameters.id;
          loadCommit(branches[parameters.id]);
        } else {
          deferred.reject(new Error('there is no branch [' + parameters.id + '] in the project'));
          return;
        }
      });
    }
    return deferred.promise.nodeify(callback);
  }
  return getRoot;
})(REGEXP, Q);
