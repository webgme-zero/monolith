/*globals define*/
/*eslint-env node, browser*/
/**
 * @author kecso / https://github.com/kecso
 */
import ASSERT from "common/core/CoreAssert";
import CONSTANTS from "common/core/constants";
export default (function (ASSERT: any, CONSTANTS: any) {
  'use strict';

  function NullPointerCore(this: any, innerCore: any, options: any) {
    ASSERT(typeof options === 'object');
    ASSERT(typeof options.globConf === 'object');
    ASSERT(typeof options.logger !== 'undefined');
    var logger = options.logger,
      self = this,
      key;
    for (key in innerCore) {
      this[key] = innerCore[key];
    }
    logger.debug('initialized NullPointerCore');

    //<editor-fold=Modified Methods>
    this.setPointer = function (node: any, name: any, target: any) {
      if (target === null) {
        var nullChild = innerCore.getChild(node, CONSTANTS.NULLPTR_RELID);
        innerCore.setAttribute(nullChild, 'name', CONSTANTS.NULLPTR_NAME);
        innerCore.setPointer(node, name, nullChild);
      } else {
        innerCore.setPointer(node, name, target);
      }
    };
    this.getPointerPath = function (node: any, name: any) {
      var path = innerCore.getPointerPath(node, name);
      if (path && path.indexOf(CONSTANTS.NULLPTR_RELID) !== -1) {
        return null;
      } else {
        return path;
      }
    };
    this.loadPointer = function (node: any, name: any) {
      var path = self.getPointerPath(node, name);
      if (path === null) {
        return null;
      } else {
        return innerCore.loadPointer(node, name);
      }
    };
    this.renamePointer = function (node: any, oldName: any, newName: any) {
      var oldPath = self.getPointerPath(node, oldName);
      if (oldPath === null) {
        self.deletePointer(node, oldName);
        self.setPointer(node, newName, null);
      } else {
        innerCore.renamePointer(node, oldName, newName);
      }
    };

    //</editor-fold>

    return self;
  }
  return NullPointerCore;
})(ASSERT, CONSTANTS);
