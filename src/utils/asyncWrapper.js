const asyncWrapper = (fn) => {
    return async (req, res, next) => {
        try {
            await fn(req, res, next);
        } catch (error) {
            console.error(error); // לוג לשרת
            res.status(500).json({ error: "Internal Server Error" });
        }
    };
};
module.exports = asyncWrapper;