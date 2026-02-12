// Export all auth controllers from one place
export { register } from './controllers/auth.register.controller.js';
export { login } from './controllers/auth.login.controller.js';
export { refreshToken, logout } from './controllers/auth.token.controller.js';
export { forgotPasswordCtrl as forgotPassword, resetPasswordCtrl as resetPassword } from './controllers/auth.password.controller.js';
export { getProfile, updateProfile, changePassword } from './controllers/auth.profile.controller.js';