var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicAlarms = Characteristic.extend({
        constructor: function () {
            CharacteristicAlarms.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.ARRAY,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        displayName: 'Alarms',
        UUID: 'B9CEFEF0-7FAF-4B58-82D2-47D55D1B6393'
    }
);

Characteristics.register('Characteristic.Alarms', CharacteristicAlarms);
