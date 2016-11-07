var _ = require('underscore');
var moment = require('moment');
var nconf = require('nconf');
var Service = require('./Service');

var Device = function() {
};

_.extend(Device.prototype, {
    constructor: function(config) {
        this.servicesByAddress = {};
        this.services = [];
        _.each(config.services, function(s) {
            var service = new Service(s);
            this.services.push(service);
            _.each(service.addresses, function(address) {
                console.log("Service " + service.description + " is listening on " + address);
                // each address can reference multiple services
                if (this.servicesByAddress[address]) {
                    this.servicesByAddress[address].push(service);
                } else {
                    this.servicesByAddress[address] = [service];
                }
            }, this);
        }, this);
    },

});
