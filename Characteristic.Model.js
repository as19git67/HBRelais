var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicModel = Characteristic.extend({
        constructor: function () {
            CharacteristicModel.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.STRING,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.Model',
        displayName: 'Model',
        UUID: '00000021-0000-1000-8000-0026BB765291'    // use HomeKit UUID
    }
);

Characteristics.register(CharacteristicModel.Name, CharacteristicModel);
