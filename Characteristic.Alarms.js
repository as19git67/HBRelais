var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicAlarms = Characteristic.extend({
        constructor: function () {
            CharacteristicAlarms.__super__.constructor.call(this);
            this._alarms = [];
            this.setProps({
                format: Characteristic.prototype.Formats.ALARMS,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        },
        setValue: function (newValue, callback) {
            if (newValue === undefined || newValue === null) {
                newValue = this.getDefaultValue();
            }
            // no one is listening to the 'set' event, so just assign the value blindly
            var oldValue = this.value;
            if (_.isArray(newValue)) {
                this.value = newValue;
            } else {
                if (_.isString(newValue)) {
                    this.value = newValue.split(',');
                } else {
                    throw new Error("Can't set Characteristic.Alarms with non array or non string");
                }
            }
            if (callback) callback();

            // if (oldValue !== newValue)
            //     this.emit('change', { oldValue:oldValue, newValue:newValue, context:context });

            return this; // for chaining
        },
        reset: function (alarms) {
            this._alarms = [];
            if (_.isArray) {
                _.each(alarms, function (alarm) {
                    if (_.isObject(alarm)) {
                        if (alarm.iid && _.isString(alarm.iid)) {
                            this._alarms.push(alarm.iid);
                        } else {
                            throw new Error("reset of alarms array failed: alarm object has no iid or iid is not a string");
                        }
                    } else {
                        if (_.isString(alarm)) {
                            this._alarms.push(alarm);
                        } else {
                            throw new Error("reset of alarms array failed: array element is not an iid string");
                        }
                    }
                }, this);
            } else {
                if (_.isObject(alarms)) {
                    if (alarms.iid && _.isString(alarms.iid)) {
                        this._alarms.push(alarms.iid);
                    } else {
                        if (_.isString(alarms)) {
                            this._alarms.push(alarms);
                        } else {
                            throw new Error("reset of alarms failed: argument is an object but does not have iid as string");
                        }
                    }
                } else {
                    if (_.isString(alarms)) {
                        this._alarms.push(alarms);
                    } else {
                        throw new Error("reset of alarms failed: argument is not an array, object or string");
                    }
                }
            }
        },
        alarms: function () {
            return this._alarms;
        }
    },
    {
        Name: 'Characteristic.Alarms',
        displayName: 'Alarms',
        UUID: 'B9CEFEF0-7FAF-4B58-82D2-47D55D1B6393'
    }
);

Characteristics.register(CharacteristicAlarms.Name, CharacteristicAlarms);
