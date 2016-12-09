var express = require('express');
var router = express.Router();
var _ = require('underscore');
var config = require('../config');
var Characteristic = require('../Characteristic');
var Characteristics = require('../Characteristics');
var Services = require('../Services');
var CharacteristicName = require('../Characteristic.Name');


/*
 GET
 parse config into service/characteristic instances
 prepare data for render
 POST
 save:
 parse config into service/characteristic instances
 iterate services
 iterate characteristic instances
 compare req.body value with characteristic value
 if changed -> store new value in characteristic
 prepare data for config -> set in config
 save config

 add service:
 parse config into service/characteristic instances
 create new service instance
 add new service instance to parsed config
 extract data for config -> set in config
 extract data for render



 */

var cids = {};
lastCid = 0;

/* GET home page. */
router.get('/', function (req, res, next) {
    var config = parseConfig();
    var responseData = prepareDataForRender(config);

    res.render('index', responseData);
});

router.post('/', function (req, res, next) {
    var options = {};

    var parsedConfig = parseConfig();

    if (req.body.btSaveDeviceConfig && req.body.btSaveDeviceConfig === 'save') {
        var mustSave = false;

        _.each(parsedConfig, function (s) {
            // console.log("Service " + s.constructor.Name);
            // add not already added optional characteristics before matching the posted values
            var cById = {};
            _.each(s.characteristics, function (c) {
                cById[c.iid] = c;
            });
            var emptyOptionalCharacteristicsById = {};
            _.each(s.optionalCharacteristics, function (optionalCharacteristic) {
                if (!cById[optionalCharacteristic.iid]) {
                    s.getCharacteristic(optionalCharacteristic.constructor);
                    emptyOptionalCharacteristicsById[optionalCharacteristic.iid] = optionalCharacteristic;
                }
            });

            var hwInputPins = [];
            if (s.numberOfInputPinsNeeded > 0) {
                var noInputs = config.get('definitions').inputs;
                for (var i = 0; i < noInputs; i++) {
                    var pinChecked = req.body['inputPin_' + i + '_' + s.iid];
                    if (pinChecked === i.toString()) {
                        hwInputPins.push(i);
                        if (hwInputPins.length == s.numberOfInputPinsNeeded) {
                            break;
                        }
                    }
                }
            }
            if (!_.isEqual(s.usedInputPins, hwInputPins)) {
                s.usedInputPins = hwInputPins;
                mustSave = true;
            }

            var hwOutputPins = [];
            if (s.numberOfOutputPinsNeeded > 0) {
                var noOutputs = config.get('definitions').outputs;
                for (var i = 0; i < noOutputs; i++) {
                    var pinChecked = req.body['outputPin_' + i + '_' + s.iid];
                    if (pinChecked === i.toString()) {
                        hwOutputPins.push(i);
                        if (hwOutputPins.length == s.numberOfOutputPinsNeeded) {
                            break;
                        }
                    }
                }
            }
            if (!_.isEqual(s.usedOutputPins, hwOutputPins)) {
                s.usedOutputPins = hwOutputPins;
                mustSave = true;
            }

            var characteristicsToRemove = [];
            _.each(s.characteristics, function (c) {
                var removeCharacteristic = false;
                // console.log("Characteristic " + c.constructor.Name);
                var inputName = cids[c.iid];
                if (!inputName) {
                    throw new Error("Error: characteristic with iid " + c.iid + " not in cids");
                }
                var oldValue = c.value;
                var editedVal = req.body[inputName];
                if (editedVal !== undefined) {
                    editedVal = editedVal.trim();
                    if (editedVal.length === 0) {
                        removeCharacteristic = true;
                    } else {
                        switch (c.props.format) {
                            case Characteristic.prototype.Formats.STRING:
                                break;
                            case Characteristic.prototype.Formats.UINT8:
                                editedVal = parseInt(editedVal);
                                if (!(editedVal !== undefined && editedVal >= 0 && editedVal < 256)) {
                                    // save new value only if in range
                                    editedVal = oldValue;  // restore old value - don't save
                                }
                                break;
                            case Characteristic.prototype.Formats.INT:
                                editedVal = parseInt(editedVal);
                                if (editedVal === undefined) {
                                    // save new value only if it was parsed as int successfully
                                    editedVal = oldValue;  // restore old value - don't save
                                }
                                break;
                            case Characteristic.prototype.Formats.FLOAT:
                                editedVal = parseFloat(editedVal);
                                if (editedVal === undefined) {
                                    // save new value only if it was parsed as int successfully
                                    editedVal = oldValue;  // restore old value - don't save
                                }
                                break;
                            case Characteristic.prototype.Formats.BOOL:
                                if (editedVal === undefined) {
                                    // save new value only if it was parsed as int successfully
                                    editedVal = oldValue;  // restore old value - don't save
                                } else {
                                    editedVal = editedVal === 'true';
                                }
                                break;
                            case Characteristic.prototype.Formats.ALARMS:
                                if (editedVal === undefined) {
                                    editedVal = oldValue;  // restore old value - don't save
                                } else {
                                    if (editedVal.trim() === '') {
                                        editedVal = [];
                                    } else {
                                        editedVal = editedVal.split(',');
                                    }
                                }
                        }
                    }
                    if (removeCharacteristic) {
                        if (!emptyOptionalCharacteristicsById[c.iid]) {
                            mustSave = true;
                        }
                        characteristicsToRemove.push(c);
                    } else {
                        if (!_.isEqual(editedVal, oldValue)) {
                            console.log("value of " + c.constructor.Name + ' changed from ' + oldValue + ' to ' + editedVal);
                            c.value = editedVal;
                            mustSave = true;
                        }
                    }
                }
            });
            _.each(characteristicsToRemove, function (c) {
                s.removeCharacteristic(c);
            });
        });

        if (mustSave) {
            var dataToSave = prepareDataForSave(parsedConfig);
            config.set('data', dataToSave);
            config.set('definitions', config.get('definitions'));   // write out
            config.save(function (err) {
                if (err) {
                    options.error = "Writing configuration failed";
                    console.log(options.error, err);
                    sendResponse(res, options);
                } else {
                    options.saved = true;
                    console.log("Device configuration saved");
                    sendResponse(res, options);
                }
            });
        } else {
            options.nothingChanged = true;
            sendResponse(res, options);
        }
    }
    else if (req.body.btAddService && req.body.btAddService === 'add') {
        console.log("adding " + req.body.serviceddlist);
        var serviceToAdd = Services.byName[req.body.serviceddlist];
        if (serviceToAdd) {
            // create the new empty service instance
            var definitions = config.get('definitions');
            var accessoryUuid = definitions.uuid;
            var service = new serviceToAdd();
            service._assignIDs(accessoryUuid);

            parsedConfig.push(service);

            // save the configuration in memory
            var dataToSave = prepareDataForSave(parsedConfig);
            config.set('data', dataToSave);

            sendResponse(res);
        }
    } else if (req.body.btCancelDeviceConfig && req.body.btCancelDeviceConfig === 'cancel') {
        console.log("canceling device configuration");
        config.load();  // re-load data
        sendResponse(res);
    } else {
        var serviceToDelete = _.find(parsedConfig, function (configuredService) {
            return req.body['del_' + configuredService.iid];
        });
        if (serviceToDelete) {
            if (req.body['del_' + serviceToDelete.iid] === 'delete') {
                var filteredConfig = _.filter(parsedConfig, function (cfgItem) {
                    return serviceToDelete.iid !== cfgItem.iid;
                });
                var dataToSave = prepareDataForSave(filteredConfig);
                config.set('data', dataToSave);
                sendResponse(res);
            }
        } else {
            sendResponse(res);
        }
    }

});


// parse config into service/characteristic instances
function parseConfig() {
    var definitions = config.get('definitions');
    var accessoryUuid = definitions.uuid;

    // parse defined services
    var serviceConfigurations = config.get('data').services;
    var configuredServices = _.map(serviceConfigurations, function (serviceConfiguration) {
        var serviceClass = Services.byName[serviceConfiguration.service];
        if (serviceClass) {
            var service = new serviceClass({
                // minInstances: serviceConfiguration.minInstances,
                // maxInstances: serviceConfiguration.maxInstances,
                // numberOfInputPinsNeeded: serviceConfiguration.numberOfInputPinsNeeded,
                // numberOfOutputPinsNeeded: serviceConfiguration.numberOfOutputPinsNeeded,
                addresses: serviceConfiguration.addresses,
                numberOfInputPinsNeeded: serviceConfiguration.numberOfInputPinsNeeded,
                numberOfOutputPinsNeeded: serviceConfiguration.numberOfOutputPinsNeeded,
                usedInputPins: serviceConfiguration.usedInputPins,
                usedOutputPins: serviceConfiguration.usedOutputPins,
            });
            // add defined characteristics
            _.each(serviceConfiguration.values, function (cv, characteristicName) {
                var Characteristic = Characteristics.byName[characteristicName];
                var c = service.getCharacteristic(Characteristic);
                if (c) {
                    c.setValue(cv);
                } else {
                    throw new Error(characteristicName + ' not valid for service ' + serviceClass.Name);
                }
            });

            service._assignIDs(accessoryUuid, serviceConfiguration.uuid);

            return service;
        } else {
            throw new Error("Invalid Service specified in configuration: " + serviceConfiguration.service);
        }
    });

    return configuredServices;
}

function _prepareCharacteristicForRender(characteristic, configuredAlarmServicesByIid, configuredAlarmServices, isOptionalCharacteristic) {
    var displayName = characteristic.constructor.displayName;
    var lookupList;
    var unit = characteristic.getUnitForDisplay();
    var values = [];
    var value;
    if (characteristic.props.format === Characteristic.prototype.Formats.ALARMS) {
        var configuredAlarms;
        characteristic.getValue(function (err, configuredAlarms) {
            _.each(configuredAlarms, function (configuredAlarmIid) {
                if (configuredAlarmServicesByIid[configuredAlarmIid]) {
                    var displayName;
                    configuredAlarmServicesByIid[configuredAlarmIid].getCharacteristic(CharacteristicName).getValue(function (err, value) {
                        displayName = value;
                    });
                    values.push({
                        iid: configuredAlarmIid,
                        displayName: displayName
                    });
                }
            });
        });
        lookupList = [];
        _.each(configuredAlarmServices, function (alarmService) {
            var cn = alarmService.getCharacteristic(CharacteristicName);
            cn.getValue(function (err, value) {
                lookupList.push({iid: alarmService.iid, displayName: value});
            });
        });
    } else {
        characteristic.getValue(function (err, v) {
            value = v;
        });
    }
    var characteristicRenderData = {
        characteristic: characteristic,
        name: characteristic.constructor.Name,
        iid: characteristic.iid,
        unit: unit,
        displayName: displayName,
        lookupList: lookupList,
        lookupListString: JSON.stringify(lookupList)
    };

    lastCid++;
    characteristicRenderData.cid = 'c' + lastCid;
    cids[characteristic.iid] = characteristicRenderData.cid;

    if (value !== undefined) {
        if (!isOptionalCharacteristic) { // don't set value
            characteristicRenderData.value = value;
        }
        characteristicRenderData.multiselect = false;
    } else {
        characteristicRenderData.values = values;
        characteristicRenderData.multiselect = true;
    }
    return characteristicRenderData;
}

function prepareDataForRender(parsedConfig) {
    cids = {};
    lastCid = 0;
    var configuredAlarmServices = [];
    var configuredAlarmServicesByIid = {};
    var configuredServicesCounts = {};
    var noInputs = config.get('definitions').inputs;
    var noOutputs = config.get('definitions').outputs;
    var overallUsedInputPins = 0;
    var overallUsedOutputPins = 0;
    var usedInputPinsByPinNr = {};
    var usedOutputPinsByPinNr = {};
    var serviceDefinitions = config.get('definitions').services;

    _.each(parsedConfig, function (configuredService) {
        // search for Alarm Services and store it by id
        if (configuredService.constructor.Name === 'Service.Alarm') {
            configuredAlarmServices.push(configuredService);
            configuredAlarmServicesByIid[configuredService.iid] = configuredService;
        }

        // remember used pins for later lookup
        _.each(configuredService.usedInputPins, function (pinNr) {
            if (!usedInputPinsByPinNr[pinNr]) {
                usedInputPinsByPinNr[pinNr] = configuredService.iid;
            }
        });
        _.each(configuredService.usedOutputPins, function (pinNr) {
            if (!usedOutputPinsByPinNr[pinNr]) {
                usedOutputPinsByPinNr[pinNr] = configuredService.iid;
            }
        });
    });
    var data = _.map(parsedConfig, function (configuredService) {
        if (configuredServicesCounts[configuredService.constructor.Name]) {
            configuredServicesCounts[configuredService.constructor.Name]++;
        } else {
            configuredServicesCounts[configuredService.constructor.Name] = 1;
        }

        // if (configuredService.numberOfOutputPinsNeeded) {
        //     overallUsedOutputPins += configuredService.numberOfOutputPinsNeeded;
        // }
        var o = {};
        o.service = configuredService.constructor.Name;
        var serviceDefinition = serviceDefinitions[o.service];
        lastCid++;
        o.cid = 'c' + lastCid;
        cids[configuredService.iid] = o.cid;
        o.iid = configuredService.iid;
        o.displayName = configuredService.constructor.displayName;
        o.readonly = !!(serviceDefinition.minInstances === 1 && serviceDefinition.maxInstances === 1);
        if (configuredService.numberOfInputPinsNeeded > 0) {
            o.inputPinStatus = [];
            for (var i = 0; i < noInputs; i++) {
                var available = false;
                if (!usedInputPinsByPinNr[i] || usedInputPinsByPinNr[i] == configuredService.iid) {
                    available = true;
                }
                var used = usedInputPinsByPinNr[i] == configuredService.iid;
                o.inputPinStatus.push({
                    nr: i,
                    available: available,
                    used: used
                });
            }
        }
        if (configuredService.numberOfOutputPinsNeeded > 0) {
            o.outputPinStatus = [];
            for (var i = 0; i < noOutputs; i++) {
                var available = false;
                if (!usedOutputPinsByPinNr[i] || usedOutputPinsByPinNr[i] == configuredService.iid) {
                    available = true;
                }
                var used = usedOutputPinsByPinNr[i] == configuredService.iid;
                o.outputPinStatus.push({
                    nr: i,
                    available: available,
                    used: used
                });
            }
        }
        var cById = {};
        o.characteristics = _.map(configuredService.characteristics, function (characteristic, idx) {
            var preparedCharacteristic = _prepareCharacteristicForRender(characteristic, configuredAlarmServicesByIid, configuredAlarmServices);
            cById[preparedCharacteristic.iid] = preparedCharacteristic;
            return preparedCharacteristic;
        });
        _.each(configuredService.optionalCharacteristics, function (optionalCharacteristic) {
            if (!cById[optionalCharacteristic.iid]) {
                var c = configuredService.getCharacteristic(optionalCharacteristic.constructor);
                var preparedCharacteristic = _prepareCharacteristicForRender(c, configuredAlarmServicesByIid, configuredAlarmServices, true);
                cById[preparedCharacteristic.iid] = preparedCharacteristic;
                o.characteristics.push(preparedCharacteristic);
            }
        });

        return o;
    });
    var addableServices = [];
    _.each(serviceDefinitions, function (o, k) {
        var serviceClass = Services.byName[k];
        if (serviceClass) {
            if (configuredServicesCounts[serviceClass.Name] === undefined || o.maxInstances === undefined || configuredServicesCounts[serviceClass.Name] < o.maxInstances) {
                addableServices.push({displayName: serviceClass.displayName, service: serviceClass.Name});
            }
        } else {
            throw new Error("Definitions in config file has unknown service " + k);
        }
    });


    var renderData = {
        title: 'Device Configuration',
        addableServices: addableServices,
        configuredServices: data,
        options: {
            noInputs: noInputs,
            overallUsedInputPins: _.size(usedInputPinsByPinNr),
            noOutputs: noOutputs,
            overallUsedOutputPins: _.size(usedOutputPinsByPinNr)
        }
    };
    return renderData;
}

function prepareDataForSave(parsedConfig) {
    var sortedServices = _.sortBy(parsedConfig, function (service) {
        var name = service.getCharacteristic(CharacteristicName).getValue();
        return service.constructor.Name + '_' + name.toLowerCase();
    });
    var services = _.map(sortedServices, function (service) {
        var values = {};
        _.each(service.characteristics, function (characteristic) {
            switch (characteristic.props.format) {
                case Characteristic.prototype.Formats.STRING:
                    values[characteristic.constructor.Name] = characteristic.value.trim();
                    break;
                case Characteristic.prototype.Formats.UINT8:
                    var parsedVal = parseInt(characteristic.value);
                    if (!(parsedVal !== undefined && parsedVal >= 0 && parsedVal < 256)) {
                        // save new value only if in range
                        values[characteristic.constructor.Name] = parsedVal;
                    }
                    break;
                case Characteristic.prototype.Formats.INT:
                    var parsedVal = parseInt(characteristic.value);
                    if (parsedVal !== undefined) {
                        // save new value only if it was parsed as int successfully
                        values[characteristic.constructor.Name] = parsedVal;
                    }
                    break;
                case Characteristic.prototype.Formats.BOOL:
                    if (characteristic.value !== undefined) {
                        values[characteristic.constructor.Name] = characteristic.value === 'true';
                    }
                    break;
                case Characteristic.prototype.Formats.ALARMS:
                    if (characteristic.value === undefined) {
                        values[characteristic.constructor.Name] = [];
                    } else {
                        if (_.isArray(characteristic.value)) {
                            values[characteristic.constructor.Name] = characteristic.value;
                        } else {
                            values[characteristic.constructor.Name] = characteristic.value.split(',');
                        }
                    }
                    break;
            }

            values[characteristic.constructor.Name] = characteristic.value;
        });
        var s = {
            service: service.constructor.Name,
            uuid: service.iid,
            values: values,
            usedOutputPins: service.usedOutputPins
        };
        return s;
    });


    return {
        services: services
    };
}

function sendResponse(res, options) {
    // re-read configuration (from memory)
    var parsedConfig = parseConfig();
    var responseData = prepareDataForRender(parsedConfig);

    if (options) {
        responseData.options = _.extend(responseData.options, options);
    }

    res.render('index', responseData);
}

module.exports = router;
