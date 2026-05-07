/*globals define, $, WebGMEGlobal*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 * @author nabana / https://github.com/nabana
 */
import Logger from "client/logger";
import ToolbarButton from "./ToolbarButton";
import ToolbarSeparator from "./ToolbarSeparator";
import ToolbarRadioButtonGroup from "./ToolbarRadioButtonGroup";
import ToolbarToggleButton from "./ToolbarToggleButton";
import ToolbarTextBox from "./ToolbarTextBox";
import ToolbarLabel from "./ToolbarLabel";
import ToolbarCheckBox from "./ToolbarCheckBox";
import ToolbarDropDownButton from "./ToolbarDropDownButton";
import ToolbarColorPicker from "./ToolbarColorPicker";
import ToolbarDragItem from "./ToolbarDragItem";
import "./styles/Toolbar.css";
export default (function (Logger: any, ToolbarButton: any, ToolbarSeparator: any, ToolbarRadioButtonGroup: any, ToolbarToggleButton: any, ToolbarTextBox: any, ToolbarLabel: any, ToolbarCheckBox: any, ToolbarDropDownButton: any, ToolbarColorPicker: any, ToolbarDragItem: any, __unused_11: any) {
  'use strict';

  var _toolBar,
    Toolbar,
    TOOLBAR_CLASS = 'webgme-toolbar',
    TOOLBAR_EXT_CLASS = 'webgme-toolbar-ext',
    TOOLBAR_EXT_CLASS_SHOWN_CLASS = 'shown',
    TOOLBAR_EXT_TOGGLE_CLASS = 'webgme-toolbar-ext-toggle',
    MARGIN_RIGHT = 10; //the toggle button's width plus extar 3 px padding

  function _createToolbar(el: any) {
    if (!_toolBar) {
      _toolBar = new Toolbar(el);
    }

    //hook up window resize event to do layout refresh
    $(window).on('resize', function /*event*/
    () {
      _toolBar._updateLayout.call(_toolBar);
    });
    return _toolBar;
  }
  Toolbar = function (this: any, el: any) {
    var self = this;
    this._el = $('<div/>', {
      'class': TOOLBAR_CLASS
    });
    this._toolbarExt = $('<div/>', {
      'class': TOOLBAR_EXT_CLASS
    });
    this._toolbarExtToggleBtn = $('<div class="' + TOOLBAR_EXT_TOGGLE_CLASS + '"><i class="glyphicon glyphicon-chevron-down"/>' + '<i class="glyphicon glyphicon-chevron-down"/></div>');
    this._toolbarExtToggleBtn.on('click', function (event: any) {
      self._toolbarExt.toggleClass(TOOLBAR_EXT_CLASS_SHOWN_CLASS);
      event.stopPropagation();
      event.preventDefault();
    });
    this._logger = Logger.create('gme:Toolbar:Toolbar', WebGMEGlobal.gmeConfig.client.log);
    el.append(this._el).append(this._toolbarExt);
  };
  Toolbar.prototype.add = function (this: any, toolbarItem: any) {
    if (toolbarItem.el) {
      this._el.append(toolbarItem.el);
      toolbarItem._toolbar = this;
    } else {
      this._logger.error('The given toolbarItem does not have an "el" to append to the toolbar...');
    }
  };
  Toolbar.prototype.addButton = function (this: any, params: any) {
    var btn = new ToolbarButton(params);
    this.add(btn);
    return btn;
  };
  Toolbar.prototype.addSeparator = function (this: any) {
    var separator = new ToolbarSeparator();
    this.add(separator);
    return separator;
  };
  Toolbar.prototype.addRadioButtonGroup = function (this: any, clickFn: any) {
    var tbg = new ToolbarRadioButtonGroup(clickFn);
    this.add(tbg);
    return tbg;
  };
  Toolbar.prototype.addToggleButton = function (this: any, params: any) {
    var tbg = new ToolbarToggleButton(params);
    this.add(tbg);
    return tbg;
  };
  Toolbar.prototype.addTextBox = function (this: any, params: any) {
    var txt = new ToolbarTextBox(params);
    this.add(txt);
    return txt;
  };
  Toolbar.prototype.addLabel = function (this: any) {
    var lbl = new ToolbarLabel();
    this.add(lbl);
    return lbl;
  };
  Toolbar.prototype.addCheckBox = function (this: any, params: any) {
    var chb = new ToolbarCheckBox(params);
    this.add(chb);
    return chb;
  };
  Toolbar.prototype.addDropDownButton = function (this: any, params: any) {
    var btn = new ToolbarDropDownButton(params);
    this.add(btn);
    return btn;
  };
  Toolbar.prototype.addColorPicker = function (this: any, params: any) {
    var btn = new ToolbarColorPicker(params);
    this.add(btn);
    return btn;
  };
  Toolbar.prototype.addDragItem = function (this: any, params: any) {
    var dragItem = new ToolbarDragItem(params);
    this.add(dragItem);
    return dragItem;
  };
  Toolbar.prototype.refresh = function (this: any) {
    this._updateLayout();
  };
  Toolbar.prototype._updateLayout = function (this: any) {
    var width = this._el.width(),
      toolbarItems,
      len,
      i,
      overflow = false;
    if (width > 0) {
      this._logger.debug('_updateLayout: ' + width);

      //put everyone back to the normal toolbar container
      this._toolbarExt.children().appendTo(this._el);
      this._toolbarExt.removeClass(TOOLBAR_EXT_CLASS_SHOWN_CLASS);

      //remove toolbar extension's show/hide button
      this._toolbarExtToggleBtn.detach();

      //iterate through the children and find the first one who does not fit
      toolbarItems = this._el.children();
      len = toolbarItems.length;
      for (i = 0; i < len; i += 1) {
        var ti = $(toolbarItems[i]);
        if (ti.offset().left + ti.width() > width - MARGIN_RIGHT) {
          overflow = true;
          break;
        }
      }

      //if too many items, relocate the remaining to the extension area
      if (overflow) {
        this._toolbarExtToggleBtn.insertBefore(this._toolbarExt);
        for (; i < len; i += 1) {
          $(toolbarItems[i]).appendTo(this._toolbarExt);
        }
      }
    }
  };
  return {
    createToolbar: _createToolbar
  };
})(Logger, ToolbarButton, ToolbarSeparator, ToolbarRadioButtonGroup, ToolbarToggleButton, ToolbarTextBox, ToolbarLabel, ToolbarCheckBox, ToolbarDropDownButton, ToolbarColorPicker, ToolbarDragItem, undefined);
