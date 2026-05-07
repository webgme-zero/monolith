/*globals define*/
/*eslint-env node, browser*/
/**
 * Plugin illustrating how to merge branches/commits.
 *
 * @author lattmann / https://github.com/lattmann
 * @module CorePlugins:MergeExample
 */
import PluginConfig from "plugin/PluginConfig";
import PluginBase from "plugin/PluginBase";
import pluginMetadata from "./metadata.json";
import merge from "common/core/users/merge";
import Q from "q";
import REGEXP from "common/regexp";
export default (function (PluginConfig: any, PluginBase: any, pluginMetadata: any, merge: any, Q: any, REGEXP: any) {
  'use strict';

  /**
   * Initializes a new instance of MergeExample.
   * @class
   * @augments {PluginBase}
   * @classdesc This class represents the plugin MergeExample.
   * @constructor
   */
  function MergeExample(this: any) {
    // Call base class' constructor.
    PluginBase.call(this);
    this.pluginMetadata = pluginMetadata;
  }
  MergeExample.metadata = pluginMetadata;

  // Prototypal inheritance from PluginBase.
  MergeExample.prototype = Object.create(PluginBase.prototype);
  MergeExample.prototype.constructor = MergeExample;

  /**
   * Main function for the plugin to execute. This will perform the execution.
   * Notes:
   * - Always log with the provided logger.[error,warning,info,debug].
   * - Do NOT put any user interaction logic UI, etc. inside this method.
   * - callback always has to be called even if error happened.
   *
   * @param {function(string, plugin.PluginResult)} callback - the result callback
   */
  MergeExample.prototype.main = function (this: any, callback: any) {
    // Use self to access core, project, result, logger etc from PluginBase.
    // These are all instantiated at this point.
    var self = this,
      newBranchName;
    // Obtain the current user configuration.
    var currentConfig = self.getCurrentConfig();
    self.logger.info('Current configuration ' + JSON.stringify(currentConfig, null, 4));
    newBranchName = currentConfig.createNewBranch ? currentConfig.newBranchName : null;
    function resolutionStrategy(result: any) {
      // set the resolution as needed, then return with the object.
      return result;
    }
    self.merge(currentConfig.mergeFrom, currentConfig.mergeTo, newBranchName, resolutionStrategy).then(function (result: any) {
      // if merged without any conflicts the result structure is
      // result.baseCommitHash
      // result.conflict
      // result.diff
      // result.myCommitHash
      // result.projectId
      // result.targetBranchName
      // result.theirCommitHash
      // result.finalCommitHash

      // if resolved and a branch got updatedthe result structure as follows
      // result.updatedBranch
      // result.hash

      // if resolved and only commit is created the result structure as follows
      // result is a commit hash itself

      var resultHash = result.finalCommitHash || result.hash || result,
        resultBranch = result.targetBranchName || result.updatedBranch;
      if (resultBranch) {
        self.createMessage(null, 'Successfully updated branch.', 'info');
      } else {
        self.createMessage(null, 'Failed to update branch, but merge commit got created ' + resultHash, 'warn');
      }
      self.logger.info(result);
      self.result.setSuccess(true);
      callback(null, self.result);
    }).catch(function (err: any) {
      self.result.setSuccess(false);
      self.result.setError(err.message);
      callback(err, self.result);
    });
  };

  /**
   * Creates a new branch from an existing branch or commit hash if new branch name is given and it is not the same
   * as the branchNameOrCommitHash.
   *
   * @param branchNameOrCommitHash
   * @param newBranchName
   * @returns {*}
   */
  MergeExample.prototype.ensureBranch = function (this: any, branchNameOrCommitHash: any, newBranchName: any) {
    var self = this,
      deferred = Q.defer(),
      getCommitHash = function (commitOrBranch: any) {
        var commitDeferred = Q.defer();
        if (REGEXP.HASH.test(commitOrBranch)) {
          commitDeferred.resolve(commitOrBranch);
        } else {
          self.project.getBranches().then(function (branches: any) {
            commitDeferred.resolve(branches[commitOrBranch]);
          }).catch(commitDeferred.reject);
        }
        return commitDeferred.promise;
      };
    if (newBranchName && branchNameOrCommitHash !== newBranchName) {
      getCommitHash(branchNameOrCommitHash).then(function (commitHash: any) {
        return self.project.createBranch(newBranchName, commitHash);
      }).then(function () {
        deferred.resolve(newBranchName);
      }).catch(deferred.reject);
    } else {
      deferred.resolve(branchNameOrCommitHash);
    }
    return deferred.promise;
  };

  /**
   * Merges two branches or commits. If the newBranchName is given it creates a new branch for the result.
   *
   * @param mergeFrom {string}
   * @param mergeTo {string}
   * @param newBranchName [string|null]
   * @param resolutionStrategy [Function|null] - defines how the conflicts should be resolved, by default 'mine'
   *                                             is chosen for all conflicts.
   * @returns {*}
   */
  MergeExample.prototype.merge = function (this: any, mergeFrom: any, mergeTo: any, newBranchName: any, resolutionStrategy: any) {
    var self = this;

    // default values
    mergeTo = mergeTo || 'master';
    newBranchName = newBranchName || null;
    if (typeof resolutionStrategy !== 'function') {
      resolutionStrategy = function (result: any) {
        return result;
      };
    }
    return self.ensureBranch(mergeTo, newBranchName).then(function (mergeTo__: any) {
      mergeTo = mergeTo__;
      return merge.merge({
        project: self.project,
        logger: self.logger,
        gmeConfig: self.gmeConfig,
        myBranchOrCommit: mergeFrom,
        theirBranchOrCommit: mergeTo,
        auto: true
      });
    }).then(function (result: any) {
      // result.baseCommitHash
      // [result.conflict] - not there if fast-forward
      // [result.diff]- not there if fast-forward
      // result.myCommitHash
      // result.projectId
      // result.targetBranchName
      // result.theirCommitHash

      self.logger.info(result);
      if (!result.conflict || result.conflict.items.length === 0) {
        // FIXME: what if it could not update the branch or got a commit hash
        return result;
      } else {
        // there was a conflict

        // resolve
        return merge.resolve({
          partial: resolutionStrategy(result),
          project: self.project,
          logger: self.logger,
          gmeConfig: self.gmeConfig,
          myBranchOrCommit: mergeFrom,
          theirBranchOrCommit: mergeTo,
          auto: true
        });
      }
    });
  };
  return MergeExample;
})(PluginConfig, PluginBase, pluginMetadata, merge, Q, REGEXP);
