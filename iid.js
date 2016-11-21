var uuid = require('uuid');

'use strict';

function iid() {
}

// getIID is a static function in the iid function object
iid.getIID = function (accessoryUUID, serviceUUID, characteristicUUID) {

    var key = accessoryUUID
        + '|' + serviceUUID
        + (characteristicUUID ? '|' + characteristicUUID : '');
    return key;
};

iid.getUUID = function () {
    return uuid.v4();
};

module.exports = iid;
