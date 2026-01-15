const userModel = require('../models/user.model');
const blacklistTokenModel = require('../models/blacklist.model');
const userService = require('../services/user.service');
const { validationResult } = require('express-validator');

module.exports.registerUser = async (req, res, next) => {
    const errors = validationResult(req);

    if(!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { firstname, lastname, email, password } = req.body;

    const isUserExist = await userModel.findOne({ email });

    if(isUserExist) {
        return res.status(409).json({ message: 'User with this email already exists' });
    }

    const hashedPassword = await userModel.hashedPassword(password);

    const user = await userService.registerUser({ firstname, lastname, email, password: hashedPassword });

    const token = await user.generateAuthToken();

    res.status(201).json({ message: 'User registered successfully', user, token });
    
}


module.exports.loginUser = async (req, res, next) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await userModel.findOne ({ email }).select('+password');

    if(!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }   

    const isMatch = await user.comparePassword(password);

    if(!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = await user.generateAuthToken();
    
    res.cookie('token', token);

    res.status(200).json({ message: 'User logged in successfully', user, token });

}

module.exports.getUserProfile = async (req, res, next) => {

    res.status(200).json(req.user);

}

module.exports.logoutUser = async (req, res, next) => {

    res.clearCookie('token');

    const token = req.cookies.token ||  req.headers.authorization.split(' ')[1];

    await blacklistTokenModel.create({ token});

    res.status(200).json({ message: 'User logged out successfully' });

}