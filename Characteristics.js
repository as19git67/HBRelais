module.exports.byName = {};

module.exports.register = function (name, className) {
    if (typeof className !== 'function') {
        throw new Error("Characteristic must be a function object");
    }
    module.exports.byName[name] = className;
};
