/*globals define, $  */
/*jshint browser: true*/
/**
 * @author rkereskenyi / https://github.com/rkereskenyi
 */
export default (function () {
  'use strict';

  function createButton(params: any) {
    var button,
      btnClass = 'btn btn-mini';
    button = $('<a/>', {
      class: btnClass,
      href: '#',
      title: params.title,
      text: params.text
    });
    if (params.data) {
      button.data(params.data);
    }
    if (params.icon) {
      if (typeof params.icon === 'string') {
        button.append($('<i/>', {
          class: params.icon
        }));
      } else {
        button.append(params.icon);
      }
    }
    if (params.text) {
      if (params.icon) {
        button.append(' ');
      }
    }
    if (params.clickFn) {
      button.on('click', function (this: any, event: any) {
        if (!button.hasClass('disabled')) {
          params.clickFn.call(this, $(this).data());
        }
        if (params.clickFnEventCancel !== false) {
          event.stopPropagation();
          event.preventDefault();
        }
      });
    }
    button.enabled = function (enabled: any) {
      if (enabled === true) {
        button.disable(false);
      } else {
        button.disable(true);
      }
    };
    return button;
  }
  return {
    createButton: createButton
  };
})();
