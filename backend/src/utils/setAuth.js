
const setAuthCookies = (res, accessToken, refreshToken) => {
    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        // secure: process.env.NODE_ENV === "production",
        // sameSite: "Strict",
        secure : true,
        sameSite : 'none',
        maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        // secure: process.env.NODE_ENV === "production",
        // sameSite: "Strict",
        secure : true,
        sameSite : 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
};

export default setAuthCookies;