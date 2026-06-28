import React, { useState } from 'react';
import logo from '../assets/logo.png'; // Adjust the path to the actual location of your logo file
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  User, 
  Globe, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  ExternalLink, 
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  Activity,
  KeyRound,
  FileCheck2
} from 'lucide-react';
import { sound } from '../utils/sound';

export default function AuthScreens() {
  const { 
    login, 
    register, 
    logout,
    resetPassword, 
    sendVerification, 
    refreshVerificationStatus,
    user,
    emailVerified,
    userData
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'verify'>(
    user && !emailVerified ? 'verify' : 'login'
  );

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Password visibility
  const togglePassword = () => {
    sound.playClick();
    setShowPassword(!showPassword);
  };

  // Switch modes
  const handleSwitchMode = (newMode: 'login' | 'register' | 'forgot' | 'verify') => {
    sound.playClick();
    setError('');
    setSuccess('');
    setMode(newMode);
  };

  // Email format validation
  const isValidEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  };

  // Password strength validation
  const validatePassword = (pass: string) => {
    if (pass.length < 8) return "Password must be at least 8 characters long.";
    if (!/[A-Z]/.test(pass)) return "Password must contain at least one uppercase letter.";
    if (!/[a-z]/.test(pass)) return "Password must contain at least one lowercase letter.";
    if (!/[0-9]/.test(pass)) return "Password must contain at least one number.";
    return null;
  };

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Invalid email format.');
      return;
    }

    setLoading(true);
    sound.playClick();

    try {
      await login(email, password);
      // Auth monitoring will handle redirects
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Incorrect email or password.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Invalid email format.');
      } else {
        setError('Login failed: ' + (err.message || 'Unknown error'));
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Register
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password || !confirmPassword || !fullName) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Invalid email format.');
      return;
    }

    const passError = validatePassword(password);
    if (passError) {
      setError(passError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    sound.playClick();

    try {
      await register(email, password, fullName, username);
      setMode('verify');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('This email address is already in use.');
      } else {
        setError(err.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Forgot Password
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Invalid email format.');
      return;
    }

    setLoading(true);
    sound.playClick();

    try {
      await resetPassword(email);
      setSuccess('Password reset link sent! Check your inbox.');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to send password reset email.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Resend Verification
  const handleResendVerification = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    sound.playClick();

    try {
      await sendVerification();
      setSuccess('Verification email resent! Check your inbox.');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to send verification email.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Check Verification Status
  const handleCheckVerification = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    sound.playClick();

    try {
      const verified = await refreshVerificationStatus();
      if (verified) {
        setSuccess('Email verified successfully! Opening terminal...');
        // Refresh page or let onAuthStateChanged reload UI
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setError('Email not verified yet. Please check your spam folder or click Resend.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Verification check failed.');
    } finally {
      setLoading(false);
    }
  };

  // Open webmail helper
  const handleOpenWebmail = () => {
    sound.playClick();
    window.open('https://mail.google.com', '_blank');
  };

  // Main UI Wrapper
  return (
  <div className="min-h-screen text-white flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden">

    {/* Forex Background */}
    <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
    >
        <source src="/videos/forex-bg.mp4" type="video/mp4" />
    </video>

    {/* Dark Overlay */}
    <div className="absolute inset-0 bg-black/75 backdrop-blur-[2px]" />

    {/* Blue Glow */}
    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-blue/10 via-transparent to-orange-accent/10" />
      {/* Decorative Glowing Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-blue/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-accent/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Auth Container Card */}
      <div className="
        w-full
        max-w-md
        backdrop-blur-xl
        bg-black/45
        border
        border-white/10
        rounded-xl
        shadow-2xl
        p-8
        relative
        z-20
        ">        
        {/* Brand Header */}
        <div className="text-center mb-8">

  <div className="inline-flex items-center space-x-3 mb-3">

    <img
              src={logo}
              alt="TradeIQ"
              className="w-8 h-8 object-contain"
            />

    <div className="flex flex-col items-start leading-none">

      <span className="font-display font-black tracking-[0.18em] text-2xl text-white">
        Trade<span className="text-primary-blue">IQ</span>
      </span>

    </div>

  </div>

  <p className="text-sm text-gray-400">
    Trade Smarter. Powered by AI.
  </p>

</div>

        {/* Error/Success Alert Boxes */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-5 p-3 rounded-[3px] bg-red-accent/10 border border-red-accent/25 text-red-accent text-xs flex items-start space-x-2 font-mono"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-5 p-3 rounded-[3px] bg-green-accent/10 border border-green-accent/25 text-green-accent text-xs flex items-start space-x-2 font-mono"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Screen Switcher */}
        {mode === 'login' && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.15 }}
          >
            <h2 className="text-base font-bold text-white mb-6 uppercase tracking-wider font-mono border-b border-border-dark pb-2">
              Welcome Back
            </h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Email Address</label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-bg-dark border border-border-dark text-white rounded-[3px] text-xs font-mono focus:border-primary-blue focus:outline-none transition-all placeholder:text-gray-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Password</label>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('forgot')}
                    className="text-[9px] font-mono text-primary-blue hover:underline uppercase tracking-wider cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3 w-4 h-4 text-gray-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-bg-dark border border-border-dark text-white rounded-[3px] text-xs font-mono focus:border-primary-blue focus:outline-none transition-all placeholder:text-gray-600"
                  />
                  <button
                    type="button"
                    onClick={togglePassword}
                    className="absolute right-3 text-gray-500 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center space-x-2 text-[10px] font-mono text-gray-400 uppercase tracking-wider cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => {
                      sound.playClick();
                      setRememberMe(e.target.checked);
                    }}
                    className="rounded-[1px] bg-bg-dark border-border-dark text-primary-blue focus:ring-0 cursor-pointer"
                  />
                  <span>Keep Session Active</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 bg-primary-blue hover:bg-primary-blue/90 text-white font-mono font-bold uppercase tracking-wider py-3 rounded-[3px] text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg shadow-primary-blue/15 disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-border-dark text-center">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">
                New Operator?{' '}
              </span>
              <button
                onClick={() => handleSwitchMode('register')}
                className="text-[10px] font-mono text-orange-accent font-bold hover:underline uppercase tracking-wider cursor-pointer"
              >
                Create Account
              </button>
            </div>
          </motion.div>
        )}

        {mode === 'register' && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.15 }}
          >
            <h2 className="text-base font-bold text-white mb-6 uppercase tracking-wider font-mono border-b border-border-dark pb-2">
              Create Account
            </h2>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Full Name *</label>
                <div className="relative flex items-center">
                  <User className="absolute left-3 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Calvin Jordan"
                    className="w-full pl-10 pr-4 py-2.5 bg-bg-dark border border-border-dark text-white rounded-[3px] text-xs font-mono focus:border-primary-blue focus:outline-none transition-all placeholder:text-gray-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Username (Optional)</label>
                <div className="relative flex items-center">
                  <Globe className="absolute left-3 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="CalvinFXPro"
                    className="w-full pl-10 pr-4 py-2.5 bg-bg-dark border border-border-dark text-white rounded-[3px] text-xs font-mono focus:border-primary-blue focus:outline-none transition-all placeholder:text-gray-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Email Address *</label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-bg-dark border border-border-dark text-white rounded-[3px] text-xs font-mono focus:border-primary-blue focus:outline-none transition-all placeholder:text-gray-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Password *</label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3 w-4 h-4 text-gray-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 chars, A-Z, a-z, 0-9"
                    className="w-full pl-10 pr-10 py-2.5 bg-bg-dark border border-border-dark text-white rounded-[3px] text-xs font-mono focus:border-primary-blue focus:outline-none transition-all placeholder:text-gray-600"
                  />
                  <button
                    type="button"
                    onClick={togglePassword}
                    className="absolute right-3 text-gray-500 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Confirm Password *</label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3 w-4 h-4 text-gray-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full pl-10 pr-10 py-2.5 bg-bg-dark border border-border-dark text-white rounded-[3px] text-xs font-mono focus:border-primary-blue focus:outline-none transition-all placeholder:text-gray-600"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 bg-orange-accent hover:opacity-90 text-bg-dark font-mono font-black uppercase tracking-wider py-3 rounded-[3px] text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg shadow-orange-accent/15 disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-border-dark text-center">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">
                Already registered?{' '}
              </span>
              <button
                onClick={() => handleSwitchMode('login')}
                className="text-[10px] font-mono text-primary-blue font-bold hover:underline uppercase tracking-wider cursor-pointer"
              >
                Access Session
              </button>
            </div>
          </motion.div>
        )}

        {mode === 'forgot' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.15 }}
          >
            <h2 className="text-base font-bold text-white mb-6 uppercase tracking-wider font-mono border-b border-border-dark pb-2">
              Forgot Password
            </h2>
            <form onSubmit={handleForgotPassword} className="space-y-4">

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Email Address</label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-bg-dark border border-border-dark text-white rounded-[3px] text-xs font-mono focus:border-primary-blue focus:outline-none transition-all placeholder:text-gray-600"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 bg-primary-blue hover:bg-primary-blue/90 text-white font-mono font-bold uppercase tracking-wider py-3 rounded-[3px] text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Send Link</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-border-dark text-center">
              <button
                onClick={() => handleSwitchMode('login')}
                className="text-[10px] font-mono text-gray-400 hover:text-white uppercase tracking-wider cursor-pointer font-bold"
              >
                Back to Authentication
              </button>
            </div>
          </motion.div>
        )}

        {mode === 'verify' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
            className="space-y-5"
          >
            <div className="text-center py-2 space-y-3">
            <div className="w-20 h-20 rounded-full bg-primary-blue/10 border border-primary-blue/30 flex items-center justify-center mx-auto">

              <Mail className="w-10 h-10 text-primary-blue animate-pulse"/>

              </div>
              <div>
                <h2 className="text-base font-bold text-white uppercase tracking-wider font-mono">
                  Verify Credentials
                </h2>
              
              </div>
            </div>

            <p className="text-[11px] font-mono text-gray-400 leading-relaxed uppercase border-t border-b border-border-dark/60 py-3 text-center">
              Check your inbox and verify your email.<br />
              <span className="text-white font-bold block mt-1">{email || user?.email}</span>
            </p>

            <div className="space-y-2.5 pt-2">
              <button
                onClick={handleOpenWebmail}
                className="w-full bg-primary-blue/15 border border-primary-blue/30 hover:border-primary-blue text-primary-blue font-mono font-bold uppercase tracking-wider py-2.5 rounded-[3px] text-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open Gmail Inbox</span>
              </button>

              <button
                onClick={handleCheckVerification}
                disabled={loading}
                className="w-full bg-green-accent text-bg-dark font-mono font-black uppercase tracking-wider py-2.5 rounded-[3px] text-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-lg shadow-green-accent/15"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>Continue</span>
              </button>

              <button
                onClick={handleResendVerification}
                disabled={loading}
                className="w-full bg-transparent hover:bg-bg-dark border border-border-dark text-gray-300 font-mono font-semibold uppercase tracking-wider py-2.5 rounded-[3px] text-[10px] flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Resend Verification Email</span>
              </button>
            </div>

            <div className="pt-4 border-t border-border-dark text-center">
              <button
                onClick={async () => {
                  sound.playClick();
                  await logout();
                }}
                className="text-[10px] font-mono text-gray-500 hover:text-white uppercase tracking-wider cursor-pointer"
              >
                Log Out / Switch Account
              </button>
            </div>
          </motion.div>
        )}

      </div>

      {/* Trust & Safe badge */}
      <div className="mt-8 flex items-center space-x-2 text-[9px] font-mono text-gray-500 uppercase tracking-widest relative z-10">
        <ShieldCheck className="w-4 h-4 text-primary-blue" />
        <span>Protected by Bank-Level Security</span>
      </div>
    </div>
  );
}
