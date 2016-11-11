var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicSecurePosition = Characteristic.extend({
        constructor: function () {
            CharacteristicSecurePosition.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.UINT8,
                unit: Characteristic.prototype.Units.PERCENTAGE,
                maxValue: 100,
                minValue: 0,
                minStep: 0.1,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.SecurePosition',
        displayName: 'Secure Window Cover Position', // 100% is fully opened
        UUID: 'BE4B2623-C9EA-4AE9-85BE-CAB18AF07070'
    }
);

Characteristics.register(CharacteristicSecurePosition.Name, CharacteristicSecurePosition);
