var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicTotalMoveTime = Characteristic.extend({
        constructor: function () {
            CharacteristicTotalMoveTime.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.UINT32,
                unit: Characteristic.prototype.Units.MILLISECONDS,
                maxValue: 180000,   // 3 Minutes
                minValue: 0,
                minStep: 100,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.TotalMoveTime',
        displayName: 'Total Move Time', // move window covering until fully closed
        UUID: '0BBA25E3-E1CB-4A48-9D59-C1A4139B4EAB'
    }
);

Characteristics.register(CharacteristicTotalMoveTime.Name, CharacteristicTotalMoveTime);
