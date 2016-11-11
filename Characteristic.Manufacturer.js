var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicManufacturer = Characteristic.extend({
        constructor: function () {
            CharacteristicManufacturer.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.STRING,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.Manufacturer',
        displayName: 'Manufacturer',
        UUID: '00000020-0000-1000-8000-0026BB765291'    // use HomeKit UUID
    }
);

Characteristics.register(CharacteristicManufacturer.Name, CharacteristicManufacturer);
