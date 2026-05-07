/*global define*/
/*eslint-env browser*/
/**
 * @author kecso / https://github.com/kecso
 * @author pmeijer / https://github.com/pmeijer
 */
import CONSTANTS from "common/Constants";
import REGEXP from "common/regexp";
export default (function (CONSTANTS: any, REGEXP: any) {
  'use strict';

  function gmeServerRequest(client: any, logger: any, state: any, storage: any) {
    function importProjectFromFile(projectName: any, branchName: any, blobHash: any, ownerId: any, url: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.IMPORT_PROJECT_FROM_FILE,
        projectName: projectName,
        blobHash: blobHash,
        branchName: branchName,
        ownerId: ownerId,
        url: url
      };
      logger.debug('creating project from package', parameters);
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }
    function updateProjectFromFile(projectId: any, branchName: any, blobHashOrSeedName: any, callback: any) {
      var parameters: Record<string, any> = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.UPDATE_PROJECT_FROM_FILE,
        projectId: projectId,
        branchName: branchName
      };
      logger.debug('updating project from package', parameters);
      if (REGEXP.BLOB_HASH.test(blobHashOrSeedName)) {
        parameters.blobHash = blobHashOrSeedName;
      } else {
        parameters.seedName = blobHashOrSeedName;
      }
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }
    function addLibrary(name: any, blobHashLibraryInfoOrSeedName: any, callback: any) {
      var parameters: Record<string, any> = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.ADD_LIBRARY,
        projectId: state.project.projectId,
        libraryName: name,
        branchName: state.branchName
      };
      if (typeof blobHashLibraryInfoOrSeedName === 'string') {
        if (REGEXP.BLOB_HASH.test(blobHashLibraryInfoOrSeedName)) {
          parameters.blobHash = blobHashLibraryInfoOrSeedName;
        } else {
          parameters.seed = blobHashLibraryInfoOrSeedName;
        }
      } else {
        parameters.libraryInfo = blobHashLibraryInfoOrSeedName;
      }
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }
    function updateLibrary(name: any, blobHashLibraryInfoOrSeedName: any, callback: any) {
      var parameters: Record<string, any> = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.UPDATE_LIBRARY,
        projectId: state.project.projectId,
        libraryName: name,
        branchName: state.branchName
      };
      if (typeof blobHashLibraryInfoOrSeedName === 'string') {
        if (REGEXP.BLOB_HASH.test(blobHashLibraryInfoOrSeedName)) {
          parameters.blobHash = blobHashLibraryInfoOrSeedName;
        } else {
          parameters.seed = blobHashLibraryInfoOrSeedName;
        }
      } else {
        parameters.libraryInfo = blobHashLibraryInfoOrSeedName;
      }
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }
    function renameConcept(nodePath: any, type: any, oldName: any, newName: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.RENAME_CONCEPT,
        projectId: state.project.projectId,
        nodePath: nodePath,
        type: type,
        oldName: oldName,
        newName: newName,
        branchName: state.branchName
      };
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }
    function renameAttributeDefinition(nodePath: any, meta: any, oldName: any, newName: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.CHANGE_ATTRIBUTE_META,
        projectId: state.project.projectId,
        nodePath: nodePath,
        meta: meta,
        oldName: oldName,
        newName: newName,
        branchName: state.branchName
      };
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }
    function renamePointerTargetDefinition(nodePath: any, targetPath: any, oldName: any, newName: any, isSet: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.RENAME_META_POINTER_TARGET,
        projectId: state.project.projectId,
        nodePath: nodePath,
        targetPath: targetPath,
        type: isSet ? 'set' : 'pointer',
        oldName: oldName,
        newName: newName,
        branchName: state.branchName
      };
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }
    function renameAspectDefinition(nodePath: any, meta: any, oldName: any, newName: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.CHANGE_ASPECT_META,
        projectId: state.project.projectId,
        nodePath: nodePath,
        meta: meta,
        type: 'aspect',
        oldName: oldName,
        newName: newName,
        branchName: state.branchName
      };
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }
    function removeMetaRule(nodePath: any, name: any, type: any, targetPath: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.REMOVE_META_RULE,
        projectId: state.project.projectId,
        nodePath: nodePath,
        type: type,
        name: name,
        targetPath: targetPath,
        branchName: state.branchName
      };
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }

    //meta rules checking
    /**
     *
     * @param {string[]} nodePaths - Paths to nodes of which to check.
     * @param includeChildren
     * @param callback
     */
    function checkMetaRules(nodePaths: any, includeChildren: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.CHECK_CONSTRAINTS,
        checkType: 'META',
        //TODO this should come from a constant
        includeChildren: includeChildren,
        nodePaths: nodePaths,
        commitHash: state.commitHash,
        projectId: state.project.projectId
      };
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        if (result) {
          client.dispatchEvent(client.CONSTANTS.META_RULES_RESULT, result);
        } else {
          client.notifyUser({
            severity: 'error',
            message: 'Evaluating Meta rules failed with error.'
          });
        }
        if (callback) {
          callback(err, result);
        }
      });
    }

    /**
     *
     * @param {string[]} nodePaths - Paths to nodes of which to check.
     * @param {boolean} includeChildren - If true will recursively check the children of the nodes to check.
     * @param {function(Error, Object)} callback
     */
    function checkCustomConstraints(nodePaths: any, includeChildren: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.CHECK_CONSTRAINTS,
        checkType: 'CUSTOM',
        //TODO this should come from a constant
        includeChildren: includeChildren,
        nodePaths: nodePaths,
        commitHash: state.commitHash,
        projectId: state.project.projectId
      };
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        if (result) {
          client.dispatchEvent(client.CONSTANTS.CONSTRAINT_RESULT, result);
        } else {
          client.notifyUser({
            severity: 'error',
            message: 'Evaluating custom constraints failed with error.'
          });
        }
        if (callback) {
          callback(err, result);
        }
      });
    }

    //seed
    function seedProject(parameters: any, callback: any) {
      logger.debug('seeding project', parameters);
      parameters.command = CONSTANTS.SERVER_WORKER_REQUESTS.SEED_PROJECT;
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }

    //automerge
    function autoMerge(projectId: any, mine: any, theirs: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.AUTO_MERGE,
        projectId: projectId,
        mine: mine,
        theirs: theirs
      };
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error('autoMerge failed with error', err);
          callback(err);
        } else {
          callback(null, result);
        }
      });
    }
    function resolve(mergeResult: any, callback: any) {
      var command = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.RESOLVE,
        partial: mergeResult
      };
      storage.simpleRequest(command, function (err: any, result: any) {
        if (err) {
          logger.error('resolve failed with error', err);
          callback(err);
        } else {
          callback(null, result);
        }
      });
    }

    //package save
    function exportProjectToFile(projectId: any, branchName: any, commitHash: any, withAssets: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.EXPORT_PROJECT_TO_FILE,
        projectId: projectId,
        branchName: branchName,
        commitHash: commitHash,
        withAssets: withAssets
      };
      logger.debug('exportProjectToFile, parameters', parameters);
      if (parameters.projectId && (parameters.branchName || commitHash)) {
        storage.simpleRequest(parameters, function (err: any, result: any) {
          if (err && !result) {
            logger.error('exportProjectToFile failed with error', err);
            callback(err);
          } else {
            callback(err, result);
          }
        });
      } else {
        callback(new Error('invalid parameters!'));
      }
    }
    function exportSelectionToFile(projectId: any, commitHash: any, selectedIds: any, withAssets: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.EXPORT_SELECTION_TO_FILE,
        projectId: projectId,
        commitHash: commitHash,
        withAssets: withAssets,
        paths: selectedIds
      };
      logger.debug('exportSelectionToFile, parameters', parameters);
      if (parameters.projectId && commitHash && selectedIds && selectedIds.length > 0) {
        storage.simpleRequest(parameters, function (err: any, result: any) {
          if (err && !result) {
            logger.error('exportSelectionToFile failed with error', err);
            callback(err);
          } else {
            callback(err, result);
          }
        });
      } else {
        callback(new Error('invalid parameters!'));
      }
    }
    function importSelectionFromFile(projectId: any, branchName: any, parentId: any, blobHash: any, callback: any) {
      var parameters = {
        command: CONSTANTS.SERVER_WORKER_REQUESTS.IMPORT_SELECTION_FROM_FILE,
        projectId: projectId,
        blobHash: blobHash,
        parentPath: parentId,
        branchName: branchName
      };
      logger.debug('import selection from package', parameters);
      storage.simpleRequest(parameters, function (err: any, result: any) {
        if (err) {
          logger.error(err);
        }
        callback(err, result);
      });
    }
    return {
      workerRequests: {
        importProjectFromFile: importProjectFromFile,
        updateProjectFromFile: updateProjectFromFile,
        addLibrary: addLibrary,
        updateLibrary: updateLibrary,
        renameConcept: renameConcept,
        renameAttributeDefinition: renameAttributeDefinition,
        renamePointerTargetDefinition: renamePointerTargetDefinition,
        renameAspectDefinition: renameAspectDefinition,
        removeMetaRule: removeMetaRule,
        checkMetaRules: checkMetaRules,
        checkCustomConstraints: checkCustomConstraints,
        seedProject: seedProject,
        autoMerge: autoMerge,
        resolve: resolve,
        exportProjectToFile: exportProjectToFile,
        exportSelectionToFile: exportSelectionToFile,
        importSelectionFromFile: importSelectionFromFile
      },
      // To keep the client API intact we still provide the old functions directly as well
      importProjectFromFile: importProjectFromFile,
      updateProjectFromFile: updateProjectFromFile,
      addLibrary: addLibrary,
      updateLibrary: updateLibrary,
      checkMetaRules: checkMetaRules,
      checkCustomConstraints: checkCustomConstraints,
      seedProject: seedProject,
      autoMerge: autoMerge,
      resolve: resolve,
      exportProjectToFile: exportProjectToFile,
      exportSelectionToFile: exportSelectionToFile,
      importSelectionFromFile: importSelectionFromFile
    };
  }
  return gmeServerRequest;
})(CONSTANTS, REGEXP);
