export const getLoggedInUser = () => {
  try {
    const token = localStorage.getItem('User_token');
    if (!token) return null;
    
    // Decode the token (JWT is in format: header.payload.signature)
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64));
    
    return {
      userId: payload.id || payload.userId,
      role: payload.role,
      exp: payload.exp
    };
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

export const isTokenValid = () => {
  try {
    const user = getLoggedInUser();
    if (!user) return false;
    
    // Check if token is expired
    const currentTime = Math.floor(Date.now() / 1000);
    return user.exp > currentTime;
  } catch (error) {
    return false;
  }
};