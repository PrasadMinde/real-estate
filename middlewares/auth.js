const jwt = require("jsonwebtoken");

exports.protect = (req, res, next) => {
    try {
        let token;

        if(
            req.headers.authorizaton &&
            req.headers.authorizaton.startsWith("Bearer")
        )
        {
            token = req.headers.authorizaton.split(' ')[1];
        }

        if(!token)
        {
            return res.status(401).json({
                success: false,
                message: "Not authorized, token missing"
            });
        }

        //VERIFY TOKEN
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // ATTACH USER INFO TO REQUEST
        req.user = decoded;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Not authorized, token invalid or expired"
        })
    }
}