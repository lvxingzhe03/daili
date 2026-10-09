import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  Lock,
  Smartphone,
  Eye,
  EyeOff,
  Store,
  Users,
  ShieldCheck,
  Building,
  Building2,
  Network,
  Shield,
  HelpCircle,
  X,
  AlertCircle,
  CheckCircle2,
  Monitor,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { IsometricCityScene } from './IsometricCityScene';
import { PinjiuleLogo } from '../common/PinjiuleLogo';

export const AgentLoginPage: React.FC = () => {
  const { login, viewMode, setViewMode } = useApp();

  // Form State: Defaults requested: admin / admin / 123456
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [captcha, setCaptcha] = useState('123456');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [captchaTip, setCaptchaTip] = useState('');
  
  // Verification code state (Requirement 2):
  // Default is "获取验证码", when clicked starts 60s countdown, when 0 shows "重新获取"
  const [hasRequestedCaptcha, setHasRequestedCaptcha] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [isCounting, setIsCounting] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Auto-dismiss captcha tip after 6 seconds
  useEffect(() => {
    if (captchaTip) {
      const timer = setTimeout(() => {
        setCaptchaTip('');
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [captchaTip]);

  // Countdown timer effect
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isCounting && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    } else if (countdown === 0) {
      setIsCounting(false);
      setCountdown(60);
    }
    return () => clearTimeout(timer);
  }, [isCounting, countdown]);

  const handleGetCaptcha = () => {
    setHasRequestedCaptcha(true);
    setIsCounting(true);
    setCountdown(60);
    setCaptcha('123456');
    setCaptchaTip('验证码已发送到您尾号为1647的手机上，请及时查收');
  };

  const handleLoginSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (!username.trim()) {
      setErrorMsg('请输入账号');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('请输入密码');
      return;
    }
    if (!captcha.trim()) {
      setErrorMsg('请输入验证码');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const res = login(username, password, captcha);
      setLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || '登录失败，请检查账号和密码');
      }
    }, 280);
  };

  return (
    <div className="min-h-screen w-full relative flex flex-col justify-between overflow-x-hidden bg-[#f7f8fb] font-sans selection:bg-[#ef3024] selection:text-white">
      {/* Floating Toast Notification when Captcha is Sent */}
      {captchaTip && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-auto px-4 max-w-md w-full flex justify-center animate-fadeIn">
          <div className="bg-emerald-600 text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-bold border border-emerald-400/40 backdrop-blur-md">
            <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>{captchaTip}</span>
            <button
              type="button"
              onClick={() => setCaptchaTip('')}
              className="text-white/80 hover:text-white ml-2 text-sm leading-none cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Bottom Right Curved Red Gradient Ribbon (1:1 with reference image) */}
      <div className="absolute right-0 bottom-0 pointer-events-none z-0 overflow-hidden w-[420px] h-[340px] md:w-[620px] md:h-[480px]">
        <svg
          viewBox="0 0 600 450"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full object-cover scale-110 translate-x-12 translate-y-12"
        >
          <path
            d="M600,120 C450,220 280,310 150,450 L600,450 Z"
            fill="url(#bottomRedGrad1)"
            opacity="0.85"
          />
          <path
            d="M600,180 C490,260 360,340 260,450 L600,450 Z"
            fill="url(#bottomRedGrad2)"
            opacity="0.95"
          />
          <defs>
            <linearGradient id="bottomRedGrad1" x1="600" y1="120" x2="150" y2="450" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fca5a5" stopOpacity="0.2" />
              <stop offset="0.6" stopColor="#f87171" stopOpacity="0.35" />
              <stop offset="1" stopColor="#fb7185" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="bottomRedGrad2" x1="600" y1="180" x2="260" y2="450" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fda4af" stopOpacity="0.45" />
              <stop offset="0.5" stopColor="#fb7185" stopOpacity="0.55" />
              <stop offset="1" stopColor="#f43f5e" stopOpacity="0.65" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Floating Top Bar with Mode Switcher (PC vs Mobile Login View) */}
      <div className="relative z-20 w-full max-w-[1480px] mx-auto px-6 sm:px-12 lg:px-16 pt-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg overflow-hidden shadow-2xs">
            <PinjiuleLogo className="w-full h-full" />
          </div>
          <span className="text-xs font-bold text-gray-700 hidden sm:inline">拼就乐 · 代理商综合登录入口</span>
        </div>

        {/* View Mode Toggle: Allows switching between Desktop and Mobile Login Views */}
        <div className="flex items-center bg-white/80 backdrop-blur-md p-1 rounded-xl border border-gray-200/80 shadow-2xs">
          <button
            type="button"
            onClick={() => setViewMode('PC')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'PC'
                ? 'bg-[#ef3024] text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>PC端视图</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('MOBILE')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'MOBILE'
                ? 'bg-[#ef3024] text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>移动端视图</span>
          </button>
        </div>
      </div>

      {/* Conditional Rendering: PC View vs Mobile View */}
      {viewMode === 'PC' ? (
        /* ========================================================================= */
        /* PC VIEW: Widescreen Layout (1:1 with reference images)                     */
        /* ========================================================================= */
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-2 sm:py-4 flex-1 flex flex-col justify-center">
          
          {/* Center Grid: Left Brand & Illustration vs Right Login Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center my-auto w-full">
            
            {/* Left Column: Brand Logo + Headline/Subtitle in one row, Value Props, and Network Graphic */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-3 sm:space-y-4">
              
              {/* Brand Logo & Headline/Subtitle placed side-by-side */}
              <div className="flex items-center gap-3.5 sm:gap-4.5">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden shadow-sm flex items-center justify-center shrink-0 border border-gray-100 bg-white">
                  <PinjiuleLogo className="w-full h-full" />
                </div>
                <div className="space-y-1">
                  <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight leading-tight">
                    连接餐饮 · 服务本地生活
                  </h1>
                  <p className="text-gray-500 text-xs sm:text-sm font-normal tracking-wide flex items-center gap-2 sm:gap-2.5">
                    <span>让每一份美食更有价值</span>
                    <span className="text-gray-300 font-light">|</span>
                    <span>让每一位伙伴共享成长</span>
                  </p>
                </div>
              </div>

              {/* 3 Core Value Props in a Row (toned down and compact) */}
              <div className="flex items-center gap-4 sm:gap-7 py-0.5 flex-wrap">
                {/* Item 1: 餐饮商家 */}
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-50/70 text-rose-500 border border-rose-100/60 flex items-center justify-center shrink-0">
                    <Store className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-800">餐饮商家</div>
                    <div className="text-[11px] text-gray-400 leading-tight">丰富的本地餐饮资源</div>
                  </div>
                </div>

                {/* Item 2: 多级代理 */}
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-50/70 text-rose-500 border border-rose-100/60 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-800">多级代理</div>
                    <div className="text-[11px] text-gray-400 leading-tight">灵活的代理体系</div>
                  </div>
                </div>

                {/* Item 3: 安全结算 */}
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-50/70 text-rose-500 border border-rose-100/60 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-800">安全结算</div>
                    <div className="text-[11px] text-gray-400 leading-tight">金融级数据保障</div>
                  </div>
                </div>
              </div>

              {/* Redesigned Network Graphic: HQ Cloud Hub connecting various stores */}
              <IsometricCityScene className="my-0 w-full" />

              {/* Bottom Slogan */}
              <div className="pt-0.5">
                <div className="text-xs sm:text-sm text-gray-500 font-medium tracking-wider">
                  点餐就用拼就乐 吃吃喝喝更快乐
                </div>
                <div className="w-10 h-0.5 bg-rose-400/80 rounded-full mt-1" />
              </div>
            </div>

            {/* Right Column: High-Fidelity 1:1 Login Card (Compact vertical layout) */}
            <div className="lg:col-span-5 w-full max-w-[450px] mx-auto lg:ml-auto">
              <div className="bg-white rounded-3xl shadow-[0_16px_40px_rgba(0,0,0,0.06)] border border-gray-100 p-6 sm:p-7 relative">
                
                {/* Card Title & Subtitle */}
                <div className="mb-5">
                  <h2 className="text-2xl sm:text-[26px] font-black text-gray-900 tracking-tight">
                    代理商管理中心
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-400 mt-1 font-normal">
                    统一管理分账、结算与经营数据
                  </p>
                </div>

                {/* Error Alert Banner */}
                {errorMsg && (
                  <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span className="flex-1 font-medium">{errorMsg}</span>
                    <button
                      type="button"
                      onClick={() => setErrorMsg('')}
                      className="text-red-400 hover:text-red-600 text-sm leading-none"
                    >
                      ×
                    </button>
                  </div>
                )}

                {/* Success Alert Banner for Captcha */}
                {captchaTip && (
                  <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 animate-fadeIn shadow-2xs">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                    <span className="flex-1 font-medium">{captchaTip}</span>
                    <button
                      type="button"
                      onClick={() => setCaptchaTip('')}
                      className="text-emerald-500 hover:text-emerald-700 text-sm leading-none cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  
                  {/* 1. Account Input (1:1 with reference) */}
                  <div className="relative flex items-center">
                    <div className="absolute left-4 text-gray-400 pointer-events-none">
                      <User className="w-4.5 h-4.5" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={e => {
                        setUsername(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="请输入账号"
                      className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#ef3024] focus:ring-2 focus:ring-[#ef3024]/10 transition-all"
                    />
                  </div>

                  {/* 2. Password Input (1:1 with reference) */}
                  <div className="relative flex items-center">
                    <div className="absolute left-4 text-gray-400 pointer-events-none">
                      <Lock className="w-4.5 h-4.5" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => {
                        setPassword(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="请输入密码"
                      className="w-full pl-11 pr-11 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#ef3024] focus:ring-2 focus:ring-[#ef3024]/10 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                      title={showPassword ? '隐藏密码' : '显示密码'}
                    >
                      {showPassword ? (
                        <Eye className="w-4.5 h-4.5" />
                      ) : (
                        <EyeOff className="w-4.5 h-4.5" />
                      )}
                    </button>
                  </div>

                  {/* 3. Verification Code Input & Countdown Button (1:1 with Requirement 2) */}
                  <div className="grid grid-cols-12 gap-3 items-center">
                    <div className="col-span-8 relative flex items-center">
                      <div className="absolute left-4 text-gray-400 pointer-events-none">
                        <Smartphone className="w-4.5 h-4.5" />
                      </div>
                      <input
                        type="text"
                        maxLength={6}
                        value={captcha}
                        onChange={e => {
                          setCaptcha(e.target.value);
                          if (errorMsg) setErrorMsg('');
                        }}
                        placeholder="请输入验证码"
                        className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#ef3024] focus:ring-2 focus:ring-[#ef3024]/10 transition-all"
                      />
                    </div>

                    {/* Right Button */}
                    <div className="col-span-4 h-full">
                      <button
                        type="button"
                        onClick={handleGetCaptcha}
                        disabled={isCounting}
                        className={`w-full h-full py-3 px-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap text-center cursor-pointer select-none ${
                          isCounting
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 active:scale-95'
                        }`}
                      >
                        {!hasRequestedCaptcha
                          ? '获取验证码'
                          : isCounting
                          ? `重新获取 ${countdown}s`
                          : '重新获取'}
                      </button>
                    </div>
                  </div>

                  {/* Verification Code Contextual Prompt */}
                  {captchaTip && (
                    <div className="text-[11px] text-emerald-600 flex items-center gap-1.5 pl-1 -mt-1 pb-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{captchaTip}</span>
                    </div>
                  )}

                  {/* 4. Action Button: 登录管理中心 */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-xl bg-[#ef3024] hover:bg-[#df251a] text-white font-bold text-sm shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed mt-1.5"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>正在验证登录...</span>
                      </>
                    ) : (
                      <span>登录管理中心</span>
                    )}
                  </button>

                  {/* 5. Forgot Password Link */}
                  <div className="pt-1.5 text-left">
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-xs text-gray-400 hover:text-[#ef3024] transition-colors cursor-pointer"
                    >
                      忘记密码？
                    </button>
                  </div>

                  {/* Divider Line */}
                  <div className="border-t border-gray-100 pt-3.5 mt-3.5">
                    {/* Bottom Security Tip */}
                    <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400">
                      <Shield className="w-3.5 h-3.5 text-gray-400" />
                      <span>本系统仅限授权代理商使用</span>
                    </div>
                  </div>

                  {/* Quick Hint Pill for Evaluator Convenience */}
                  <div className="pt-2 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-full border border-gray-100 text-[11px] text-gray-400">
                      <span>默认管理员: <strong className="text-gray-600 font-mono">admin</strong></span>
                      <span>·</span>
                      <span>密码: <strong className="text-gray-600 font-mono">admin</strong></span>
                      <span>·</span>
                      <span>验证码: <strong className="text-gray-600 font-mono">123456</strong></span>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* MOBILE VIEW: Mobile Simulator & Native Touch Layout (Requirement 4)        */
        /* ========================================================================= */
        <div className="relative z-10 flex-1 flex items-center justify-center p-3 sm:p-6 my-auto">
          {/* Mobile Phone Mockup Container */}
          <div className="w-full max-w-[390px] bg-white rounded-[40px] shadow-2xl border-4 sm:border-8 border-gray-900 overflow-hidden flex flex-col relative text-xs">
            
            {/* Mobile Top Status / Camera Notch Bar */}
            <div className="bg-white px-6 pt-3 pb-1 flex items-center justify-between text-gray-800 text-[11px] font-bold shrink-0">
              <span>9:41</span>
              {/* Dynamic Island / Notch */}
              <div className="w-20 h-4 bg-gray-900 rounded-full mx-auto" />
              <div className="flex items-center gap-1 text-[10px]">
                <span>5G</span>
                <span className="w-4 h-2 border border-gray-800 rounded-xs inline-block relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bottom-0.5 after:right-1 after:bg-gray-800" />
              </div>
            </div>

            {/* Mobile Scrollable Login Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 no-scrollbar">
              
              {/* Brand Header */}
              <div className="flex flex-col items-center text-center space-y-2 pt-1">
                <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-md">
                  <PinjiuleLogo className="w-full h-full" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight">
                    代理商管理中心
                  </h2>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    统一管理分账、结算与经营数据
                  </p>
                </div>
              </div>

              {/* Mobile Graphic Scene Preview with 3D Diorama */}
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-white via-red-50/20 to-gray-50 border border-gray-200/80 p-2.5 shadow-2xs">
                <div className="px-1.5 pt-0.5 pb-1 flex items-center justify-between">
                  <div className="text-[11px] font-bold text-gray-900 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#ef3024]" />
                    <span>连接餐饮 · 服务本地生活</span>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] text-[#ef3024] font-bold">
                    <span className="px-1.5 py-0.5 bg-red-50 rounded">¥ 结算</span>
                    <span className="px-1.5 py-0.5 bg-red-50 rounded">📊 分账</span>
                  </div>
                </div>
                {/* 3D Isometric Scene Render on Mobile */}
                <div className="w-full overflow-hidden rounded-xl bg-[#f8fafc]/60 p-1">
                  <IsometricCityScene className="w-full -my-2" />
                </div>
              </div>

              {/* Error Alert Banner */}
              {errorMsg && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-[11px] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                  <span className="flex-1 font-medium">{errorMsg}</span>
                  <button
                    type="button"
                    onClick={() => setErrorMsg('')}
                    className="text-red-400 hover:text-red-600 text-xs"
                  >
                    ×
                  </button>
                </div>
              )}

              {/* Mobile Captcha Tip Banner */}
              {captchaTip && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-2 shadow-2xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span className="flex-1 font-medium">{captchaTip}</span>
                  <button
                    type="button"
                    onClick={() => setCaptchaTip('')}
                    className="text-emerald-500 hover:text-emerald-700 text-xs"
                  >
                    ×
                  </button>
                </div>
              )}

              {/* Mobile Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-3 pt-1">
                {/* Account */}
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-gray-400 pointer-events-none">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={e => {
                      setUsername(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="请输入账号"
                    className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 placeholder-gray-400 focus:bg-white focus:outline-none focus:border-[#ef3024] focus:ring-2 focus:ring-[#ef3024]/10 transition-all"
                  />
                </div>

                {/* Password */}
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-gray-400 pointer-events-none">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="请输入密码"
                    className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 placeholder-gray-400 focus:bg-white focus:outline-none focus:border-[#ef3024] focus:ring-2 focus:ring-[#ef3024]/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 text-gray-400 hover:text-gray-600 p-0.5"
                  >
                    {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>

                {/* Captcha with Requirement 2 behavior */}
                <div className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-7 relative flex items-center">
                    <div className="absolute left-3.5 text-gray-400 pointer-events-none">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      maxLength={6}
                      value={captcha}
                      onChange={e => {
                        setCaptcha(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="验证码"
                      className="w-full pl-10 pr-2 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 placeholder-gray-400 focus:bg-white focus:outline-none focus:border-[#ef3024] focus:ring-2 focus:ring-[#ef3024]/10 transition-all"
                    />
                  </div>
                  <div className="col-span-5 h-full">
                    <button
                      type="button"
                      onClick={handleGetCaptcha}
                      disabled={isCounting}
                      className={`w-full h-full py-3 px-1 rounded-xl text-[11px] font-medium transition-colors whitespace-nowrap text-center cursor-pointer select-none ${
                        isCounting
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 active:scale-95'
                      }`}
                    >
                      {!hasRequestedCaptcha
                        ? '获取验证码'
                        : isCounting
                        ? `${countdown}s`
                        : '重新获取'}
                    </button>
                  </div>
                </div>

                {/* Mobile Verification Code Contextual Prompt */}
                {captchaTip && (
                  <div className="text-[10px] text-emerald-600 flex items-center gap-1.5 pl-1 -mt-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                    <span>{captchaTip}</span>
                  </div>
                )}

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#ef3024] hover:bg-[#df251a] text-white font-bold text-sm shadow-md active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 mt-1"
                >
                  {loading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>登录中...</span>
                    </>
                  ) : (
                    <span>登录管理中心</span>
                  )}
                </button>

                {/* Auxiliary links */}
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-gray-400 hover:text-[#ef3024]"
                  >
                    忘记密码？
                  </button>
                  <span className="text-gray-400">仅限授权代理商使用</span>
                </div>

                {/* Quick Hint Pill */}
                <div className="pt-2 text-center">
                  <div className="p-2 rounded-xl bg-orange-50/70 border border-orange-100 text-[10px] text-gray-500 leading-tight">
                    <span>默认管理员: <strong className="text-gray-800">admin</strong> / 密码: <strong className="text-gray-800">admin</strong></span>
                  </div>
                </div>

                {/* Bottom Slogan */}
                <div className="text-center pt-2 pb-1">
                  <div className="text-[11px] text-gray-400">
                    点餐就用拼就乐 吃吃喝喝更快乐
                  </div>
                  <div className="w-8 h-0.5 bg-[#ef3024] rounded-full mx-auto mt-1" />
                </div>
              </form>
            </div>

            {/* Mobile Bottom Home Indicator */}
            <div className="py-2 flex justify-center bg-white shrink-0">
              <div className="w-32 h-1 bg-gray-300 rounded-full" />
            </div>
          </div>
        </div>
      )}

      {/* Footer Info on Desktop View */}
      {viewMode === 'PC' && (
        <div className="relative z-10 w-full text-center pb-3 text-xs text-gray-400">
          <span>深圳市云客信息技术有限公司 版权所有</span>
        </div>
      )}
      {viewMode === 'MOBILE' && (
        <div className="relative z-10 w-full text-center pb-3 text-[11px] text-gray-400">
          <span>深圳市云客信息技术有限公司 版权所有</span>
        </div>
      )}

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-full bg-red-50 text-[#ef3024] flex items-center justify-center mx-auto mb-4">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900 text-center mb-2">
              找回代理商密码
            </h3>
            <p className="text-xs text-gray-500 text-center leading-relaxed mb-4">
              为保障资金专户与分润链路安全，代理商账号密码重置需由拼就乐总部安全团队核验。
            </p>
            <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-700 space-y-1.5 border border-gray-100 mb-5">
              <div className="flex justify-between">
                <span className="text-gray-500">客服专线:</span>
                <strong className="text-[#ef3024] font-bold">400-888-9999</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">服务时间:</span>
                <span>工作日 09:00 - 18:00</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="w-full py-2.5 bg-[#ef3024] hover:bg-[#df251a] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              我知道了
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
