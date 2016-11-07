var nconf = require('nconf');
var Service = require('hap-nodejs').Service;
var CharacteristicManufacturer = require('./Characteristic.Manufacturer');
var CharacteristicModel = require('./Characteristic.Model');
var CharacteristicName = require('./Characteristic.Name');
var CharacteristicSerialNumber = require('./Characteristic.SerialNumber');
var CharacteristicTotalMoveTime = require('./Characteristic.TotalMoveTime');
var CharacteristicSecurePosition = require('./Characteristic.SecurePosition');
var CharacteristicAlarms = require('./Characteristic.Alarms');
var CharacteristicFrostProtectionThresholdTemperature = require('./Characteristic.FrostProtectionThresholdTemperature');
var CharacteristicFrostProtectionThresholdTemperatureHysteresis = require('./Characteristic.FrostProtectionThresholdTemperatureHysteresis');
var CharacteristicWindProtectionThresholdSpeed = require('./Characteristic.WindProtectionThresholdSpeed');
var CharacteristicWindProtectionThresholdSpeedHysteresis = require('./Characteristic.WindProtectionThresholdSpeedHysteresis');

nconf.argv().env().file({file: 'config.json'});

nconf.defaults({
    definitions: {
        inputs: 0,
        outputs: 32,
        services: {
            'Service.AccessoryInformation': {
                characteristics: [
                    'Characteristic.Model', 'Characteristic.Manufacturer', 'Characteristic.SerialNumber'
                ],
                minInstances: 1,
                maxInstances: 1
            }
            ,
            'Service.Lightbulb': {
                characteristics: ['Characteristic.Name', 'Characteristic.On', 'Characteristic.Brightness'],
                outputsNeeded: 1
            }
            ,
            'Service.Alarm': {  // needs address to listen for weather data
                characteristics: [
                    'Characteristic.Name',
                    'Characteristic.RainDetected',  // activate alarm when rain is detected
                    'Characteristic.FrostProtectionThresholdTemperature',    // activate alarm when temperature falls below
                    'Characteristic.FrostProtectionThresholdTemperatureHysteresis', // deactivate alarm when temperature > MinimalTemperature + MinimalTemperatureHysteresis
                    'Characteristic.WindProtectionThresholdSpeed',  // activate alarm when windspeed is greater than this value
                    'Characteristic.WindProtectionThresholdSpeedHysteresis' // deactivate alarm when windspeed falls below MaximalWindspeed - MaximalWindspeedHysteresis or windspeed = 0
                ],
                outputsNeeded: 0
            }
            ,
            'Service.WindowCovering': {
                characteristics: [
                    'Characteristic.Name',  // static type
                    'Characteristic.TotalMoveTime', // move time in milliseconds to fully close window covering
                    'Characteristic.TargetPosition',
                    'Characteristic.CurrentPosition',
                    'Characteristic.PositionState', // Notification of movement
                    'Characteristic.HoldPosition',
                    'Characteristic.TargetHorizontalTiltAngle',
                    'Characteristic.CurrentHorizontalTiltAngle',
                    'Characteristic.SecurePosition',    // Position in % to be secure in strong to weather conditions - static type
                    'Characteristic.Alarms' // list of Service.Alarm objects (at least one active to trigger SecurePosition)
                ],
                outputsNeeded: 2
            }
        }
    },
    data: {
        services: [
            {
                service: 'Service.AccessoryInformation',
                iid: '65DE79BC-9D74-4381-AD94-284557029A0A',
                values: {
                    'Characteristic.Model': 'Rev-1',
                    'Characteristic.Manufacturer': 'Anton Schegg',
                    'Characteristic.SerialNumber': '3F4896981960'
                },
                readonly: true
            },
            {
                service: 'Service.Alarm',
                iid: '5DE67120-50EE-408F-B395-76F09B7FD845',
                values: {
                    'Characteristic.Name': 'Frostschutz Jalousie',
                    'Characteristic.FrostProtectionThresholdTemperature': 3,    // activate alarm when temperature falls below
                    'Characteristic.FrostProtectionThresholdTemperatureHysteresis': 2, // deactivate alarm when temperature > MinimalTemperature + MinimalTemperatureHysteresis
                    'Characteristic.WindProtectionThresholdSpeed': 10,  // activate alarm when windspeed is greater than this value
                    'Characteristic.WindProtectionThresholdSpeedHysteresis': 5 // deactivate alarm when windspeed falls below MaximalWindspeed - MaximalWindspeedHysteresis or windspeed = 0
                },
                adresses: ['HB.12', 'CAN.12.1'],
            },
            {
                service: 'Service.WindowCovering',
                iid: '2BA0175E-7630-420A-A77C-CC0FAAFD7999',
                values: {
                    'Characteristic.Name': 'Jalousie Esszimmer links',
                    'Characteristic.TotalMoveTime': 51000,  // 51 Sec
                    'Characteristic.SecurePosition': 100,   // 100% ist eingefahren
                    'Characteristic.Alarms': ['Frostschutz Jalousie'],    // todo: reference by id
                },
                adresses: ['HB.12', 'CAN.12.2']
            }
        ]
    },
    "useIPv6": false,
    "MulticastIPv6Address": "FF05:23::23",
    "MulticastAddress": "224.0.23.23",
    "MulticastSocket": "3677"
});

module.exports = nconf;
