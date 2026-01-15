const userModel = require('../models/user.model');

module.exports.registerUser = async ({ firstname, lastname, email, password}) => {
    if(!firstname || !email || !password) {
        throw new Error('Firstname, email and password are required');
    }

    const user = userModel.create({
        firstname,
        lastname,
        email,
        password
    });

    return user;
};
