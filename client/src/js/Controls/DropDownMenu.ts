/*globals define, $*/
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import __unused_0 from "jquery";
export default (function (__unused_0: any) {
  'use strict';

  var DropDownMenu,
    DISABLED_CLASS = 'disabled';
  DropDownMenu = function (this: any, params: any) {
    this._initialize(params);
  };
  DropDownMenu.prototype.onItemClicked = function /* value */
  () {
    //TODO: override this to get notified about new value selection
  };
  DropDownMenu.prototype.onDropDownMenuOpen = function () {
    //TODO: override this to get notified when the menu opens
  };
  DropDownMenu.prototype.appendTo = function (this: any, el: any) {
    this._el.appendTo(el);
  };
  DropDownMenu.prototype.getEl = function (this: any) {
    return this._el;
  };
  DropDownMenu.prototype.addItem = function (this: any, item: any) {
    return this._addItem(item);
  };
  DropDownMenu.prototype.clear = function (this: any, noDetach: any) {
    this._clear(noDetach);
  };

  /****************** PRIVATE API *************************/
  //jscs:disable maximumLineLength
  DropDownMenu.prototype._DOMBase = $('<div class="btn-group"><button class="btn"></button><button class="btn dropdown-toggle" data-toggle="dropdown"><span class="caret"></span></button><ul class="dropdown-menu"></ul></div>');
  //jscs:enable maximumLineLength

  DropDownMenu.prototype._initialize = function (this: any, params: any) {
    var self = this;
    this._sorted = false;

    //create control UI
    this._el = this._DOMBase.clone();
    this._btnSelected = this._el.find('.btn').first();
    this._btnDropDownToggle = this._el.find('.dropdown-toggle').first();
    this._ul = this._el.find('ul.dropdown-menu');
    this.clear();
    if (params) {
      if (params.dropUp === true) {
        this._el.addClass('dropup');
      }
      if (params.pullRight === true) {
        this._el.addClass('pull-right');
      }
      if (params.size) {
        switch (params.size) {
          case 'large':
          case 'mini':
          case 'micro':
            this._btnSelected.addClass('btn-' + params.size);
            this._btnDropDownToggle.addClass('btn-' + params.size);
            break;
          default:
            break;
        }
      }
      if (params.sort === true) {
        this._sorted = true;
      }
      if (params.icon && typeof params.icon === 'string' && params.icon !== '') {
        this._icon = $('<i/>').addClass(params.icon);
      }
    }
    this._ul.on('click', 'li', function /*event*/
    (this: any) {
      self._onItemClick($(this));
    });
    this._btnSelected.on('click', '', function (event: any) {
      self._btnDropDownToggle.trigger('click');
      event.stopPropagation();
    });
    this._btnDropDownToggle.on('click', '', function () {
      self.onDropDownMenuOpen();
    });
  };
  DropDownMenu.prototype._addItem = function (this: any, item: any) {
    var itemEl;
    if (item.html) {
      console.warn('Do not pass html text, use $(item.html) and pass as item.el');
      itemEl = $(item.html);
    } else if (item.el) {
      itemEl = item.el;
    } else {
      itemEl = $('<li/>').append($('<a href="#"/>').text(item.text));
    }
    itemEl.data('val', item.value);
    if (this._sorted === false) {
      this._ul.append(itemEl);
    } else {
      //find it's place based on text order
      var insertBefore;
      var liList = this._ul.children();
      var len = liList.length;
      while (len--) {
        var liBefore = $(liList[len]);
        if (item.text >= liBefore.find('> a').text()) {
          insertBefore = liBefore;
          break;
        }
      }
      if (insertBefore) {
        itemEl.insertAfter(insertBefore);
      } else {
        this._ul.prepend(itemEl);
      }
    }
    if (this._ul.parent().length === 0) {
      this._el.append(this._btnDropDownToggle);
      this._el.append(this._ul);
    }
    return itemEl;
  };
  DropDownMenu.prototype._clear = function (this: any, noDetach: any) {
    this._ul.empty();
    if (noDetach !== true) {
      this._ul.detach();
      this._el.removeClass('open');
      this._btnDropDownToggle.detach();
    }
  };
  DropDownMenu.prototype._onItemClick = function (this: any, li: any) {
    var val = li.data('val');
    this.onItemClicked(val);
  };
  DropDownMenu.prototype.setTitle = function (this: any, title: any) {
    this._btnSelected.text(title);
    if (this._icon) {
      this._btnSelected.prepend(this._icon);
    }
  };
  DropDownMenu.prototype.setEnabled = function (this: any, isEnabled: any) {
    if (isEnabled) {
      this._btnSelected.removeClass(DISABLED_CLASS);
      this._btnDropDownToggle.removeClass(DISABLED_CLASS);
    } else {
      this._btnSelected.addClass(DISABLED_CLASS);
      this._btnDropDownToggle.addClass(DISABLED_CLASS);
    }
  };
  DropDownMenu.prototype.COLORS = {
    BLUE: 0,
    LIGHT_BLUE: 1,
    GREEN: 2,
    ORANGE: 3,
    RED: 4,
    BLACK: 5,
    GRAY: 6
  };
  DropDownMenu.prototype._colorClasses = ['btn-primary', 'btn-info', 'btn-success', 'btn-warning', 'btn-danger', 'btn-inverse', 'btn-gray'];
  DropDownMenu.prototype.setColor = function (this: any, color: any) {
    this.removeColor();
    if (this._colorClasses.hasOwnProperty(color)) {
      this._btnSelected.addClass(this._colorClasses[color]);
      this._btnDropDownToggle.addClass(this._colorClasses[color]);
    }
  };
  DropDownMenu.prototype.removeColor = function (this: any) {
    var len = this._colorClasses.length;
    while (len--) {
      this._btnSelected.removeClass(this._colorClasses[len]);
      this._btnDropDownToggle.removeClass(this._colorClasses[len]);
    }
  };
  return DropDownMenu;
})(__unused_0);
