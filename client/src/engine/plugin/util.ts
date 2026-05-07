/*globals define*/
/*eslint-env node, browser*/
/**
 * Helper functions used by plugins and plugin-managers.
 * @author pmeijer / https://github.com/pmeijer
 */

import Q from 'q';
'use strict';

/**
 *
 * @param {object} core
 * @param {GmeNode} rootNode
 * @param {GmeLogger} logger
 * @param {string} [namespace='']
 * @param namespace
 */
function getMetaNodesMap(core: any, rootNode: any, logger: any, namespace: any) {
  var paths2MetaNodes = core.getAllMetaNodes(rootNode),
    libraryNames = core.getLibraryNames(rootNode),
    result: Record<string, any> = {},
    metaNodeName,
    nodeNamespace,
    fullName,
    path;

  // Gather the META nodes and "sort" based on given namespace.
  function startsWith(str: any, pattern: any) {
    return str.indexOf(pattern) === 0;
  }
  if (namespace) {
    if (libraryNames.indexOf(namespace) === -1) {
      throw new Error('Given namespace "' + namespace + '" does not exist among the available: [' + libraryNames + '].');
    }
    for (path in paths2MetaNodes) {
      nodeNamespace = core.getNamespace(paths2MetaNodes[path]);
      metaNodeName = core.getAttribute(paths2MetaNodes[path], 'name');
      if (startsWith(nodeNamespace, namespace)) {
        // Trim the based on the chosen namespace (+1 is to remove any dot).
        nodeNamespace = nodeNamespace.substring(namespace.length + 1);
        if (nodeNamespace) {
          result[nodeNamespace + '.' + metaNodeName] = paths2MetaNodes[path];
        } else {
          result[metaNodeName] = paths2MetaNodes[path];
        }
      } else {
        // Meta node is not within the given namespace and will not be added to META.
      }
    }
  } else {
    for (path in paths2MetaNodes) {
      fullName = core.getFullyQualifiedName(paths2MetaNodes[path]);
      if (result[fullName]) {
        logger.error('Meta-nodes share the same full name. Will still proceed..', fullName);
      }
      result[fullName] = paths2MetaNodes[path];
    }
  }
  return result;
}

/**
 *
 * @param {object} project
 * @param {object} core
 * @param {string} commitHash
 * @param {GmeLogger} logger
 * @param {object} options
 * @param {string} [options.activeNode=''] - path to active node
 * @param {string[]} [options.activeSelection=[]] - paths to selected nodes.
 * @param {string} [options.namespace=''] - used namespace during execution ('' represents all namespaces).
 * @param callback
 * @returns {*}
 */
function loadNodesAtCommitHash(project: any, core: any, commitHash: any, logger: any, options: any, callback?: any) {
  var result = {
    commitHash: commitHash,
    rootHash: null,
    rootNode: null,
    activeNode: null,
    activeSelection: null,
    META: {}
  };
  return Q.ninvoke(project, 'loadObject', commitHash).then(function (commitObject: any) {
    result.rootHash = commitObject.root;
    logger.debug('commitObject loaded');

    // Load root node.
    return core.loadRoot(result.rootHash);
  }).then(function (rootNode: any) {
    result.rootNode = rootNode;
    logger.debug('rootNode loaded');

    // Load active node.
    return core.loadByPath(result.rootNode, options.activeNode || '');
  }).then(function (activeNode: any) {
    result.activeNode = activeNode;
    logger.debug('activeNode loaded');

    // Load active selection.
    options.activeSelection = options.activeSelection || [];
    return Q.all(options.activeSelection.map(function (nodePath: any) {
      return core.loadByPath(result.rootNode, nodePath);
    }));
  }).then(function (activeSelection: any) {
    result.activeSelection = activeSelection;
    logger.debug('activeSelection loaded');
    result.META = getMetaNodesMap(core, result.rootNode, logger, options.namespace);
    return result;
  }).nodeify(callback);
}
export default {
  loadNodesAtCommitHash: loadNodesAtCommitHash,
  getMetaNodesMap: getMetaNodesMap
};
