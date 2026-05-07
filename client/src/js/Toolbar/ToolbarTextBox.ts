/*globals define, _, $ */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
import ToolbarItemBase from "./ToolbarItemBase";
export default (function (ToolbarItemBase: any) {
  'use strict';

  var ToolbarTextBox,
    EL_BASE = $('<div class="toolbar-input"></div>'),
    TXT_GROUP_BASE = $('<div/>', {
      class: 'input-prepend'
    }),
    TEXTBOX_BASE = $('<input/>', {
      class: 'input-medium input-mini',
      type: 'text'
    }),
    LABEL_BASE = $('<span/>', {
      class: 'add-on add-on-mini'
    });
  ToolbarTextBox = function (this: any, params: any) {
    var txtGroup = TXT_GROUP_BASE.clone(),
      label,
      textBox = TEXTBOX_BASE.clone(),
      oldVal;
    params = params || {};
    this.el = EL_BASE.clone();
    this._textBox = textBox;
    if (params.label) {
      label = LABEL_BASE.clone();
      label.text(params.label + ': ');
    }
    if (params.prependContent) {
      label = LABEL_BASE.clone();
      label.html(params.prependContent);
    }
    if (params.collapse) {
      textBox.addClass('no-focus-collapse');
    }
    if (label) {
      txtGroup.append(label);
    }
    if (params.placeholder) {
      textBox.attr('placeholder', params.placeholder);
    }
    if (params.extraCss) {
      textBox.addClass(params.extraCss);
    }
    txtGroup.append(textBox);
    if (params.textChangedFn) {
      textBox.on('keyup', function /*e*/
      (this: any) {
        var val = $(this).val();
        if (val !== oldVal) {
          params.textChangedFn.call(this, oldVal, val);
          oldVal = val;
        }
      });
    }
    textBox.on('keypress', function (this: any, e: any) {
      var val;
      /* Prevent form submission */
      if (e.keyCode === 13) {
        if (params && params.onEnterFn) {
          val = $(this).val();
          params.onEnterFn.call(this, val);
        }
        return false;
      }
    });
    this.el.append(txtGroup);
  };
  _.extend(ToolbarTextBox.prototype, ToolbarItemBase.prototype);
  ToolbarTextBox.prototype.enabled = function (this: any, enabled: any) {
    if (enabled === true) {
      this._textBox.removeAttr('disabled');
    } else {
      this._textBox.attr('disabled', 'disabled');
    }
  };
  ToolbarTextBox.prototype.setText = function (this: any, text: any) {
    this._textBox.val(text);
  };
  ToolbarTextBox.prototype.getText = function (this: any) {
    return this._textBox.val();
  };
  return ToolbarTextBox;
})(ToolbarItemBase);
