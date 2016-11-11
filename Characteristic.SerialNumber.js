var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicSerialNumber = Characteristic.extend({
        constructor: function () {
            CharacteristicSerialNumber.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.STRING,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.SerialNumber',
        displayName: 'Serial Number',
        UUID: '00000030-0000-1000-8000-0026BB765291'    // use HomeKit UUID
    }
);

Characteristics.register(CharacteristicSerialNumber.Name, CharacteristicSerialNumber);
