import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, StoreMerchant, YinshengStatus, YinshengOnboardingData } from '../../types';
import {
  X,
  CreditCard,
  Building,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  FileText,
  FileCheck,
  ExternalLink,
  Sliders,
  Check,
  Zap,
  Lock,
  ArrowRight,
  ArrowLeft,
  Upload,
  Camera,
  User,
  Phone,
  Mail,
  Store,
  Sparkles,
  ChevronRight,
  Eye,
  RefreshCw
} from 'lucide-react';

interface YinshengOnboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent?: UserAccount | null;
  store?: StoreMerchant | null;
  onOpenSplitRules?: (agent: UserAccount) => void;
}

type TaskKey = 'custInfo' | 'crpInfo' | 'busInfo' | 'stlAccInfo' | 'photos';

export const YinshengOnboardModal: React.FC<YinshengOnboardModalProps> = ({
  isOpen,
  onClose,
  agent,
  store,
  onOpenSplitRules,
}) => {
  const { updateYinshengStatus, updateStoreYinshengStatus, viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';

  // Active view: null means Main Task Dashboard; non-null means inside that task's subform
  const [activeTask, setActiveTask] = useState<TaskKey | null>(null);

  // Form states matching uploaded HTML fields:
  // 1. custInfo (商户基本信息)
  const [mercType, setMercType] = useState<'4' | '3' | '2'>('4'); // 4: 企业, 3: 个体, 2: 小微
  const [mercName, setMercName] = useState('');
  const [mercShortName, setMercShortName] = useState('');
  const [mccCd, setMccCd] = useState('5812'); // 5812 餐饮类
  const [contactMail, setContactMail] = useState('');
  const [cusMgrNm, setCusMgrNm] = useState('拼就乐总运营中心');

  // 2. crpInfo (法人/经营者信息)
  const [idFrontUrl, setIdFrontUrl] = useState('');
  const [idBackUrl, setIdBackUrl] = useState('');
  const [crpNm, setCrpNm] = useState('');
  const [crpCertNo, setCrpCertNo] = useState('');
  const [certExpire, setCertExpire] = useState('20381231');
  const [crpPhone, setCrpPhone] = useState('');

  // 3. busInfo (营业执照信息)
  const [busLicUrl, setBusLicUrl] = useState('');
  const [busLicNo, setBusLicNo] = useState('');
  const [busAddr, setBusAddr] = useState('');
  const [busExpire, setBusExpire] = useState('29991231');

  // 4. stlAccInfo (结算账户信息)
  const [settleType, setSettleType] = useState<'public' | 'private_crp' | 'private_noncrp'>('public');
  const [stlAccNo, setStlAccNo] = useState('');
  const [stlAccNm, setStlAccNm] = useState('');
  const [bankName, setBankName] = useState('招商银行股份有限公司深圳高新园支行');
  const [publicLicenseUrl, setPublicLicenseUrl] = useState('');
  const [cardFrontUrl, setCardFrontUrl] = useState('');
  const [cardBackUrl, setCardBackUrl] = useState('');
  const [authIdFrontUrl, setAuthIdFrontUrl] = useState('');
  const [authIdBackUrl, setAuthIdBackUrl] = useState('');
  const [authLetterUrl, setAuthLetterUrl] = useState('');
  const [crpHoldAuthUrl, setCrpHoldAuthUrl] = useState('');

  // 5. photos (门店照片)
  const [doorPhotoUrl, setDoorPhotoUrl] = useState('');
  const [interiorPhotoUrl, setInteriorPhotoUrl] = useState('');
  const [cashierPhotoUrl, setCashierPhotoUrl] = useState('');

  // UI status feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  const [showFullDetailsWhenPassed, setShowFullDetailsWhenPassed] = useState(false);

  // Initialize data from target entity
  useEffect(() => {
    if (!isOpen) {
      setActiveTask(null);
      setActionSuccessMsg('');
      setShowFullDetailsWhenPassed(false);
      return;
    }
    setShowFullDetailsWhenPassed(false);

    if (store) {
      // Initialize from StoreMerchant
      setMercType(store.merchantType === '企业商户' ? '4' : store.merchantType === '个体工商户' ? '3' : '2');
      setMercName(store.merchantName || store.storeName);
      setMercShortName(store.storeName);
      setMccCd('5812');
      setContactMail(`store_${store.id.slice(-4)}@pinjiule.com`);
      setCusMgrNm(store.level1AgentName || '拼就乐渠道运营部');

      // License - 营业执照信息 (默认已完成)
      setBusLicNo(store.licenseNumber || `91440300MA5K${store.id.slice(-4)}88X`);
      setBusAddr(`${store.region} · ${store.address}`);
      setBusExpire('20391231');
      setBusLicUrl(store.licenseImageUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80');

      if (store.yinshengStatus === 'PASSED') {
        // Legal person
        setCrpNm(store.legalPerson || store.contactName);
        setCrpPhone(store.phone);
        setCrpCertNo(`4403011988${store.phone.slice(-6)}`);
        setCertExpire('20361231');
        setIdFrontUrl(store.idCardFrontUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80');
        setIdBackUrl(store.idCardBackUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80');

        // Settlement
        if (store.settlementType === '对公银行账户') {
          setSettleType('public');
          setStlAccNm(store.merchantName || store.storeName);
        } else {
          setSettleType('private_crp');
          setStlAccNm(store.legalPerson || store.contactName);
        }
        setStlAccNo(store.settlementAccount || `621483${store.phone.slice(-10)}`);
        setBankName(store.bankBranch || '中国工商银行深圳大冲支行');
        setPublicLicenseUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80');
        setCardFrontUrl('https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&fit=crop&q=80');
        setCardBackUrl('https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&fit=crop&q=80');

        // Photos
        setDoorPhotoUrl(store.storeFrontImageUrl || 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=600&auto=format&fit=crop&q=80');
        setInteriorPhotoUrl(store.indoorImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80');
        setCashierPhotoUrl(store.cashierImageUrl || 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=600&auto=format&fit=crop&q=80');
      } else {
        // 未开通时：默认进度40%，法人信息/结算账户/门店照片为待填写
        setCrpNm('');
        setCrpPhone('');
        setCrpCertNo('');
        setCertExpire('20361231');
        setIdFrontUrl('');
        setIdBackUrl('');

        setSettleType('public');
        setStlAccNm('');
        setStlAccNo('');
        setBankName('');
        setPublicLicenseUrl('');
        setCardFrontUrl('');
        setCardBackUrl('');

        setDoorPhotoUrl('');
        setInteriorPhotoUrl('');
        setCashierPhotoUrl('');
      }

    } else if (agent) {
      // Initialize from UserAccount
      setMercType(agent.role === 'LEVEL_1' ? '4' : '3');
      setMercName(agent.name);
      setMercShortName(agent.name.replace(/\(.*\)/, '').trim());
      setMccCd('5812');
      setContactMail(`agent_${agent.id.slice(-4)}@pinjiule.com`);
      setCusMgrNm('拼就乐总部渠道风控部');

      // License: 营业执照信息 (默认已完成)
      setBusLicNo(`91440300MA5H${agent.phone.slice(-6)}88M`);
      setBusAddr(`${agent.region} · 高新南九道科技生态园10栋B座1208室`);
      setBusExpire('20391231');
      setBusLicUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80');

      if (agent.yinshengStatus === 'PASSED') {
        // Legal person
        const derivedLegal = agent.name.replace(/\(.*\)/, '').replace(/有限公司|运营中心|服务部|分部/, '').trim();
        setCrpNm(derivedLegal || '李华');
        setCrpPhone(agent.phone);
        setCrpCertNo(`4403011985${agent.phone.slice(-6)}`);
        setCertExpire('20381020');
        setIdFrontUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80');
        setIdBackUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80');

        // Settlement
        setSettleType('public');
        setStlAccNm(agent.name);
        setStlAccNo(`621483${agent.phone.slice(-10)}`);
        setBankName('招商银行股份有限公司深圳高新园支行');
        setPublicLicenseUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80');
        setCardFrontUrl('https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&fit=crop&q=80');
        setCardBackUrl('https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&fit=crop&q=80');

        // Photos
        setDoorPhotoUrl('https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=600&auto=format&fit=crop&q=80');
        setInteriorPhotoUrl('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80');
        setCashierPhotoUrl('https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=600&auto=format&fit=crop&q=80');
      } else {
        // 未开通时：默认进度40% (商户基本信息/营业执照信息已完成，其他为“待填写”)
        setCrpNm('');
        setCrpPhone('');
        setCrpCertNo('');
        setCertExpire('20381020');
        setIdFrontUrl('');
        setIdBackUrl('');

        setSettleType('public');
        setStlAccNm('');
        setStlAccNo('');
        setBankName('');
        setPublicLicenseUrl('');
        setCardFrontUrl('');
        setCardBackUrl('');

        setDoorPhotoUrl('');
        setInteriorPhotoUrl('');
        setCashierPhotoUrl('');
      }
    }
  }, [isOpen, agent, store]);

  if (!isOpen || (!agent && !store)) return null;

  const currentStatus: YinshengStatus = (store ? store.yinshengStatus : agent?.yinshengStatus) || 'NOT_SUBMITTED';
  const currentMerchantNo = (store ? store.yinshengMerchantNo : agent?.yinshengMerchantNo);

  // Synchronize settlement account name when settleType or entity names change
  const handleSettleTypeChange = (type: 'public' | 'private_crp' | 'private_noncrp') => {
    setSettleType(type);
    if (type === 'public') {
      setStlAccNm(mercName);
    } else if (type === 'private_crp') {
      setStlAccNm(crpNm);
    }
  };

  // Completion calculation for each of the 5 modules
  const isCustInfoComplete = Boolean(mercType && mercName && mercShortName && mccCd && contactMail);
  const isCrpInfoComplete = Boolean(crpNm && crpCertNo && certExpire && crpPhone);
  const isBusInfoComplete = mercType === '2' ? true : Boolean(busLicNo && busAddr && busExpire);
  const isStlAccInfoComplete = Boolean(settleType && stlAccNo && stlAccNm && bankName);
  const isPhotosComplete = Boolean(doorPhotoUrl && interiorPhotoUrl && cashierPhotoUrl);

  const completedCount = [
    isCustInfoComplete,
    isCrpInfoComplete,
    isBusInfoComplete,
    isStlAccInfoComplete,
    isPhotosComplete,
  ].filter(Boolean).length;

  const totalProgress = Math.round((completedCount / 5) * 100);

  // OCR Simulation helpers
  const handleOcrCrp = () => {
    setIdFrontUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80');
    setIdBackUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80');
    setCrpNm(store?.legalPerson || agent?.name.replace(/\(.*\)/, '').trim() || '李明');
    setCrpCertNo('440301199008182914');
    setCertExpire('20380818');
    setActionSuccessMsg('已模拟身份证双面智能OCR识别，自动填入法人姓名及身份证号！');
    setTimeout(() => setActionSuccessMsg(''), 3000);
  };

  const handleOcrBus = () => {
    setBusLicUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80');
    setBusLicNo('91440300MA5K92817X');
    setBusAddr('广东省深圳市南山区粤海街道高新南一道008号');
    setBusExpire('29991231');
    setActionSuccessMsg('已模拟营业执照智能OCR识别，统一社会信用代码已填入！');
    setTimeout(() => setActionSuccessMsg(''), 3000);
  };

  // Submit / Approval handlers
  const handleSaveAndApply = (targetStatus: YinshengStatus) => {
    setIsSubmitting(true);
    const generatedNo = targetStatus === 'PASSED'
      ? (currentMerchantNo || `YS${Date.now().toString().slice(-10)}`)
      : undefined;

    const payload: YinshengOnboardingData = {
      merchantType: mercType === '4' ? 'ENTERPRISE' : mercType === '3' ? 'INDIVIDUAL' : 'PERSONAL',
      certName: mercName,
      certNo: busLicNo || crpCertNo,
      bankCardNo: stlAccNo,
      bankName: bankName,
      settlePhone: crpPhone,
      legalPersonName: crpNm,
      signedAgreement: true,
      submittedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),

      // Extended HTML fields
      mercType,
      mercName,
      mercShortName,
      mccCd,
      contactMail,
      cusMgrNm,
      idFrontUrl,
      idBackUrl,
      crpNm,
      crpCertNo,
      certExpire,
      crpPhone,
      busLicUrl,
      busLicNo,
      busAddr,
      busExpire,
      settleType,
      stlAccNo,
      stlAccNm,
      publicLicenseUrl,
      cardFrontUrl,
      cardBackUrl,
      authIdFrontUrl,
      authIdBackUrl,
      authLetterUrl,
      crpHoldAuthUrl,
      doorPhotoUrl,
      interiorPhotoUrl,
      cashierPhotoUrl,
    };

    setTimeout(() => {
      if (store) {
        updateStoreYinshengStatus(store.id, targetStatus, generatedNo, payload);
      } else if (agent) {
        updateYinshengStatus(agent.id, targetStatus, generatedNo, payload);
      }
      setIsSubmitting(false);
      setActiveTask(null);
      setActionSuccessMsg(
        targetStatus === 'PASSED'
          ? '银盛支付特约商户资质审核已成功通过！资金存管与多级分账功能已开通。'
          : '银盛商户进件申请资料已提交！正在进行总行银行级风控合规审查。'
      );
    }, 450);
  };

  return (
    <div
      className={`fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex justify-center animate-in fade-in duration-150 ${
        isMobile
          ? 'items-end p-0 mobile-bottom-sheet-overlay'
          : 'items-center p-2 sm:p-4'
      }`}
    >
      <div
        className={`bg-white shadow-2xl border border-gray-200 relative flex flex-col overflow-hidden transition-all ${
          isMobile
            ? 'w-full max-w-full h-[95%] max-h-[95%] my-0 rounded-t-3xl rounded-b-none text-xs'
            : 'max-w-2xl w-full max-h-[92vh] my-2 sm:my-4 rounded-2xl'
        }`}
      >
        {/* Top Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
          <div className="flex items-center gap-3">
            {activeTask ? (
              <button
                type="button"
                onClick={() => setActiveTask(null)}
                className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-700 transition-colors flex items-center gap-1 text-xs font-bold"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>返回资料清单</span>
              </button>
            ) : (
              <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                <CreditCard className="w-5 h-5" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                  {activeTask === 'custInfo' && '1. 商户基本信息'}
                  {activeTask === 'crpInfo' && '2. 法人/经营者信息'}
                  {activeTask === 'busInfo' && '3. 营业执照信息'}
                  {activeTask === 'stlAccInfo' && '4. 结算账户信息'}
                  {activeTask === 'photos' && '5. 门店照片上传'}
                  {!activeTask && (store ? '本地生活商户门店 · 银盛特约商户进件申请' : '代理商机构 · 银盛支付进件与分账申请')}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  标准银盛分账流程
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {activeTask ? '请根据真实证件情况填写，标 * 为必填项' : '请按照银盛支付与人民银行资金存管规范完善申报信息'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target Entity Quick Banner */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5 truncate">
            <span className="px-2 py-0.5 rounded text-[10px] font-black bg-orange-600 text-white">
              {store ? '门店' : '代理'}
            </span>
            <strong className="text-gray-900 font-bold truncate">
              {store ? store.storeName : agent?.name}
            </strong>
            <span className="text-gray-500 text-[11px] hidden sm:inline">
              {store ? `(${store.category} · ${store.region})` : `(${agent?.levelName} · ${agent?.region})`}
            </span>
          </div>

          {/* Status Badge */}
          <div>
            {currentStatus === 'PASSED' && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>已开通分账 (商户号: {currentMerchantNo || 'YS202688910'})</span>
              </span>
            )}
            {currentStatus === 'AUDITING' && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300 flex items-center gap-1">
                <Clock className="w-3 h-3 text-blue-600 animate-spin" />
                <span>银盛审核中</span>
              </span>
            )}
            {currentStatus === 'NOT_SUBMITTED' && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-amber-600" />
                <span>未提交进件 (分账未开通)</span>
              </span>
            )}
            {currentStatus === 'REJECTED' && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-rose-600" />
                <span>进件被驳回 (需重新提交)</span>
              </span>
            )}
          </div>
        </div>

        {actionSuccessMsg && (
          <div className="mx-5 mt-3 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionSuccessMsg}</span>
          </div>
        )}

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-5 text-xs space-y-4">
          {/* =========================================================================
              VIEW 0: PASSED Status View (User Request 1)
              如果“银盛资质已通”，弹窗显示一个打钩，下面提示“银盛进件/分账申请成功”
             ========================================================================= */}
          {currentStatus === 'PASSED' && !showFullDetailsWhenPassed && (
            <div className="py-8 px-6 text-center space-y-5">
              {/* Green circular checkmark */}
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner ring-8 ring-emerald-50">
                <Check className="w-10 h-10 stroke-[3]" />
              </div>

              <div>
                <h3 className="text-xl font-black text-gray-900 tracking-tight">
                  银盛进件/分账申请成功
                </h3>
                <p className="text-xs text-gray-500 mt-1.5 max-w-md mx-auto">
                  特约商户资质已通过银盛支付与合作银行资质核验，已正式具备法定资金存管与多级自动分账清算能力。
                </p>
              </div>

              {/* Status details card */}
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 text-left space-y-3 max-w-lg mx-auto text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-200">
                  <span className="text-gray-500">申报主体名称</span>
                  <span className="font-bold text-gray-900">{store ? store.storeName : agent?.name}</span>
                </div>
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-200">
                  <span className="text-gray-500">主体层级 / 类型</span>
                  <span className="font-semibold text-gray-700">{store ? `商户门店 (${store.category})` : agent?.levelName}</span>
                </div>
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-200">
                  <span className="text-gray-500">银盛特约商户号</span>
                  <span className="font-mono font-bold text-blue-600 text-sm bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-200">
                    {currentMerchantNo || (store ? store.yinshengMerchantNo || 'YS2026090881' : agent?.yinshengMerchantNo || 'YS2026081099')}
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-200">
                  <span className="text-gray-500">分账权限状态</span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    已开通 (到店/外卖/收银机全业务线支持)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">商户类型</span>
                  <span className="text-gray-700 font-medium">企业商户</span>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  确定并完成
                </button>
                <button
                  type="button"
                  onClick={() => setShowFullDetailsWhenPassed(true)}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  查看完整申报资料
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              VIEW 1: Main Task List Dashboard (Exact Flow matching Uploaded HTML)
              User Request 2: 如果“银盛进件/分账”还未开通，弹窗是现有的弹窗，默认进度是40%，默认“商户基本信息/营业执照信息”已完成，其他状态为“待填写”
             ========================================================================= */}
          {(currentStatus !== 'PASSED' || showFullDetailsWhenPassed) && !activeTask && (
            <div className="space-y-4">
              {showFullDetailsWhenPassed && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center justify-between font-medium">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>该主体银盛进件与分账已成功通过。以下为已备案的5项申报资料：</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFullDetailsWhenPassed(false)}
                    className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-800 rounded-lg text-[11px] font-bold border border-emerald-300 transition-colors cursor-pointer"
                  >
                    返回成功结果
                  </button>
                </div>
              )}
              {/* Progress Card */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-4 shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 text-xs">当前进件资料完成度</span>
                    <span className="text-[11px] text-gray-500">
                      (已完成 {completedCount} / 5 项)
                    </span>
                  </div>
                  <span className="font-mono font-black text-sm text-blue-700">
                    {totalProgress}%
                  </span>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-blue-200/60 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${totalProgress}%` }}
                  />
                </div>
                <p className="text-[10px] text-blue-800/80 mt-2 flex items-center gap-1">
                  <Check className="w-3 h-3 text-blue-600" />
                  完成全部5项资料填写后，即可正式提交银盛特约商户及自动分账协议审核
                </p>
              </div>

              {/* Task Modules by Group */}
              <div className="space-y-4">
                {/* Group 1: 基础资料 */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-gray-500 px-1 uppercase tracking-wider">
                    基础资料
                  </div>

                  {/* Task 1: custInfo */}
                  <div
                    onClick={() => setActiveTask('custInfo')}
                    className="p-3.5 bg-white hover:bg-gray-50 rounded-xl border border-gray-200 hover:border-blue-400 transition-all cursor-pointer flex items-center justify-between shadow-2xs group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${isCustInfoComplete ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        <Building className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-xs group-hover:text-blue-600 flex items-center gap-1.5">
                          <span>商户基本信息</span>
                          <span className="text-red-500 font-bold">*</span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          商户类型、营业执照名称、商户简称、行业类目与邮箱
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${isCustInfoComplete ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-500'}`}>
                        {isCustInfoComplete ? '已完成' : '待填写'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                    </div>
                  </div>

                  {/* Task 2: busInfo (营业执照信息) */}
                  <div
                    onClick={() => setActiveTask('busInfo')}
                    className="p-3.5 bg-white hover:bg-gray-50 rounded-xl border border-gray-200 hover:border-blue-400 transition-all cursor-pointer flex items-center justify-between shadow-2xs group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${isBusInfoComplete ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-xs group-hover:text-blue-600 flex items-center gap-1.5">
                          <span>营业执照信息</span>
                          <span className="text-red-500 font-bold">*</span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          统一社会信用代码、注册详细地址、营业执照有效期
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${isBusInfoComplete ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-500'}`}>
                        {isBusInfoComplete ? '已完成' : '待填写'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                    </div>
                  </div>
                </div>

                {/* Group 2: 法人与经营场所 */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-gray-500 px-1 uppercase tracking-wider">
                    法人、结算与经营场所
                  </div>

                  {/* Task 3: crpInfo (法人/经营者信息) */}
                  <div
                    onClick={() => setActiveTask('crpInfo')}
                    className="p-3.5 bg-white hover:bg-gray-50 rounded-xl border border-gray-200 hover:border-blue-400 transition-all cursor-pointer flex items-center justify-between shadow-2xs group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${isCrpInfoComplete ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-xs group-hover:text-blue-600 flex items-center gap-1.5">
                          <span>法人/经营者信息</span>
                          <span className="text-red-500 font-bold">*</span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          身份证人像面/国徽面照片、法人姓名、身份证号及签约手机号
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${isCrpInfoComplete ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-500'}`}>
                        {isCrpInfoComplete ? '已完成' : '待填写'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                    </div>
                  </div>

                  {/* Task 4: stlAccInfo */}
                  <div
                    onClick={() => setActiveTask('stlAccInfo')}
                    className="p-3.5 bg-white hover:bg-gray-50 rounded-xl border border-gray-200 hover:border-blue-400 transition-all cursor-pointer flex items-center justify-between shadow-2xs group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${isStlAccInfoComplete ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-xs group-hover:text-blue-600 flex items-center gap-1.5">
                          <span>结算账户信息</span>
                          <span className="text-red-500 font-bold">*</span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          结算类型（对公/对私法人/对私授权）、银行账号与开户支行
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${isStlAccInfoComplete ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-500'}`}>
                        {isStlAccInfoComplete ? '已完成' : '待填写'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                    </div>
                  </div>
                </div>

                {/* Group 3: 门店照片 */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-gray-500 px-1 uppercase tracking-wider">
                    门店照片
                  </div>

                  {/* Task 5: photos */}
                  <div
                    onClick={() => setActiveTask('photos')}
                    className="p-3.5 bg-white hover:bg-gray-50 rounded-xl border border-gray-200 hover:border-blue-400 transition-all cursor-pointer flex items-center justify-between shadow-2xs group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${isPhotosComplete ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        <Camera className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-xs group-hover:text-blue-600 flex items-center gap-1.5">
                          <span>门店照片上传</span>
                          <span className="text-red-500 font-bold">*</span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          门头照片（带招牌）、店内经营环境及收银台设备实景
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${isPhotosComplete ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-500'}`}>
                        {isPhotosComplete ? '已完成' : '待上传'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Quick Action Box */}
              <div className="pt-2 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSaveAndApply('PASSED')}
                  className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
                  title="模拟测试：直接审核通过并生成银盛商户号"
                >
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>一键通过进件 (沙箱快速测试)</span>
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSaveAndApply('AUDITING')}
                  className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>提交进件申请</span>
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              VIEW 2: Sub-form for Task 1: custInfo (商户基本信息)
             ========================================================================= */}
          {activeTask === 'custInfo' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* MercType */}
              <div>
                <label className="block text-gray-700 font-bold mb-1.5">
                  商户类型 <span className="text-red-500">*</span>
                </label>
                <div className={`grid ${isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-3 gap-2.5'}`}>
                  {[
                    { val: '4', label: '企业商户', desc: '有营业执照，公户或法人私户结算' },
                    { val: '3', label: '个体工商户', desc: '个体字号执照，经营者结算' },
                    { val: '2', label: '小微商户', desc: '无营业执照/摊位小微，对私结算' },
                  ].map(item => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => setMercType(item.val as any)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        mercType === item.val
                          ? 'border-blue-500 bg-blue-50/60 text-blue-900 font-bold shadow-2xs'
                          : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="text-xs">{item.label}</div>
                      <div className="text-[10px] font-normal text-gray-500 mt-0.5">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* MercName */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  商户名称 (与执照一致) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={mercName}
                  onChange={e => setMercName(e.target.value)}
                  placeholder={mercType === '2' ? '例如：深圳市张三餐饮小吃部' : '请输入营业执照上的完整名称'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                />
                {mercType === '2' && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-lg mt-1 border border-amber-200">
                    * 小微商户格式必须为「城市+法人姓名+主营」，例：深圳市张三餐饮店
                  </p>
                )}
              </div>

              {/* MercShortName */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  商户简称 (付款账单展示) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={mercShortName}
                  onChange={e => setMercShortName(e.target.value)}
                  placeholder="例如：木屋烧烤 (海岸城店)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>

              {/* MccCd */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  行业类别 (MCC代码) <span className="text-red-500">*</span>
                </label>
                <select
                  value={mccCd}
                  onChange={e => setMccCd(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                >
                  <option value="5812">餐饮类 (MCC 5812 - 正餐、快餐、奶茶饮品、火锅烧烤)</option>
                  <option value="5311">百货超市 (MCC 5311 - 精品商超、生鲜果蔬、便利店)</option>
                  <option value="7011">酒店住宿 (MCC 7011 - 商务酒店、民宿客栈)</option>
                  <option value="5411">便民生活服务 (MCC 5411 - 休闲娱乐、便民零售)</option>
                </select>
              </div>

              {/* ContactMail */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  联系人邮箱 (接收银盛密钥及通知) <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={contactMail}
                  onChange={e => setContactMail(e.target.value)}
                  placeholder="例如：finance@pinjiule.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>

              {/* CusMgrNm */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  客户经理姓名 (选填)
                </label>
                <input
                  type="text"
                  value={cusMgrNm}
                  onChange={e => setCusMgrNm(e.target.value)}
                  placeholder="输入对接拓展经理姓名"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTask(null)}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-2xs text-xs"
                >
                  保存并返回
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              VIEW 3: Sub-form for Task 2: crpInfo (法人/经营者信息)
             ========================================================================= */}
          {activeTask === 'crpInfo' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* ID Cards Upload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-gray-700 font-bold">
                    身份证上传（上传后自动智能识别） <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleOcrCrp}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-lg border border-blue-200"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>模拟OCR智能识别</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Front */}
                  <div
                    onClick={handleOcrCrp}
                    className="p-3 border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-xl text-center cursor-pointer bg-gray-50/50 hover:bg-blue-50/20 transition-all space-y-1.5"
                  >
                    {idFrontUrl ? (
                      <div className="space-y-1">
                        <img src={idFrontUrl} alt="身份证正面" className="h-24 w-full object-cover rounded-lg border" />
                        <span className="text-[10px] text-emerald-600 font-bold block">✓ 人像面已上传识别</span>
                      </div>
                    ) : (
                      <div className="py-4 space-y-1">
                        <Upload className="w-6 h-6 text-gray-400 mx-auto" />
                        <span className="font-bold text-gray-700 block text-xs">身份证人像面</span>
                        <span className="text-[10px] text-gray-400 block">点击上传 / 识别</span>
                      </div>
                    )}
                  </div>

                  {/* Back */}
                  <div
                    onClick={handleOcrCrp}
                    className="p-3 border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-xl text-center cursor-pointer bg-gray-50/50 hover:bg-blue-50/20 transition-all space-y-1.5"
                  >
                    {idBackUrl ? (
                      <div className="space-y-1">
                        <img src={idBackUrl} alt="身份证国徽面" className="h-24 w-full object-cover rounded-lg border" />
                        <span className="text-[10px] text-emerald-600 font-bold block">✓ 国徽面已上传识别</span>
                      </div>
                    ) : (
                      <div className="py-4 space-y-1">
                        <Upload className="w-6 h-6 text-gray-400 mx-auto" />
                        <span className="font-bold text-gray-700 block text-xs">身份证国徽面</span>
                        <span className="text-[10px] text-gray-400 block">点击上传 / 识别</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* CrpNm */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  法人姓名 (与证件一致) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={crpNm}
                  onChange={e => setCrpNm(e.target.value)}
                  placeholder="请输入法定代表人姓名"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>

              {/* CrpCertNo */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  身份证号 (18位) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={crpCertNo}
                  onChange={e => setCrpCertNo(e.target.value)}
                  placeholder="440301199008182914"
                  maxLength={18}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                />
              </div>

              {/* CertExpire */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-gray-700 font-bold">
                    证件有效期 (yyyyMMdd) <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setCertExpire('29991231')}
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-800"
                  >
                    快捷设为「长期有效 (29991231)」
                  </button>
                </div>
                <input
                  type="text"
                  value={certExpire}
                  onChange={e => setCertExpire(e.target.value)}
                  placeholder="20381231 或 29991231"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                />
              </div>

              {/* CrpPhone */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  法人手机号 (接收银盛电子分账协议短信) <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  maxLength={11}
                  value={crpPhone}
                  onChange={e => setCrpPhone(e.target.value)}
                  placeholder="13800138000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTask(null)}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-2xs text-xs"
                >
                  保存并返回
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              VIEW 4: Sub-form for Task 3: busInfo (营业执照信息)
             ========================================================================= */}
          {activeTask === 'busInfo' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Business License Upload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-gray-700 font-bold">
                    营业执照上传（上传后自动识别） <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleOcrBus}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-lg border border-blue-200"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>模拟OCR执照识别</span>
                  </button>
                </div>

                <div
                  onClick={handleOcrBus}
                  className="p-4 border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-xl text-center cursor-pointer bg-gray-50/50 hover:bg-blue-50/20 transition-all"
                >
                  {busLicUrl ? (
                    <div className="space-y-1">
                      <img src={busLicUrl} alt="营业执照" className="h-32 mx-auto object-cover rounded-lg border" />
                      <span className="text-[11px] text-emerald-600 font-bold block">✓ 营业执照已上传并完成代码校验</span>
                    </div>
                  ) : (
                    <div className="py-5 space-y-1">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                      <span className="font-bold text-gray-700 block text-xs">点击上传统一社会信用代码营业执照</span>
                      <span className="text-[10px] text-gray-400 block">支持 JPG / PNG / PDF，必须清晰可辨</span>
                    </div>
                  )}
                </div>
              </div>

              {/* BusLicNo */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  统一社会信用代码 / 执照注册号 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={busLicNo}
                  onChange={e => setBusLicNo(e.target.value)}
                  placeholder="91440300MA5K92817X"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs font-mono uppercase"
                />
              </div>

              {/* BusAddr */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  注册详细地址 (与执照完全一致) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={busAddr}
                  onChange={e => setBusAddr(e.target.value)}
                  placeholder="广东省深圳市南山区粤海街道高新南一道008号"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>

              {/* BusExpire */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-gray-700 font-bold">
                    执照有效期 (yyyyMMdd) <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setBusExpire('29991231')}
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-800"
                  >
                    快捷设为「长期有效 (29991231)」
                  </button>
                </div>
                <input
                  type="text"
                  value={busExpire}
                  onChange={e => setBusExpire(e.target.value)}
                  placeholder="29991231"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTask(null)}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-2xs text-xs"
                >
                  保存并返回
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              VIEW 5: Sub-form for Task 4: stlAccInfo (结算账户信息)
             ========================================================================= */}
          {activeTask === 'stlAccInfo' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* SettleType */}
              <div>
                <label className="block text-gray-700 font-bold mb-1.5">
                  结算账户类型 <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 'public', label: '对公银行账户', disabled: mercType === '2' },
                    { val: 'private_crp', label: '对私结算（法人借记卡）', disabled: false },
                    { val: 'private_noncrp', label: '对私结算（非法人授权）', disabled: false },
                  ].map(item => (
                    <button
                      key={item.val}
                      type="button"
                      disabled={item.disabled}
                      onClick={() => handleSettleTypeChange(item.val as any)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        settleType === item.val
                          ? 'border-blue-500 bg-blue-50 text-blue-900 font-bold shadow-2xs'
                          : item.disabled
                          ? 'opacity-40 border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="text-xs">{item.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* StlAccNo */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  银行账号 / 借记卡号 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={stlAccNo}
                  onChange={e => setStlAccNo(e.target.value)}
                  placeholder="请输入银盛分账打款结算账号"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                />
              </div>

              {/* StlAccNm */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  开户户名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={stlAccNm}
                  readOnly={settleType === 'public' || settleType === 'private_crp'}
                  onChange={e => setStlAccNm(e.target.value)}
                  placeholder="开户户名"
                  className={`w-full px-3 py-2 border border-gray-300 rounded-xl text-xs ${
                    settleType === 'public' || settleType === 'private_crp'
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                      : 'bg-white focus:ring-2 focus:ring-blue-500'
                  }`}
                />
                <span className="text-[10px] text-gray-400 mt-1 block">
                  {settleType === 'public' && '对公结算户名自动同步营业执照商户全称'}
                  {settleType === 'private_crp' && '对私法人结算自动同步法人姓名'}
                  {settleType === 'private_noncrp' && '对私非法人结算可填写经公证授权的被授权收款人姓名'}
                </span>
              </div>

              {/* BankName */}
              <div>
                <label className="block text-gray-700 font-bold mb-1">
                  开户支行全称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={bankName}
                  onChange={e => setBankName(e.target.value)}
                  placeholder="例如：招商银行股份有限公司深圳高新园支行"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>

              {/* Dynamic Materials Upload based on SettleType */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2.5">
                <div className="font-bold text-gray-700 text-xs flex items-center justify-between">
                  <span>结算资质证明材料上传</span>
                  <span className="text-[10px] font-normal text-gray-400">点击卡片可快速预览/模拟上传</span>
                </div>

                {settleType === 'public' && (
                  <div
                    onClick={() => setPublicLicenseUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80')}
                    className="p-3 border border-dashed border-gray-300 hover:border-blue-500 rounded-lg text-center cursor-pointer bg-white"
                  >
                    {publicLicenseUrl ? (
                      <div className="flex items-center justify-center gap-2 text-emerald-600 font-bold">
                        <Check className="w-4 h-4" />
                        <span>基本存款账户开户许可证已就绪</span>
                      </div>
                    ) : (
                      <div className="py-2 text-gray-500">
                        <Upload className="w-5 h-5 mx-auto text-gray-400 mb-1" />
                        <span>点击上传对公账户开户许可证 / 账户基本信息</span>
                      </div>
                    )}
                  </div>
                )}

                {settleType === 'private_crp' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div
                      onClick={() => setCardFrontUrl('https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&fit=crop&q=80')}
                      className="p-3 border border-dashed border-gray-300 hover:border-blue-500 rounded-lg text-center cursor-pointer bg-white"
                    >
                      {cardFrontUrl ? (
                        <div className="text-emerald-600 font-bold text-[11px]">✓ 银行卡正面已上传</div>
                      ) : (
                        <div className="text-gray-500 text-[11px]">点击上传结算银行卡正面</div>
                      )}
                    </div>
                    <div
                      onClick={() => setCardBackUrl('https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&fit=crop&q=80')}
                      className="p-3 border border-dashed border-gray-300 hover:border-blue-500 rounded-lg text-center cursor-pointer bg-white"
                    >
                      {cardBackUrl ? (
                        <div className="text-emerald-600 font-bold text-[11px]">✓ 银行卡反面已上传</div>
                      ) : (
                        <div className="text-gray-500 text-[11px]">点击上传结算银行卡反面</div>
                      )}
                    </div>
                  </div>
                )}

                {settleType === 'private_noncrp' && (
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div
                      onClick={() => setAuthIdFrontUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80')}
                      className="p-2 border border-dashed rounded-lg bg-white text-center cursor-pointer"
                    >
                      {authIdFrontUrl ? '✓ 被授权人身份证人像面' : '+ 被授权人身份证人像面'}
                    </div>
                    <div
                      onClick={() => setAuthIdBackUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80')}
                      className="p-2 border border-dashed rounded-lg bg-white text-center cursor-pointer"
                    >
                      {authIdBackUrl ? '✓ 被授权人身份证国徽面' : '+ 被授权人身份证国徽面'}
                    </div>
                    <div
                      onClick={() => setAuthLetterUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80')}
                      className="p-2 border border-dashed rounded-lg bg-white text-center cursor-pointer"
                    >
                      {authLetterUrl ? '✓ 结算授权书' : '+ 结算授权书 (盖章/签字)'}
                    </div>
                    <div
                      onClick={() => setCrpHoldAuthUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80')}
                      className="p-2 border border-dashed rounded-lg bg-white text-center cursor-pointer"
                    >
                      {crpHoldAuthUrl ? '✓ 法人手持授权书照片' : '+ 法人手持授权书照片'}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTask(null)}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-2xs text-xs"
                >
                  保存并返回
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              VIEW 6: Sub-form for Task 5: photos (门店照片上传)
             ========================================================================= */}
          {activeTask === 'photos' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-900 leading-relaxed">
                按照银盛线下实体商户真实性稽核规范，请提供商户门头、经营环境及收款终端的真实照片。
              </div>

              {/* 3 Photos Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Door Photo */}
                <div
                  onClick={() => setDoorPhotoUrl('https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=600&auto=format&fit=crop&q=80')}
                  className="p-3 border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-xl text-center cursor-pointer bg-gray-50/50 hover:bg-blue-50/20 transition-all space-y-1.5"
                >
                  {doorPhotoUrl ? (
                    <div className="space-y-1">
                      <img src={doorPhotoUrl} alt="门头照片" className="h-28 w-full object-cover rounded-lg border" />
                      <span className="text-[10px] text-emerald-600 font-bold block">✓ 门头招牌照片已上传</span>
                    </div>
                  ) : (
                    <div className="py-6 space-y-1">
                      <Camera className="w-6 h-6 text-gray-400 mx-auto" />
                      <span className="font-bold text-gray-700 block text-xs">门头照片 (含招牌)</span>
                      <span className="text-[10px] text-gray-400 block">点击模拟上传</span>
                    </div>
                  )}
                </div>

                {/* Interior Photo */}
                <div
                  onClick={() => setInteriorPhotoUrl('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80')}
                  className="p-3 border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-xl text-center cursor-pointer bg-gray-50/50 hover:bg-blue-50/20 transition-all space-y-1.5"
                >
                  {interiorPhotoUrl ? (
                    <div className="space-y-1">
                      <img src={interiorPhotoUrl} alt="经营场所" className="h-28 w-full object-cover rounded-lg border" />
                      <span className="text-[10px] text-emerald-600 font-bold block">✓ 经营场所内部已上传</span>
                    </div>
                  ) : (
                    <div className="py-6 space-y-1">
                      <Camera className="w-6 h-6 text-gray-400 mx-auto" />
                      <span className="font-bold text-gray-700 block text-xs">店内经营实景照片</span>
                      <span className="text-[10px] text-gray-400 block">点击模拟上传</span>
                    </div>
                  )}
                </div>

                {/* Cashier Photo */}
                <div
                  onClick={() => setCashierPhotoUrl('https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=600&auto=format&fit=crop&q=80')}
                  className="p-3 border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-xl text-center cursor-pointer bg-gray-50/50 hover:bg-blue-50/20 transition-all space-y-1.5"
                >
                  {cashierPhotoUrl ? (
                    <div className="space-y-1">
                      <img src={cashierPhotoUrl} alt="收银台" className="h-28 w-full object-cover rounded-lg border" />
                      <span className="text-[10px] text-emerald-600 font-bold block">✓ 收银台设备实景已上传</span>
                    </div>
                  ) : (
                    <div className="py-6 space-y-1">
                      <Camera className="w-6 h-6 text-gray-400 mx-auto" />
                      <span className="font-bold text-gray-700 block text-xs">收银台及智能设备</span>
                      <span className="text-[10px] text-gray-400 block">点击模拟上传</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTask(null)}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-2xs text-xs"
                >
                  保存并返回
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
