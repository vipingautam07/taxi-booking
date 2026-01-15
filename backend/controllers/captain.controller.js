const captainModel = require('../models/captain.model')
const blacklistTokenModel = require('../models/blacklist.model');

const captainService = require('../services/captain.service');
const { validationResult } = require('express-validator');

module.exports.registerCaptain = async (req, res, next) => {
    const errors = validationResult(req);

    if(!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { fullname, email, password, vehicle } = req.body;

    const isCaptainExist = await captainModel.findOne({ email });

    if(isCaptainExist) {
        return res.status(409).json({ message: 'Captain with this email already exists' });
    }

    const hashedPassword = await captainModel.hashedPassword(password);

    const captain = await captainService.registerCaptain({ 
        firstname: fullname.firstname, 
        lastname: fullname.lastname,
        email,
        password: hashedPassword,
        color: vehicle.color,
        plate: vehicle.plate,
        capacity: vehicle.capacity,
        vehicleType: vehicle.vehicleType
    });

    const token = await captain.generateAuthToken();

    res.status(201).json({ message: 'Captain registered successfully', captain, token });

};

module.exports.loginCaptain = async (req, res, next) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const captain = await captainModel.findOne ({ email }).select('+password');

    if(!captain) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }   

    const isMatch = await captain.comparePassword(password);

    if(!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = await captain.generateAuthToken();
    
    res.cookie('token', token);

    res.status(200).json({ message: 'captain logged in successfully', captain, token });
}

module.exports.getCaptainProfile = async (req, res, next) => {

    res.status(200).json(req.user);

}

module.exports.logoutCaptain = async (req, res, next) => {

    res.clearCookie('token');

    const token = req.cookies.token ||  req.headers.authorization.split(' ')[1];

    await blacklistTokenModel.create({ token});

    res.status(200).json({ message: 'Captain logged out successfully' });

}