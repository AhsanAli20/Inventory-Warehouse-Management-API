// middleware/validationMiddleware.js

const validationMiddleware = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body, {
        abortEarly: false, // Saare errors dikhayein, sirf pehla nahi
    });

    if (error) {
        // Validation fail hone par 400 Bad Request status code
        res.status(400); 
        
        // Errors ko readable format mein map karna
        const details = error.details.map(d => d.message.replace(/['"]/g, ''));
        
        // Error throw karna taaki woh general error handler mein jaye
        const validationError = new Error(`Validation failed: ${details.join(', ')}`);
        next(validationError);

    } else {
        next();
    }
};

module.exports = validationMiddleware;