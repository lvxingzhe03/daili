import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, StoreMerchant, BusinessSplitRules } from '../../types';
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
  Check
} from 'lucide-react';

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
  const { currentUser, accounts, addStore } = useApp();
  const boundAgent = presetAgent || currentUser;

  // Active Tab: 1 = 门店基础信息, 2 = 法人及营业执照, 3 = 门店照片上传
  const [activeTab, setActiveTab] = useState<1 | 2 | 3>(1);

  // Tab 1: 门店基础信息 (Matching 门店入驻01.png)
  const [industry, setIndustry] = useState('餐饮美食');
  const [isChain, setIsChain] = useState<'single' | 'chain'>('single');
  const [chainHeadStore, setChainHeadStore] = useState('霸王茶姬中国总部');
  const [merchantType, setMerchantType] = useState<'个体工商户' | '企业商户' | '小微商户'>('个体工商户');
  const [merchantName, setMerchantName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [storeName, setStoreName] = useState('');
  const [region, setRegion] = useState('广东省·深圳市·南山区');
  const [address, setAddress] = useState('粤海街道高新南七道2号高新工业村T3栋01铺');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [businessHours, setBusinessHours] = useState('09:30 - 22:30');
  const [avgPrice, setAvgPrice] = useState<number>(35);

  // Tab 2: 法人及营业执照 (Matching 门店入驻02.png)
  const [licenseImageUrl, setLicenseImageUrl] = useState<string>('');
  const [hygienePermitUrl, setHygienePermitUrl] = useState<string>('');
  const [idCardFrontUrl, setIdCardFrontUrl] = useState<string>('');
  const [idCardBackUrl, setIdCardBackUrl] = useState<string>('');
  const [legalPerson, setLegalPerson] = useState('');
  const [legalPersonPhone, setLegalPersonPhone] = useState('');
  const [settlementType, setSettlementType] = useState<'对公银行账户' | '法人微信商户号' | '银行卡直连'>('对公银行账户');
  const [settlementAccount, setSettlementAccount] = useState('');
  const [bankBranch, setBankBranch] = useState('中国招商银行深圳高新园支行');

  // Tab 3: 门店照片上传 (Matching 门店入驻03.png)
  const [storeFrontImageUrl, setStoreFrontImageUrl] = useState<string>('');
  const [indoorImageUrl, setIndoorImageUrl] = useState<string>('');
  const [cashierImageUrl, setCashierImageUrl] = useState<string>('');

  // Agent Chain Binding & Commission split
  const [selectedL1, setSelectedL1] = useState(
    boundAgent.role === 'LEVEL_1' ? boundAgent.id : (accounts.find(a => a.role === 'LEVEL_1')?.id || 'usr_l1_sz')
  );
  const [selectedL2, setSelectedL2] = useState(
    boundAgent.role === 'LEVEL_2' ? boundAgent.id : (accounts.find(a => a.role === 'LEVEL_2')?.id || '')
  );
  const [selectedPartner, setSelectedPartner] = useState(
    boundAgent.role === 'INVESTMENT_AGENT' || boundAgent.role === 'PARTNER'
      ? boundAgent.id
      : (accounts.find(a => a.role === 'INVESTMENT_AGENT' || a.role === 'PARTNER')?.id || '')
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Preset sample images for demo experience
  const handleFillSampleDocs = () => {
    setLicenseImageUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80');
    setHygienePermitUrl('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80');
    setIdCardFrontUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80');
    setIdCardBackUrl('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80');
    if (!legalPerson) setLegalPerson(contactName || '林嘉豪');
    if (!legalPersonPhone) setLegalPersonPhone(phone || '13800138000');
    if (!settlementAccount) setSettlementAccount('7559182938102938');
    showToast('已一键填入样例营业执照与法人资质信息');
  };

  const handleFillSamplePhotos = () => {
    setStoreFrontImageUrl('https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&auto=format&fit=crop&q=80');
    setIndoorImageUrl('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80');
    setCashierImageUrl('https://images.unsplash.com/photo-1556740758-90de374c12ad?w=800&auto=format&fit=crop&q=80');
    showToast('已一键填入门头、店内环境及收银台样例高清照片');
  };

  const handleSaveDraft = () => {
    showToast('门店申报草稿已暂时保存在本地');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!storeName || !contactName || !phone) {
      setActiveTab(1);
      alert('请完整填写门店基础信息（门店招牌名称、店长负责人及联系手机）');
      return;
    }

    const l1Acc = accounts.find(a => a.id === selectedL1);
    const l2Acc = accounts.find(a => a.id === selectedL2);
    const partnerAcc = accounts.find(a => a.id === selectedPartner);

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

    addStore({
      storeName,
      merchantName: merchantName || storeName,
      industry,
      isChain: isChain === 'chain',
      chainHeadStore: isChain === 'chain' ? chainHeadStore : undefined,
      merchantType,
      licenseNumber: licenseNumber || '91440300MA5H' + Math.floor(100000 + Math.random() * 900000) + 'X',
      region,
      address,
      contactName,
      phone,
      businessHours,
      avgPrice,
      legalPerson: legalPerson || contactName,
      licenseImageUrl: licenseImageUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
      hygienePermitUrl: hygienePermitUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
      idCardFrontUrl,
      idCardBackUrl,
      storeFrontImageUrl: storeFrontImageUrl || 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&auto=format&fit=crop&q=80',
      indoorImageUrl: indoorImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80',
      cashierImageUrl: cashierImageUrl || 'https://images.unsplash.com/photo-1556740758-90de374c12ad?w=800&auto=format&fit=crop&q=80',
      settlementType,
      settlementAccount: settlementAccount || '622202' + Math.floor(1000000000 + Math.random() * 9000000000),
      bankBranch,
      tableCount: 16,
      deviceCount: 16,
      speakerSn: `PJS-SPK-${Math.floor(100000 + Math.random() * 900000)}`,
      qrCodeStands: 16,
      printerCount: 2,
      hardwareDeposit: 0,
      level1AgentId: l1Acc?.id || 'usr_l1_sz',
      level1AgentName: l1Acc?.name || '深圳福田总代 (深圳市华盛代理运营中心)',
      level2AgentId: l2Acc?.id,
      level2AgentName: l2Acc?.name,
      partnerId: partnerAcc?.id,
      partnerName: partnerAcc?.name,
      commissionRate: 0.03,
      splitModel: 'GMV_PERCENTAGE',
      platformRate: 0.005,
      level1Rate: 0.015,
      level2Rate: 0.006,
      partnerRate: 0.004,
      businessSplitRules: defaultSplitRules,
      dailyAverageOrders: 120,
      dailyAverageGMV: 3600,
      status: 'active',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full p-6 shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        {/* Modal Header (Matching 门店入驻01.png) */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3.5 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
              入
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-900 text-base">实体门店入驻资料申报系统</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  本地生活线上自动化审核
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                请完整、合规填写以下四大板块资料，以通过线上自动化审核流转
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
          <div className="mb-3 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-md animate-in fade-in">
            <Check className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Two-Column Layout: Left Vertical Navigation + Right Content */}
        <div className="flex-1 flex gap-5 overflow-hidden text-xs">
          {/* Left Navigation Sidebar (Matching 门店入驻01.png) */}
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
                  基础设置、定位地址、运营开关及外卖配置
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
                  负责人姓名、联络手机、结算账户与营业特许执照资质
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
                  LOGO、门头顶图、点单引导码、特色图册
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

          {/* Right Content Form Area */}
          <div className="flex-1 overflow-y-auto pr-1">
            {/* TAB 1: 门店基础信息 (Matching 门店入驻01.png) */}
            {activeTab === 1 && (
              <div className="space-y-4">
                {/* 所属行业 */}
                <div>
                  <label className="block font-bold text-gray-800 mb-1">
                    <span className="text-red-500 font-black">* </span>所属行业
                  </label>
                  <select
                    value={industry}
                    onChange={e => setIndustry(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="餐饮美食">餐饮美食 (中餐/正餐/地方菜系)</option>
                    <option value="饮品甜品">饮品鲜果 (茶饮/咖啡/烘焙甜品)</option>
                    <option value="特色烧烤">特色烧烤 (炭火烧烤/烤肉/居酒屋)</option>
                    <option value="火锅餐饮">火锅餐饮 (川渝火锅/潮汕牛肉/串串)</option>
                    <option value="快餐小吃">快餐小吃 (粉面米线/中西简餐/熟食)</option>
                    <option value="生鲜水果">生鲜水果 (生鲜超市/果蔬卖场)</option>
                    <option value="日韩料理">日韩料理 (料理刺身/韩式料理)</option>
                  </select>
                  <p className="text-[10px] text-gray-400 mt-1">
                    选择店铺的主营行业与经营类目
                  </p>
                </div>

                {/* 是否连锁店 / 连锁企业 */}
                <div>
                  <label className="block font-bold text-gray-800 mb-1">
                    <span className="text-red-500 font-black">* </span>是否连锁店 / 连锁企业
                  </label>
                  <div className="flex items-center gap-6 p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="isChain"
                        checked={isChain === 'single'}
                        onChange={() => setIsChain('single')}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="font-bold text-gray-800">单店</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="isChain"
                        checked={isChain === 'chain'}
                        onChange={() => setIsChain('chain')}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="font-bold text-gray-800">连锁</span>
                    </label>

                    {isChain === 'chain' && (
                      <div className="flex items-center gap-2 flex-1">
                        <span className="text-gray-500 whitespace-nowrap">选择所属总店：</span>
                        <select
                          value={chainHeadStore}
                          onChange={e => setChainHeadStore(e.target.value)}
                          className="px-2.5 py-1 border border-gray-300 rounded bg-white text-xs flex-1"
                        >
                          <option value="霸王茶姬中国总部">霸王茶姬中国总部</option>
                          <option value="木屋烧烤总店">木屋烧烤连锁事业部</option>
                          <option value="蜀大侠火锅总部">蜀大侠火锅连锁总店</option>
                          <option value="陶陶居广州总部">陶陶居餐饮集团</option>
                        </select>
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">
                    如选择'连锁'没有总店，第一次入驻默认认为总店。
                  </p>
                </div>

                {/* 商户类型 */}
                <div>
                  <label className="block font-bold text-gray-800 mb-1">
                    <span className="text-red-500 font-black">* </span>商户类型
                  </label>
                  <select
                    value={merchantType}
                    onChange={e => setMerchantType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="个体工商户">个体工商户 (持个体工商户营业执照)</option>
                    <option value="企业商户">企业商户 (有限责任公司/股份公司)</option>
                    <option value="小微商户">小微商户 (无营业执照/个人摊位小微经营)</option>
                  </select>
                </div>

                {/* 商家名称 */}
                <div>
                  <label className="block font-bold text-gray-800 mb-1">
                    <span className="text-red-500 font-black">* </span>商家名称
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="请填写营业执照名称"
                    value={merchantName}
                    onChange={e => setMerchantName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">
                    请填写营业执照名称
                  </p>
                </div>

                {/* 统一社会信用代码 */}
                <div>
                  <label className="block font-bold text-gray-800 mb-1">
                    <span className="text-red-500 font-black">* </span>统一社会信用代码
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="请输入统一社会信用代码"
                    value={licenseNumber}
                    onChange={e => setLicenseNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">
                    如个体户没有统一社会信用代码，请填法人身份证号
                  </p>
                </div>

                {/* 门店名称与经营定位 */}
                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-gray-100">
                  <div>
                    <label className="block font-bold text-gray-800 mb-1">
                      <span className="text-red-500 font-black">* </span>门店招牌全称
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="例如: 霸王茶姬 (科技园高新旗舰店)"
                      value={storeName}
                      onChange={e => setStoreName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-800 mb-1">人均客单价 (元)</label>
                    <input
                      type="number"
                      value={avgPrice}
                      onChange={e => setAvgPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-bold text-emerald-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-800 mb-1">
                      <span className="text-red-500 font-black">* </span>店长/负责人姓名
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="如: 林店长"
                      value={contactName}
                      onChange={e => setContactName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-800 mb-1">
                      <span className="text-red-500 font-black">* </span>联系手机号码
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="如: 13800138000"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-gray-800 mb-1">经营省市区</label>
                    <input
                      type="text"
                      value={region}
                      onChange={e => setRegion(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block font-bold text-gray-800 mb-1">详细门牌经营地址</label>
                    <input
                      type="text"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      placeholder="街道/门牌号/商铺编号"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: 法人及营业执照 (Matching 门店入驻02.png) */}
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
                <div className="grid grid-cols-2 gap-4">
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

                  <div className="grid grid-cols-2 gap-4">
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

                {/* 法人代表姓名 & 结算账户 */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block font-bold text-gray-800 mb-1">
                      <span className="text-red-500 font-black">* </span>法人代表姓名
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="如: 林嘉豪"
                      value={legalPerson}
                      onChange={e => setLegalPerson(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-800 mb-1">法人联系手机</label>
                    <input
                      type="tel"
                      placeholder="如: 13800138000"
                      value={legalPersonPhone}
                      onChange={e => setLegalPersonPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-gray-800 mb-1">结算收款通道</label>
                    <select
                      value={settlementType}
                      onChange={e => setSettlementType(e.target.value as any)}
                      className="w-full px-2.5 py-2 border border-gray-300 rounded-lg text-xs bg-white"
                    >
                      <option value="对公银行账户">对公银行账户</option>
                      <option value="法人微信商户号">法人微信商户号</option>
                      <option value="银行卡直连">银行卡直连</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block font-bold text-gray-800 mb-1">
                      结算银行账号 / 特约商户号 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="请输入结算账号"
                      value={settlementAccount}
                      onChange={e => setSettlementAccount(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-800 mb-1">开户银行 / 支行全称</label>
                  <input
                    type="text"
                    value={bankBranch}
                    onChange={e => setBankBranch(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: 门店照片上传 (Matching 门店入驻03.png) */}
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
                <div className="grid grid-cols-3 gap-3">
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

                  {/* 点单收银/LOGO照片 */}
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center bg-gray-50/50 hover:border-emerald-500 transition-colors min-h-[220px] flex flex-col items-center justify-center">
                    {cashierImageUrl ? (
                      <div className="relative group w-full">
                        <img
                          src={cashierImageUrl}
                          alt="收银台/LOGO照片"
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
                        <div className="font-bold text-gray-800 text-xs">点单收银/LOGO照片</div>
                        <p className="text-[10px] text-gray-400">
                          (收银台及LOGO展示)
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

        {/* Modal Footer Controls (Matching 门店入驻01/02/03.png) */}
        <div className="flex items-center justify-end gap-3 pt-3.5 mt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 rounded-xl transition-colors"
          >
            取消
          </button>

          <button
            type="button"
            onClick={handleSaveDraft}
            className="px-5 py-2 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            暂时保存
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="px-6 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            提交入驻审核
          </button>
        </div>
      </div>
    </div>
  );
};
