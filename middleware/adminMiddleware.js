// middleware/admin.js

const admin = (req, res, next) => {
    console.log('🔍 Admin Check - User:', req.user?.email);
    console.log('🔍 Admin Check - Role:', req.user?.role);
    
    if (req.user && req.user.role === 'admin') {
        console.log('✅ Admin access GRANTED');
        next();
    } else {
        console.log('❌ Admin access DENIED');
        res.status(403);
        throw new Error('Not authorized as an admin');
    }
};

module.exports = admin;