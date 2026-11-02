import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, StoreMerchant, BusinessSplitRules } from '../../types';
import { generateStoreMCodeId } from '../../utils/permissionUtils';
import {
  X,
  Store,
  MapPin,
  Building2,
  Percent,
  CheckCircle2,
  FileText,
  CreditCard,
  Image as ImageIcon,
  UploadCloud,
  Trash2,
  Eye,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  Zap,
  Save,
  Check,
  Calendar,
  ChevronDown,
  Sparkles,
  Hash,
  RefreshCw
} from 'lucide-react';

const generateUniqueStoreId = (existingStores: StoreMerchant[]): string => {
  return generateStoreMCodeId(existingStores.map(s => s.id));
};

interface AddStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  presetAgent?: UserAccount;
}

export const AddStoreModal: React.FC<AddStoreModalProps> = ({
  isOpen,
  onClose,
  presetAgent
}) => {
  const { currentUser, accounts, stores, addStore, addUnifiedAudit, viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';
  const boundAgent = presetAgent || currentUser;

  // Active Tab: 1 = 门店基础信息, 2 = 法人及营业执照, 3 = 门店照片上传
  const [activeTab, setActiveTab] = useState<1 | 2 | 3>(1);

  // Tab 1: 门店基础信息 (Matching 入驻门店01.jpg)
  const [storeUniqueId, setStoreUniqueId] = useState('');
  const [industry, setIndustry] = useState('奶茶饮品');

  useEffect(() => {
    if (isOpen) {
      setStoreUniqueId(generateUniqueStoreId(stores));
    }
  }, [isOpen, stores]);
  const [isChain, setIsChain] = useState<'single' | 'chain'>('single');
  const [chainHeadStore, setChainHeadStore] = useState('请选择所属总店');
  const [merchantType, setMerchantType] = useState<'个体工商户' | '企业商户' | '小微商户'>('个体工商户');
  const [merchantName, setMerchantName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [establishedDate, setEstablishedDate] = useState('2026/07/13');
  const [businessHoursStart, setBusinessHoursStart] = useState('09:00');
  const [businessHoursEnd, setBusinessHoursEnd] = useState('22:00');
  const [province, setProvince] = useState('广东省');
  const [city, setCity] = useState('深圳市');
  const [district, setDistrict] = useState('南山区');
  const [address, setAddress] = useState('');
  const [operatorLegalPerson, setOperatorLegalPerson] = useState('');
  const [merchantPhone, setMerchantPhone] = useState('');
  const [legalPhone, setLegalPhone] = useState('');
  const [merchantTags, setMerchantTags] = useState<string[]>(['标签一', '标签二', '标签三', '标签四']);
  const [merchantIntro, setMerchantIntro] = useState('');
  const [storeLogo, setStoreLogo] = useState('');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmLoginPassword, setConfirmLoginPassword] = useState('');

  // Tab 2: 法人及营业执照 (仅保留营业执照、食品许可证与身份证上传)
  const [licenseImageUrl, setLicenseImageUrl] = useState<string>('');
  const [hygienePermitUrl, setHygienePermitUrl] = useState<string>('');
  const [idCardFrontUrl, setIdCardFrontUrl] = useState<string>('');
  const [idCardBackUrl, setIdCardBackUrl] = useState<string>('');

  // Tab 3: 门店照片上传 (门头、经营场所、收银台照片)
  const [storeFrontImageUrl, setStoreFrontImageUrl] = useState<string>('');
  const [indoorImageUrl, setIndoorImageUrl] = useState<string>('');
  const [cashierImageUrl, setCashierImageUrl] = useState<string>('');

  // Agent Chain Binding & Commission split
  const [selectedL1, setSelectedL1] = useState(
    boundAgent.role === 'LEVEL_1' ? boundAgent.id : (boundAgent.role === 'LEVEL_2' ? (accounts.find(a => a.id === boundAgent.parentId)?.id || '') : '')
  );
  const [selectedL2, setSelectedL2] = useState(
    boundAgent.role === 'LEVEL_2' ? boundAgent.id : ''
  );
  const [selectedPartner, setSelectedPartner] = useState(
    boundAgent.role === 'INVESTMENT_AGENT' || boundAgent.role === 'PARTNER'
      ? boundAgent.id
      : ''
  );

  useEffect(() => {
    if (isOpen) {
      if (boundAgent.role === 'LEVEL_1') {
        setSelectedL1(boundAgent.id);
        setSelectedL2('');
        setSelectedPartner('');
      } else if (boundAgent.role === 'LEVEL_2') {
        setSelectedL2(boundAgent.id);
        const pL1 = accounts.find(a => a.id === boundAgent.parentId) || accounts.find(a => a.role === 'LEVEL_1');
        setSelectedL1(pL1?.id || '');
        setSelectedPartner('');
      } else if (boundAgent.role === 'INVESTMENT_AGENT' || boundAgent.role === 'PARTNER') {
        setSelectedPartner(boundAgent.id);
        const pL2 = accounts.find(a => a.id === boundAgent.parentId);
        setSelectedL2(pL2?.id || '');
        const pL1 = pL2 ? accounts.find(a => a.id === pL2.parentId) : accounts.find(a => a.role === 'LEVEL_1');
        setSelectedL1(pL1?.id || '');
      } else {
        // HEADQUARTERS
        setSelectedL1('');
        setSelectedL2('');
        setSelectedPartner('');
      }
    }
  }, [isOpen, boundAgent, accounts]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Preset sample store base info matching 入驻门店01.jpg
  const handleFillSampleStoreInfo = () => {
    setIndustry('餐饮美食');
    setIsChain('single');
    setMerchantType('个体工商户');
    setMerchantName('深圳市南山区粤味小厨餐饮店');
    setLicenseNumber('92440300MA5HJ89K20');
    setEstablishedDate('2026/07/13');
    setBusinessHoursStart('09:00');
    setBusinessHoursEnd('22:00');
    setProvince('广东省');
    setCity('深圳市');
    setDistrict('南山区');
    setAddress('粤海街道高新南七道2号高新工业村T3栋01铺');
    setOperatorLegalPerson('林嘉豪');
    setMerchantPhone('0755-88269988');
    setLegalPhone('13800138000');
    setMerchantTags(['粤式早茶', '明炉现蒸', '免费停车', '支持外卖']);
    setMerchantIntro('传承经典广府美味，主营传统广式点心与明炉烧腊，精选每日新鲜食材，坚持现蒸现做，为食客带来地道温润的南粤烟火风味。');
    setStoreLogo('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300&auto=format&fit=crop&q=80');
    setLoginUsername('13800138000');
    setLoginPassword('123456');
    setConfirmLoginPassword('123456');
    showToast('已填入标准门店基础信息及门店后台账号样例');
  };

  // Preset sample images for Tab 2
  const handleFillSampleDocs = () => {
    setLicenseImageUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80');
    setHygienePermitUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80');
    setIdCardFrontUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80');
    setIdCardBackUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80');
    showToast('已一键填入样例营业执照与法人身份证信息');
  };

  const handleFillSamplePhotos = () => {
    setStoreFrontImageUrl('https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&auto=format&fit=crop&q=80');
    setIndoorImageUrl('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80');
    setCashierImageUrl('https://images.unsplash.com/photo-1556740758-90de374c12ad?w=800&auto=format&fit=crop&q=80');
    showToast('已一键填入门头、店内环境及收银台样例照片');
  };

  const handleSaveDraft = () => {
    showToast('门店申报草稿已暂时保存在本地');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!merchantName && !operatorLegalPerson) {
      setActiveTab(1);
      showToast('请完整填写门店基础信息（商家名称及经营者姓名）');
      return;
    }

    if (!loginUsername.trim()) {
      setActiveTab(1);
      showToast('请设置门店后台登录名（可用手机号）');
      return;
    }

    if (loginPassword.length < 6) {
      setActiveTab(1);
      showToast('设置门店后台登录密码至少需要6位');
      return;
    }

    if (loginPassword !== confirmLoginPassword) {
      setActiveTab(1);
      showToast('两次输入的门店后台登录密码不一致，请确认');
      return;
    }

    // Determine exact hierarchy binding directly and robustly
    let finalL1Id = 'usr_l1_sz';
    let finalL1Name = '深圳福田总代 (深圳市华盛代理运营中心)';
    let finalL2Id: string | undefined = undefined;
    let finalL2Name: string | undefined = undefined;
    let finalPartnerId: string | undefined = undefined;
    let finalPartnerName: string | undefined = undefined;

    if (boundAgent.role === 'LEVEL_1') {
      finalL1Id = boundAgent.id;
      finalL1Name = boundAgent.name;
    } else if (boundAgent.role === 'LEVEL_2') {
      finalL2Id = boundAgent.id;
      finalL2Name = boundAgent.name;
      const parentL1 = accounts.find(a => a.id === boundAgent.parentId) || accounts.find(a => a.role === 'LEVEL_1');
      if (parentL1) {
        finalL1Id = parentL1.id;
        finalL1Name = parentL1.name;
      } else {
        finalL1Id = boundAgent.parentId || 'usr_l1_sz';
        finalL1Name = boundAgent.parentName || '直属一级代理商';
      }
    } else if (boundAgent.role === 'INVESTMENT_AGENT' || boundAgent.role === 'PARTNER') {
      finalPartnerId = boundAgent.id;
      finalPartnerName = boundAgent.name;
      const parentL2 = accounts.find(a => a.id === boundAgent.parentId);
      if (parentL2) {
        finalL2Id = parentL2.id;
        finalL2Name = parentL2.name;
        const parentL1 = accounts.find(a => a.id === parentL2.parentId) || accounts.find(a => a.role === 'LEVEL_1');
        if (parentL1) {
          finalL1Id = parentL1.id;
          finalL1Name = parentL1.name;
        }
      } else {
        const parentL1 = accounts.find(a => a.id === boundAgent.parentId) || accounts.find(a => a.role === 'LEVEL_1');
        if (parentL1) {
          finalL1Id = parentL1.id;
          finalL1Name = parentL1.name;
        }
      }
    } else {
      // Headquarters adding store
      const l1Acc = accounts.find(a => a.id === selectedL1) || accounts.find(a => a.role === 'LEVEL_1');
      const l2Acc = accounts.find(a => a.id === selectedL2);
      const partnerAcc = accounts.find(a => a.id === selectedPartner);
      if (l1Acc) {
        finalL1Id = l1Acc.id;
        finalL1Name = l1Acc.name;
      }
      if (l2Acc) {
        finalL2Id = l2Acc.id;
        finalL2Name = l2Acc.name;
      }
      if (partnerAcc) {
        finalPartnerId = partnerAcc.id;
        finalPartnerName = partnerAcc.name;
      }
    }

    const defaultSplitRules: BusinessSplitRules = {
      dineIn: {
        settlementType: 'GUARANTEED',
        calcMode: 'ORDER_FIXED',
        value: 1,
        desc: '默认仅从到店抽奖订单固定分润',
      },
      takeaway: {
        settlementType: 'GUARANTEED',
        calcMode: 'PORTION_FIXED',
        value: 1,
        desc: '默认仅从外卖抽奖商品份数固定分润',
      },
      cashier: {
        settlementType: 'PREMIUM_SHARE',
        calcMode: 'PERCENTAGE',
        value: 50,
        desc: '从平台收银业务溢价中按比例分润 50%（扣除费率后）',
      },
    };

    const finalStoreName = merchantName || '新签约实体门店';
    const finalContact = operatorLegalPerson || '店长负责人';
    const finalPhone = merchantPhone || legalPhone || '13800138000';
    const finalRegion = `${province}·${city}·${district}`;
    const fullHours = `${businessHoursStart} - ${businessHoursEnd}`;

    const finalStoreId = storeUniqueId || generateUniqueStoreId(stores);
    const finalLicenseNo = licenseNumber || '91440300MA5H' + Math.floor(100000 + Math.random() * 900000) + 'X';
    const finalAddr = address || '高新南七道2号高新工业村T3栋01铺';
    const finalSpeakerSn = `PJS-SPK-${Math.floor(100000 + Math.random() * 900000)}`;

    addStore({
      id: finalStoreId,
      storeName: finalStoreName,
      merchantName: merchantName || finalStoreName,
      industry,
      category: industry,
      isChain: isChain === 'chain',
      chainHeadStore: isChain === 'chain' && chainHeadStore !== '请选择所属总店' ? chainHeadStore : undefined,
      merchantType,
      licenseNumber: finalLicenseNo,
      establishedDate,
      businessHours: fullHours,
      province,
      city,
      district,
      region: finalRegion,
      address: finalAddr,
      contactName: finalContact,
      phone: finalPhone,
      operatorLegalPerson: finalContact,
      merchantPhone: merchantPhone || '0755-88886666',
      legalPhone: legalPhone || '13800138000',
      merchantTags,
      merchantIntro,
      storeLogo,
      loginUsername: loginUsername.trim(),
      loginPassword,
      legalPerson: finalContact,
      licenseImageUrl: licenseImageUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
      hygienePermitUrl: hygienePermitUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
      idCardFrontUrl,
      idCardBackUrl,
      storeFrontImageUrl: storeFrontImageUrl || 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&auto=format&fit=crop&q=80',
      indoorImageUrl: indoorImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80',
      cashierImageUrl: cashierImageUrl || 'https://images.unsplash.com/photo-1556740758-90de374c12ad?w=800&auto=format&fit=crop&q=80',
      tableCount: 16,
      deviceCount: 16,
      speakerSn: finalSpeakerSn,
      qrCodeStands: 16,
      printerCount: 2,
      hardwareDeposit: 0,
      level1AgentId: finalL1Id,
      level1AgentName: finalL1Name,
      level2AgentId: finalL2Id,
      level2AgentName: finalL2Name,
      partnerId: finalPartnerId,
      partnerName: finalPartnerName,
      commissionRate: 0.03,
      splitModel: 'GMV_PERCENTAGE',
      platformRate: 0.005,
      level1Rate: 0.015,
      level2Rate: 0.006,
      partnerRate: 0.004,
      businessSplitRules: defaultSplitRules,
      dailyAverageOrders: 120,
      dailyAverageGMV: 3600,
      status: '待开业',
    });

    addUnifiedAudit({
      category: 'STORE_ONBOARD_AUDIT',
      title: `${finalStoreName} 线下商户签约入驻初审`,
      targetId: finalStoreId,
      targetName: finalStoreName,
      targetDetail: `门店编号: ${finalStoreId} | 行业: ${industry} | 门店登录账号: ${loginUsername.trim()} | 法人: ${finalContact} (${finalPhone})`,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantRole: currentUser.role,
      tag: '新门店入驻签约 · 待风控审核',
      dataPayload: {
        storeCode: finalStoreId,
        storeName: finalStoreName,
        merchantName: merchantName || finalStoreName,
        industry,
        isChain: isChain === 'chain',
        chainHeadStore: isChain === 'chain' && chainHeadStore !== '请选择所属总店' ? chainHeadStore : undefined,
        merchantType,
        licenseNumber: finalLicenseNo,
        establishedDate,
        businessHours: fullHours,
        province,
        city,
        district,
        address: finalAddr,
        operatorLegalPerson: finalContact,
        merchantPhone: merchantPhone || '0755-88886666',
        legalPhone: legalPhone || '13800138000',
        merchantTags,
        merchantIntro,
        storeLogo,
        loginUsername: loginUsername.trim(),
        loginPassword,
        licenseImageUrl: licenseImageUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
        hygienePermitUrl: hygienePermitUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
        idCardFrontUrl,
        idCardBackUrl,
        storeFrontImageUrl: storeFrontImageUrl || 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&auto=format&fit=crop&q=80',
        indoorImageUrl: indoorImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80',
        cashierImageUrl: cashierImageUrl || 'https://images.unsplash.com/photo-1556740758-90de374c12ad?w=800&auto=format&fit=crop&q=80',
        tableCount: 16,
        deviceCount: 16,
        speakerSn: finalSpeakerSn,
        qrCodeStands: 16,
        printerCount: 2,
        hardwareDeposit: '¥0.00 (0元免押金配发)',
        level1AgentName: finalL1Name,
        level1AgentCode: finalL1Id,
        level2AgentName: finalL2Name,
        level2AgentCode: finalL2Id,
        partnerName: finalPartnerName,
        partnerCode: finalPartnerId,
      },
    });

    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-center ${
        isMobile
          ? 'items-end p-0 mobile-bottom-sheet-overlay'
          : 'items-center p-2 sm:p-4'
      }`}
    >
      <div
        className={`bg-white shadow-2xl border border-gray-200 relative animate-in fade-in duration-200 flex flex-col ${
          isMobile
            ? 'w-full max-w-full h-[95%] max-h-[95%] p-3.5 rounded-t-3xl rounded-b-none text-xs'
            : 'max-w-5xl w-full p-6 max-h-[94vh] rounded-2xl zoom-in-95'
        }`}
      >
        {/* Modal Header (Matching 入驻门店01.jpg) */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-2.5 sm:pb-3.5 mb-2.5 sm:mb-4 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-xs shrink-0">
              入
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h3 className="font-bold text-gray-900 text-sm sm:text-base">实体门店入驻申报</h3>
                <span className="px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  线上快审
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 line-clamp-1">
                请填写合规资料，以通过线上审核流转
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="mb-2.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-md animate-in fade-in shrink-0">
            <Check className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Mobile Horizontal Tabs or Desktop Sidebar */}
        {isMobile && (
          <div className="shrink-0 mb-2.5 space-y-1.5 border-b border-gray-100 pb-2">
            <div className="grid grid-cols-3 gap-1 bg-gray-100 p-1 rounded-xl text-center">
              <button
                type="button"
                onClick={() => setActiveTab(1)}
                className={`py-1.5 px-1 rounded-lg font-bold text-[11px] transition-all flex items-center justify-center gap-1 ${
                  activeTab === 1 ? 'bg-emerald-600 text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Store className="w-3.5 h-3.5 shrink-0" />
                <span>基础信息</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(2)}
                className={`py-1.5 px-1 rounded-lg font-bold text-[11px] transition-all flex items-center justify-center gap-1 ${
                  activeTab === 2 ? 'bg-emerald-600 text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>资质执照</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(3)}
                className={`py-1.5 px-1 rounded-lg font-bold text-[11px] transition-all flex items-center justify-center gap-1 ${
                  activeTab === 3 ? 'bg-emerald-600 text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                <span>门店照片</span>
              </button>
            </div>
            <div className="flex items-center justify-between text-[10px] bg-emerald-50 text-emerald-800 px-2 py-1 rounded-lg border border-emerald-100">
              <span>归属: <strong>{boundAgent.name}</strong></span>
              <span className="bg-white px-1.5 py-0.2 rounded border border-emerald-200">{boundAgent.levelName}</span>
            </div>
          </div>
        )}

        {/* Layout: Sidebar on Desktop + Content */}
        <div className="flex-1 flex gap-4 sm:gap-5 overflow-hidden text-xs">
          {/* Desktop Left Navigation Sidebar */}
          {!isMobile && (
            <div className="w-64 shrink-0 space-y-2 border-r border-gray-100 pr-4">
              <button
                type="button"
                onClick={() => setActiveTab(1)}
                className={`w-full p-3 rounded-xl text-left flex items-start gap-3 transition-all ${
                  activeTab === 1
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Store className={`w-5 h-5 mt-0.5 shrink-0 ${activeTab === 1 ? 'text-white' : 'text-emerald-600'}`} />
                <div>
                  <div className="font-bold text-xs">门店基础信息</div>
                  <div className={`text-[10px] mt-0.5 leading-tight ${activeTab === 1 ? 'text-emerald-100' : 'text-gray-400'}`}>
                    行业类目、工商代码、营业场所及商家LOGO
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab(2)}
                className={`w-full p-3 rounded-xl text-left flex items-start gap-3 transition-all ${
                  activeTab === 2
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <FileText className={`w-5 h-5 mt-0.5 shrink-0 ${activeTab === 2 ? 'text-white' : 'text-emerald-600'}`} />
                <div>
                  <div className="font-bold text-xs">法人及营业执照</div>
                  <div className={`text-[10px] mt-0.5 leading-tight ${activeTab === 2 ? 'text-emerald-100' : 'text-gray-400'}`}>
                    营业执照、食品/卫生许可证及法人身份证原件核验
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab(3)}
                className={`w-full p-3 rounded-xl text-left flex items-start gap-3 transition-all ${
                  activeTab === 3
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <ImageIcon className={`w-5 h-5 mt-0.5 shrink-0 ${activeTab === 3 ? 'text-white' : 'text-emerald-600'}`} />
                <div>
                  <div className="font-bold text-xs">门店照片上传</div>
                  <div className={`text-[10px] mt-0.5 leading-tight ${activeTab === 3 ? 'text-emerald-100' : 'text-gray-400'}`}>
                    门头全貌、店内经营环境及收银台设备照片
                  </div>
                </div>
              </button>

              {/* Quick Agent Chain Info Box */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 mt-4 space-y-1.5 text-[11px]">
                <span className="text-gray-500 block font-semibold">推荐渠道与归属代理</span>
                <div className="font-bold text-gray-900">{boundAgent.name}</div>
                <div className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block font-semibold">
                  {boundAgent.levelName}
                </div>
              </div>
            </div>
          )}

          {/* Right Content Form Area */}
          <div className="flex-1 overflow-y-auto pr-1">
            {/* TAB 1: 门店基础信息 (Strictly Matching 入驻门店01.jpg) */}
            {activeTab === 1 && (
              <div className="space-y-3.5 pb-2">
                {/* 顶部一键填入样例提示 */}
                <div className="flex items-center justify-between bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-100">
                  <span className="text-emerald-800 font-semibold text-xs">
                    按照标准《实体门店入驻资料》规范填写各项信息
                  </span>
                  <button
                    type="button"
                    onClick={handleFillSampleStoreInfo}
                    className="px-2.5 py-1 bg-white text-emerald-700 font-bold border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors text-xs flex items-center gap-1 shadow-2xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    一键填入门店基础信息示例
                  </button>
                </div>

                {/* 1 & 2: 所属行业 与 是否连锁店/连锁企业 (并排卡片) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
                  {/* 所属行业 */}
                  <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                    <label className="block text-xs font-bold text-gray-800">
                      <span className="text-red-500 font-bold">* </span>所属行业
                    </label>
                    <div className="relative">
                      <select
                        value={industry}
                        onChange={e => setIndustry(e.target.value)}
                        className="w-full appearance-none px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white pr-8 transition-all"
                      >
                        <option value="奶茶饮品">奶茶饮品 (新中式鲜奶茶/果茶/柠檬茶)</option>
                        <option value="火锅串串">火锅串串 (川渝老火锅/潮汕牛肉/串串香)</option>
                        <option value="家常中餐">家常中餐 (中式小炒/地方家常菜/大排档)</option>
                        <option value="川湘菜馆">川湘菜馆 (经典川菜/湘味热炒/麻辣烤鱼)</option>
                        <option value="粤菜潮汕">粤菜潮汕 (粤式茶楼/潮汕牛肉/深井烧腊)</option>
                        <option value="特色烧烤">特色烧烤 (炭火烤肉/烧烤大排档/日式烤串)</option>
                        <option value="快餐便当">快餐便当 (中西简餐/快餐热炒/黄焖鸡)</option>
                        <option value="地方小吃">地方小吃 (面食水饺/柳州螺蛳粉/熟食卤味)</option>
                        <option value="咖啡甜品">咖啡甜品 (商业咖啡/烘焙甜品/手工面包)</option>
                        <option value="日韩料理">日韩料理 (日式料理/寿司拉面/韩式料理)</option>
                        <option value="生鲜水果">生鲜水果 (精品水果/生鲜超市/果蔬卖场)</option>
                        <option value="丽人美业">丽人美业 (美发造型/美甲美睫/美容美体)</option>
                        <option value="休闲娱乐">休闲娱乐 (棋牌桌游/足浴养生/KTV影咖)</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                    <p className="text-[10px] text-gray-400">选择店铺的主营行业与经营类目</p>
                  </div>

                  {/* 是否连锁店/连锁企业 */}
                  <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                    <label className="block text-xs font-bold text-gray-800">
                      <span className="text-red-500 font-bold">* </span>是否连锁店 / 连锁企业
                    </label>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-3 shrink-0">
                        <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-gray-700">
                          <input
                            type="radio"
                            name="isChain"
                            checked={isChain === 'single'}
                            onChange={() => setIsChain('single')}
                            className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                          />
                          <span>单店</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-gray-700">
                          <input
                            type="radio"
                            name="isChain"
                            checked={isChain === 'chain'}
                            onChange={() => setIsChain('chain')}
                            className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                          />
                          <span>连锁</span>
                        </label>
                      </div>

                      <div className="relative flex-1">
                        <select
                          value={chainHeadStore}
                          onChange={e => setChainHeadStore(e.target.value)}
                          disabled={isChain !== 'chain'}
                          className={`w-full appearance-none px-2.5 py-2 border border-gray-200 rounded-xl text-xs pr-7 transition-all ${
                            isChain === 'chain' ? 'bg-white text-gray-800 focus:ring-2 focus:ring-emerald-500' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <option value="请选择所属总店">请选择所属总店</option>
                          <option value="霸王茶姬中国总部">霸王茶姬中国总部</option>
                          <option value="木屋烧烤连锁事业部">木屋烧烤连锁事业部</option>
                          <option value="蜀大侠火锅连锁总店">蜀大侠火锅连锁总店</option>
                          <option value="陶陶居餐饮集团">陶陶居餐饮集团</option>
                          <option value="喜茶餐饮管理公司">喜茶餐饮管理公司</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-400">提示:如选择“连锁”没有总店，第一次入驻默认认为总店。</p>
                  </div>
                </div>

                {/* 3: 商户类型 */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>商户类型
                  </label>
                  <div className="relative">
                    <select
                      value={merchantType}
                      onChange={e => setMerchantType(e.target.value as any)}
                      className="w-full appearance-none px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white pr-8 transition-all"
                    >
                      <option value="个体工商户">个体工商户</option>
                      <option value="企业商户">企业</option>
                      <option value="小微商户">小微商户</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* 4: 商家名称 */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>商家名称
                  </label>
                  <input
                    type="text"
                    placeholder="请填写营业执照名称"
                    value={merchantName}
                    onChange={e => setMerchantName(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 5: 统一社会信用代码 */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>统一社会信用代码
                  </label>
                  <input
                    type="text"
                    placeholder="请输入统一社会信用代码"
                    value={licenseNumber}
                    onChange={e => setLicenseNumber(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 font-mono placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 6: 成立日期 */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>成立日期
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="2026/07/13"
                      value={establishedDate}
                      onChange={e => setEstablishedDate(e.target.value)}
                      className="w-full px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white pr-9 transition-all"
                    />
                    <Calendar className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* 7: 营业时间 */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>营业时间
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <select
                        value={businessHoursStart}
                        onChange={e => setBusinessHoursStart(e.target.value)}
                        className="w-full appearance-none px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white pr-8 transition-all font-mono"
                      >
                        <option value="06:00">06:00</option>
                        <option value="07:00">07:00</option>
                        <option value="08:00">08:00</option>
                        <option value="08:30">08:30</option>
                        <option value="09:00">09:00</option>
                        <option value="09:30">09:30</option>
                        <option value="10:00">10:00</option>
                        <option value="10:30">10:30</option>
                        <option value="11:00">11:00</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                    <span className="text-gray-400 font-bold">-</span>
                    <div className="relative flex-1">
                      <select
                        value={businessHoursEnd}
                        onChange={e => setBusinessHoursEnd(e.target.value)}
                        className="w-full appearance-none px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white pr-8 transition-all font-mono"
                      >
                        <option value="20:00">20:00</option>
                        <option value="21:00">21:00</option>
                        <option value="21:30">21:30</option>
                        <option value="22:00">22:00</option>
                        <option value="22:30">22:30</option>
                        <option value="23:00">23:00</option>
                        <option value="23:30">23:30</option>
                        <option value="24:00">24:00</option>
                        <option value="02:00">02:00 (次日)</option>
                        <option value="04:00">04:00 (次日)</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* 8: 营业场所 */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-2.5">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>营业场所
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="relative">
                      <select
                        value={province}
                        onChange={e => setProvince(e.target.value)}
                        className="w-full appearance-none px-3 py-2 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-7"
                      >
                        <option value="广东省">广东省</option>
                        <option value="北京市">北京市</option>
                        <option value="上海市">上海市</option>
                        <option value="浙江省">浙江省</option>
                        <option value="江苏省">江苏省</option>
                        <option value="四川省">四川省</option>
                        <option value="湖北省">湖北省</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>

                    <div className="relative">
                      <select
                        value={city}
                        onChange={e => setCity(e.target.value)}
                        className="w-full appearance-none px-3 py-2 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-7"
                      >
                        <option value="深圳市">深圳市</option>
                        <option value="广州市">广州市</option>
                        <option value="东莞市">东莞市</option>
                        <option value="佛山市">佛山市</option>
                        <option value="珠海市">珠海市</option>
                        <option value="成都市">成都市</option>
                        <option value="杭州市">杭州市</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>

                    <div className="relative">
                      <select
                        value={district}
                        onChange={e => setDistrict(e.target.value)}
                        className="w-full appearance-none px-3 py-2 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-7"
                      >
                        <option value="南山区">南山区</option>
                        <option value="福田区">福田区</option>
                        <option value="罗湖区">罗湖区</option>
                        <option value="宝安区">宝安区</option>
                        <option value="龙岗区">龙岗区</option>
                        <option value="龙华区">龙华区</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder="请输入详细地址"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 9: 经营者（法人） */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>经营者（法人）
                  </label>
                  <input
                    type="text"
                    placeholder="请输入经营者"
                    value={operatorLegalPerson}
                    onChange={e => setOperatorLegalPerson(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 10: 商户电话（格式：xxxx-xxxxxxxx或手机号） */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>商户电话（格式：xxxx-xxxxxxxx或手机号）
                  </label>
                  <input
                    type="text"
                    placeholder="请输入商户电话"
                    value={merchantPhone}
                    onChange={e => setMerchantPhone(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 11: 法人手机号（用于提现绑定和修改密码验证） */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>法人手机号（用于提现绑定和修改密码验证）
                  </label>
                  <input
                    type="tel"
                    placeholder="请填写法人手机号码"
                    value={legalPhone}
                    onChange={e => setLegalPhone(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 12: 商家标签（店铺特色） */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-2">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>商家标签（店铺特色）
                  </label>
                  <div className={`grid ${isMobile ? 'grid-cols-2 gap-2' : 'grid-cols-4 gap-2.5'}`}>
                    {merchantTags.map((tag, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={tag}
                        onChange={e => {
                          const updated = [...merchantTags];
                          updated[idx] = e.target.value;
                          setMerchantTags(updated);
                        }}
                        placeholder={`标签${['一', '二', '三', '四'][idx]}`}
                        className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-center text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                      />
                    ))}
                  </div>
                </div>

                {/* 13: 商家介绍（300字以内） */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-gray-800">
                      <span className="text-red-500 font-bold">* </span>商家介绍（300字以内）
                    </label>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {merchantIntro.length} / 300
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={300}
                    placeholder="在这里输入关于商家的介绍..."
                    value={merchantIntro}
                    onChange={e => setMerchantIntro(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50/70 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white resize-none transition-all"
                  />
                </div>

                {/* 14: 商家LOGO */}
                <div className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs space-y-2">
                  <label className="block text-xs font-bold text-gray-800">
                    <span className="text-red-500 font-bold">* </span>商家LOGO
                  </label>
                  <p className="text-[11px] text-gray-400 leading-tight">
                    推荐上传 1:1 比例的高清商铺品牌 Logo，展示在客户点单端及列表中
                  </p>
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-3 text-center bg-gray-50/50 hover:border-emerald-500 transition-colors flex flex-col items-center justify-center min-h-[100px]">
                    {storeLogo ? (
                      <div className="relative group">
                        <img
                          src={storeLogo}
                          alt="商家LOGO"
                          className="w-20 h-20 object-cover rounded-xl border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => setStoreLogo('')}
                          className="absolute -top-1.5 -right-1.5 bg-red-500 text-white p-1 rounded-full shadow-xs hover:bg-red-600 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => setStoreLogo('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300&auto=format&fit=crop&q=80')}
                        className="cursor-pointer space-y-1 py-1"
                      >
                        <UploadCloud className="w-6 h-6 text-gray-400 mx-auto" />
                        <div className="font-bold text-gray-700 text-xs">+ 上传LOGO</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 15: 门店后台账号和密码设置 (最底端 - 1:1 还原参考图片) */}
                <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-2xs space-y-3.5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-gray-800">
                      <span className="text-red-500 font-bold mr-1">*</span>
                      <span>设置门店后台登录名</span>
                      <span className="text-gray-400 font-normal ml-2">（可用手机号）</span>
                    </label>
                    <input
                      type="text"
                      placeholder="请输入登录名"
                      value={loginUsername}
                      onChange={e => setLoginUsername(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-gray-100/80 border border-gray-200/80 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-gray-800">
                      <span className="text-red-500 font-bold mr-1">*</span>
                      <span>设置门店后台登录密码</span>
                      <span className="text-gray-400 font-normal ml-2">（至少6位）</span>
                    </label>
                    <input
                      type="password"
                      placeholder="请输入登录密码"
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-gray-100/80 border border-gray-200/80 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-gray-800">
                      <span className="text-red-500 font-bold mr-1">*</span>
                      <span>确认密码</span>
                    </label>
                    <input
                      type="password"
                      placeholder="请输入登录密码"
                      value={confirmLoginPassword}
                      onChange={e => setConfirmLoginPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-gray-100/80 border border-gray-200/80 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: 法人及营业执照 (已删除法人姓名/手机/结算收款通道/银行账号/特约商户号/开户银行/支行全称) */}
            {activeTab === 2 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-emerald-50/70 p-3 rounded-xl border border-emerald-100">
                  <div className="flex items-center gap-2 text-emerald-900">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <span className="font-bold">资质文件认证 (需上传彩色原件照片或加盖公章扫描件)</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillSampleDocs}
                    className="px-2.5 py-1 bg-white text-emerald-700 font-bold border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors text-xs"
                  >
                    一键填入资质示例
                  </button>
                </div>

                {/* 营业执照 & 食品/卫生许可证 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {/* 营业执照 */}
                  <div className="space-y-1.5">
                    <label className="block font-bold text-gray-800">
                      <span className="text-red-500 font-black">* </span>营业执照
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-emerald-500 transition-colors bg-gray-50/50 min-h-[140px] flex flex-col items-center justify-center">
                      {licenseImageUrl ? (
                        <div className="relative group w-full">
                          <img
                            src={licenseImageUrl}
                            alt="营业执照"
                            className="h-28 w-full object-cover rounded-lg mx-auto"
                          />
                          <button
                            type="button"
                            onClick={() => setLicenseImageUrl('')}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-90 hover:opacity-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={handleFillSampleDocs}
                          className="cursor-pointer space-y-1"
                        >
                          <UploadCloud className="w-7 h-7 text-gray-400 mx-auto" />
                          <div className="font-bold text-gray-700 text-xs">+ 上传营业执照</div>
                          <p className="text-[10px] text-gray-400">
                            需上传清晰彩色扫描件或照片，确保文字在有效期内清晰可见
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 食品/卫生许可证 */}
                  <div className="space-y-1.5">
                    <label className="block font-bold text-gray-800">
                      <span className="text-red-500 font-black">* </span>食品/卫生许可证
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-emerald-500 transition-colors bg-gray-50/50 min-h-[140px] flex flex-col items-center justify-center">
                      {hygienePermitUrl ? (
                        <div className="relative group w-full">
                          <img
                            src={hygienePermitUrl}
                            alt="食品许可证"
                            className="h-28 w-full object-cover rounded-lg mx-auto"
                          />
                          <button
                            type="button"
                            onClick={() => setHygienePermitUrl('')}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-90 hover:opacity-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={handleFillSampleDocs}
                          className="cursor-pointer space-y-1"
                        >
                          <UploadCloud className="w-7 h-7 text-gray-400 mx-auto" />
                          <div className="font-bold text-gray-700 text-xs">+ 上传许可证</div>
                          <p className="text-[10px] text-gray-400">
                            提供有效的食品经营许可证、食品生产许可证或卫生许可证
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 身份证正反面 (法人) */}
                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <label className="block font-bold text-gray-800">
                    <span className="text-red-500 font-black">* </span>身份证正反面 (法人)
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    {/* 身份证正面 (人像面) */}
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-3 text-center bg-gray-50/50 min-h-[120px] flex flex-col items-center justify-center">
                      {idCardFrontUrl ? (
                        <div className="relative group w-full">
                          <img
                            src={idCardFrontUrl}
                            alt="身份证正面"
                            className="h-24 w-full object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => setIdCardFrontUrl('')}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div onClick={handleFillSampleDocs} className="cursor-pointer space-y-1">
                          <div className="font-bold text-gray-700 text-xs">+ 身份证正面 (头像面)</div>
                          <p className="text-[10px] text-gray-400">
                            请确保身份证人像、姓名、身份证号码清晰无反光遮挡
                          </p>
                        </div>
                      )}
                    </div>

                    {/* 身份证反面 (国徽面) */}
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-3 text-center bg-gray-50/50 min-h-[120px] flex flex-col items-center justify-center">
                      {idCardBackUrl ? (
                        <div className="relative group w-full">
                          <img
                            src={idCardBackUrl}
                            alt="身份证反面"
                            className="h-24 w-full object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => setIdCardBackUrl('')}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div onClick={handleFillSampleDocs} className="cursor-pointer space-y-1">
                          <div className="font-bold text-gray-700 text-xs">+ 身份证反面 (国徽面)</div>
                          <p className="text-[10px] text-gray-400">
                            请确保身份证签发机关、有效期限清晰，且在有效期限内
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: 门店照片上传 (包含收银台照片) */}
            {activeTab === 3 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-gray-900 text-xs">
                    门店照片上传3张 (建议横拍)
                  </div>
                  <button
                    type="button"
                    onClick={handleFillSamplePhotos}
                    className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors text-xs"
                  >
                    一键填入标准门店照片
                  </button>
                </div>

                {/* 3 Big Image Upload Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  {/* 门头照片 */}
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center bg-gray-50/50 hover:border-emerald-500 transition-colors min-h-[220px] flex flex-col items-center justify-center">
                    {storeFrontImageUrl ? (
                      <div className="relative group w-full">
                        <img
                          src={storeFrontImageUrl}
                          alt="门头照片"
                          className="h-36 w-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => setStoreFrontImageUrl('')}
                          className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div onClick={handleFillSamplePhotos} className="cursor-pointer space-y-2">
                        <div className="w-12 h-12 rounded-full bg-gray-200 text-gray-500 text-2xl flex items-center justify-center mx-auto">
                          +
                        </div>
                        <div className="font-bold text-gray-800 text-xs">门头照片</div>
                        <p className="text-[10px] text-gray-400">
                          (需清晰展示店铺招牌及门头全貌)
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 经营场所照片 */}
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center bg-gray-50/50 hover:border-emerald-500 transition-colors min-h-[220px] flex flex-col items-center justify-center">
                    {indoorImageUrl ? (
                      <div className="relative group w-full">
                        <img
                          src={indoorImageUrl}
                          alt="经营场所照片"
                          className="h-36 w-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => setIndoorImageUrl('')}
                          className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div onClick={handleFillSamplePhotos} className="cursor-pointer space-y-2">
                        <div className="w-12 h-12 rounded-full bg-gray-200 text-gray-500 text-2xl flex items-center justify-center mx-auto">
                          +
                        </div>
                        <div className="font-bold text-gray-800 text-xs">经营场所照片</div>
                        <p className="text-[10px] text-gray-400">
                          (内部经营场景)
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 收银台照片 (原“点单收银/LOGO照片”) */}
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center bg-gray-50/50 hover:border-emerald-500 transition-colors min-h-[220px] flex flex-col items-center justify-center">
                    {cashierImageUrl ? (
                      <div className="relative group w-full">
                        <img
                          src={cashierImageUrl}
                          alt="收银台照片"
                          className="h-36 w-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => setCashierImageUrl('')}
                          className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div onClick={handleFillSamplePhotos} className="cursor-pointer space-y-2">
                        <div className="w-12 h-12 rounded-full bg-gray-200 text-gray-500 text-2xl flex items-center justify-center mx-auto">
                          +
                        </div>
                        <div className="font-bold text-gray-800 text-xs">收银台照片</div>
                        <p className="text-[10px] text-gray-400">
                          （需清晰展示收银台及支付设备）
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Split suite note */}
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Percent className="w-4 h-4 text-amber-700" />
                    <span className="font-bold">分账规则：</span>
                    <span>综合扣点 3.0% (到店 ¥1/单保底 · 外卖 ¥1/份保底 · 收银溢价 50%)</span>
                  </div>
                  <span className="text-[10px] text-amber-800 bg-white px-2 py-0.5 rounded border border-amber-200 font-semibold">
                    自动分流各级代理
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer Controls (Matching 入驻门店01.jpg) */}
        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 pt-2.5 sm:pt-3.5 mt-2 sm:mt-3 border-t border-gray-100 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
          >
            取消
          </button>

          <button
            type="button"
            onClick={handleSaveDraft}
            className="px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            暂时保存
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 sm:px-6 py-2 sm:py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            提交入驻审核
          </button>
        </div>
      </div>
    </div>
  );
};
