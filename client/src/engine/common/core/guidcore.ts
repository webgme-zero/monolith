/*globals define*/
/*eslint-env node, browser*/
/*eslint no-bitwise: 0*/
/**
 * @author kecso / https://github.com/kecso
 */
import ASSERT from "common/core/CoreAssert";
import TASYNC from "common/core/tasync";
import REGEXP from "common/regexp";
import RANDOM from "common/util/random";
import CONSTANTS from "common/core/constants";
export default (function (ASSERT: any, TASYNC: any, REGEXP: any, RANDOM: any, CONSTANTS: any) {
  'use strict';

  var relidToInteger = RANDOM.relidToInteger,
    GUID = RANDOM.generateGuid;
  function GuidCore(this: any, innerCore: any, options: any) {
    ASSERT(typeof options === 'object');
    ASSERT(typeof options.globConf === 'object');
    ASSERT(typeof options.logger !== 'undefined');
    var logger = options.logger,
      self = this,
      key;
    for (key in innerCore) {
      this[key] = innerCore[key];
    }
    logger.debug('initialized GuidCore');

    //<editor-fold=Helper Functions>
    function toInternalGuid(myGuid: any) {
      return myGuid.replace(/-/g, '');
    }
    function toExternalGuid(myGuid: any) {
      return myGuid.substr(0, 8) + '-' + myGuid.substr(8, 4) + '-' + myGuid.substr(12, 4) + '-' + myGuid.substr(16, 4) + '-' + myGuid.substr(20);
    }
    function guidToArray(guid: any) {
      if (guid === null || guid === undefined) {
        return [0, 0, 0, 0, 0, 0, 0, 0];
      }
      var array = new Array(8);
      for (var i = 0; i < guid.length / 4; i += 1) {
        array[i] = parseInt(guid.substr(4 * i, 4), 16);
      }
      return array;
    }
    function getRelidGuid(node: any) {
      //TODO we always should know what structure we should expect as a relid -
      // now we think it is a number so it can be converted to 0xsomething
      var relid = self.getRelid(node);
      //relid = Number(relid);
      relid = relidToInteger(relid);
      if (relid === 'NaN') {
        return null;
      }
      relid = relid.toString(16);

      //now we should fill up with 0's in the beggining
      while (relid.length < 32) {
        relid = relid + '0';
      }
      return relid;
    }
    function xorGuids(a: any, b: any) {
      var arrayA = guidToArray(a);
      var arrayB = guidToArray(b);
      ASSERT(arrayA.length === arrayB.length);
      var arrayOut: any[] = [];
      for (var i = 0; i < arrayA.length; i++) {
        arrayOut.push(arrayA[i] ^ arrayB[i]);
      }
      for (i = 0; i < arrayOut.length; i++) {
        arrayOut[i] = Number(arrayOut[i]).toString(16);
        var difi = 4 - arrayOut[i].length;
        while (difi > 0) {
          arrayOut[i] = '0' + arrayOut[i];
          difi--;
        }
      }
      return arrayOut.join('');
    }
    function setDataGuid(node: any, guid: any) {
      self.setAttribute(node, CONSTANTS.OWN_GUID, xorGuids(toInternalGuid(guid), xorGuids(getRelidGuid(node), toInternalGuid(self.getGuid(self.getParent(node))))));
    }

    //</editor-fold>

    //<editor-fold=Modified Methods>
    this.createNode = function (parameters: any) {
      parameters = parameters || {};
      var guid = parameters.guid || GUID(),
        node;
      ASSERT(REGEXP.GUID.test(guid));
      node = innerCore.createNode(parameters);
      setDataGuid(node, guid);
      return node;
    };
    this.moveNode = function (node: any, parent: any) {
      var oldGuid = self.getGuid(node);
      node = innerCore.moveNode(node, parent);
      setDataGuid(node, oldGuid);
      return node;
    };
    //</editor-fold>

    //<editor-fold=Added Methods>
    this.getGuid = function (node: any) {
      if (node) {
        return self.getDeducedGuid(node, self.getGuid(self.getParent(node)));
      } else {
        return CONSTANTS.NULL_GUID;
      }
    };
    this.setGuid = function (node: any, guid: any) {
      ASSERT(REGEXP.GUID.test(guid));
      return TASYNC.call(function (children: any) {
        var i,
          childrenGuids: any[] = [];

        //save children guids
        for (i = 0; i < children.length; i += 1) {
          childrenGuids.push(self.getGuid(children[i]));
        }

        //setting own dataGuid
        setDataGuid(node, guid);

        //changing children data guids
        for (i = 0; i < children.length; i += 1) {
          setDataGuid(children[i], childrenGuids[i]);
        }
      }, self.loadChildren(node));
    };
    this.getDataGuid = function (node: any) {
      return toExternalGuid(self.getAttribute(node, CONSTANTS.OWN_GUID));
    };
    this.getDeducedGuid = function (node: any, baseGuid: any) {
      if (node && REGEXP.GUID.test(baseGuid)) {
        return toExternalGuid(xorGuids(getRelidGuid(node), xorGuids(self.getAttribute(node, CONSTANTS.OWN_GUID), toInternalGuid(baseGuid))));
      } else {
        return CONSTANTS.NULL_GUID;
      }
    };
    this.copyNode = function (node: any, parent: any) {
      var newNode = innerCore.copyNode(node, parent);

      // Generate new guid at copy #1344
      setDataGuid(newNode, GUID());
      return newNode;
    };
    this.copyNodes = function (nodes: any, parent: any) {
      var newNodes = innerCore.copyNodes(nodes, parent),
        i;

      // Generate new guids at copy #1344
      for (i = 0; i < newNodes.length; i += 1) {
        setDataGuid(newNodes[i], GUID());
      }
      return newNodes;
    };
    //</editor-fold>
  }
  return GuidCore;
})(ASSERT, TASYNC, REGEXP, RANDOM, CONSTANTS);
