/*globals define, $*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import "js/Loader/styles/LoaderProgressBar.css";
export default (function (__unused_0: any) {
  'use strict';

  var LoaderProgressBar;
  LoaderProgressBar = function (this: any, params: any) {
    this._el = params.containerElement;
    if (this._el.length === 0) {
      throw 'LoaderProgressBar\'s container control with id:"' + params.containerElement + '" could not be found';
    }
  };
  LoaderProgressBar.prototype._initialize = function (this: any) {
    this._createElements();
  };
  LoaderProgressBar.prototype._removeElements = function (this: any) {
    if (this._loaderDiv) {
      this._loaderDiv.remove();
    }
    this._loaderDiv = null;
  };
  LoaderProgressBar.prototype._createElements = function (this: any) {
    if (!this._loaderDiv) {
      this._loaderDiv = $('<div/>', {
        class: 'loader-progressbar'
      });
      this._el.append(this._loaderDiv);

      //force reflow
      this._el.width();
    }
  };
  LoaderProgressBar.prototype.destroy = function (this: any) {
    this._removeElements();
  };
  LoaderProgressBar.prototype.stop = function (this: any) {
    this._removeElements();
  };
  LoaderProgressBar.prototype.start = function (this: any) {
    this._createElements();
  };
  return LoaderProgressBar;
})(undefined);
