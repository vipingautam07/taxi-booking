const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');
const blacklistModel = require('../models/blacklist.model');
const captainModel = require('../models/captain.model');

module.exports.authUser = async (req, res, next) => {
    const token = req.cookies.token ||  req.headers.authorization?.split(' ')[1];

    if(!token) {
        return res.status(401).json({ message: 'No token provided, authorization denied' });
    }
    
    const isBlckListed = await blacklistModel.findOne({ token: token });

    if(isBlckListed) {
        return res.status(401).json({ message: 'Token is blacklisted, authorization denied' });
    }

    try{

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded._id);

        req.user = user;
        return next();

    } catch(err) {
        return res.status(401).json({ message: 'Invalid token, authorization denied' });
    }
}

module.exports.authCaptain = async (req, res, next) => {
    const token = req.cookies.token ||  req.headers.authorization?.split(' ')[1];

    if(!token) {
        return res.status(401).json({ message: 'No token provided, authorization denied' });
    }
    
    const isBlckListed = await blacklistModel.findOne({ token: token });

    if(isBlckListed) {
        return res.status(401).json({ message: 'Token is blacklisted, authorization denied' });
    }

    try{

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await captainModel.findById(decoded._id);

        req.user = user;
        return next();

    } catch(err) {
        return res.status(401).json({ message: 'Invalid token, authorization denied' });
    }
}