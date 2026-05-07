/*globals define, console, window, angular*/
import ng from "angular";
import ConfirmDialogTemplate from "./templates/simpleDialog.html?raw";
export default (function (ng: any, ConfirmDialogTemplate: any) {
  "use strict";

  angular.module('isis.ui.simpleDialog', ['ui.bootstrap']).provider('$simpleDialog', function () {
    var $simpleDialogProvider = {
      options: {},
      $get: ['$modal', function ($modal: any) {
        var $simpleDialog: Record<string, any> = {},
          ConfirmDialogController;
        ConfirmDialogController = function ($scope: any, $modalInstance: any, dialogTitle: any, dialogContentTemplate: any, onOk: any, onCancel: any, validator: any) {
          $scope.dialogTitle = dialogTitle;
          $scope.dialogContentTemplate = dialogContentTemplate;
          $scope.ok = function () {
            if (angular.isFunction(validator) ? validator($scope) : true) {
              $modalInstance.close();
              if (angular.isFunction(onOk)) {
                onOk();
              }
            }
          };
          $scope.cancel = function () {
            $modalInstance.dismiss('cancel');
            if (angular.isFunction(onCancel)) {
              onCancel();
            }
          };
        };
        $simpleDialog.open = function (options: any) {
          var modalOptions: Record<string, any> = {
            template: ConfirmDialogTemplate,
            controller: ConfirmDialogController
          };
          modalOptions = angular.extend(modalOptions, options);
          modalOptions.resolve = angular.extend(modalOptions.resolve || {
            dialogTitle: function () {
              return options.dialogTitle;
            },
            dialogContentTemplate: function () {
              return options.dialogContentTemplate;
            },
            onOk: function () {
              return options.onOk;
            },
            onCancel: function () {
              return options.onCancel;
            },
            validator: function () {
              return options.validator;
            }
          });
          var simpleDialogInstance = $modal.open(modalOptions);
          return simpleDialogInstance;
        };
        return $simpleDialog;
      }]
    };
    return $simpleDialogProvider;
  });
})(ng, ConfirmDialogTemplate);
