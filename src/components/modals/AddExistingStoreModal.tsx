import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { UserAccount, YinshengStatus } from '../../types';
import {
  X,
  Store,
  Search,
  CheckCircle2,
  Building2,
  MapPin,
  ShieldCheck,
  Plus,
  Check
} from 'lucide-react';

interface AddExistingStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  presetAgent?: UserAccount;
}

interface CandidateStore {
  id: string;
  storeName: string;
  merchantName: string;
  category: string;
  province: string;
  city: string;
  district: string;
  region: string;
  address: string;
  creditCode: string;
  legalPerson: string;
  contactPhone: string;
  deviceCount: number;
  yinshengStatus: YinshengStatus;
  merchantType: '企业商户' | '个体工商户';
}

const CANDIDATE_EXISTING_STORES: CandidateStore[] = [
  {
    id: 'cand_store_01',
    storeName: '探鱼·鲜青椒爽麻烤鱼 (万象天地店)',
    merchantName: '深圳市探鱼餐饮管理有限公司',
    category: '特色烧烤',
    province: '广东省',
    city: '深圳市',
    district: '南山区',
    region: '广东省 深圳市 南山区',
    address: '粤海街道大冲社区万象天地NL419号',
    creditCode: '91440300MA5EX00188',
    legalPerson: '王长林',
    contactPhone: '13823456701',
    deviceCount: 3,
    yinshengStatus: 'PASSED',
    merchantType: '企业商户',
  },
  {
    id: 'cand_store_02',
    storeName: '小龙坎老火锅 (车公庙旗舰店)',
    merchantName: '深圳小龙坎餐饮服务有限公司',
    category: '火锅餐饮',
    province: '广东省',
    city: '深圳市',
    district: '福田区',
    region: '广东省 深圳市 福田区',
    address: '沙头街道车公庙泰然九路皇冠科技园首层',
    creditCode: '91440300MA5FY00299',
    legalPerson: '陈志强',
    contactPhone: '13912345602',
    deviceCount: 4,
    yinshengStatus: 'PASSED',
    merchantType: '企业商户',
  },
  {
    id: 'cand_store_03',
    storeName: '西贝莜面村 (益田假日广场店)',
    merchantName: '深圳西贝餐饮管理有限责任公司',
    category: '快餐简餐',
    province: '广东省',
    city: '深圳市',
    district: '南山区',
    region: '广东省 深圳市 南山区',
    address: '深南大道9028号益田假日广场B2层',
    creditCode: '91440300MA5GZ00310',
    legalPerson: '贾文波',
    contactPhone: '13788990003',
    deviceCount: 2,
    yinshengStatus: 'NOT_SUBMITTED',
    merchantType: '企业商户',
  },
  {
    id: 'cand_store_04',
    storeName: '木屋烧烤 (高新园中区店)',
    merchantName: '深圳正品木屋餐饮服务部',
    category: '特色烧烤',
    province: '广东省',
    city: '深圳市',
    district: '南山区',
    region: '广东省 深圳市 南山区',
    address: '高新南一道科技园商业街08号商铺',
    creditCode: '92440300MA5HA00422',
    legalPerson: '隋政军',
    contactPhone: '13611223304',
    deviceCount: 2,
    yinshengStatus: 'PASSED',
    merchantType: '个体工商户',
  },
  {
    id: 'cand_store_05',
    storeName: '喜茶 HEYTEA (深圳万象城黑金店)',
    merchantName: '深圳喜茶餐饮管理服务有限公司',
    category: '饮品甜品',
    province: '广东省',
    city: '深圳市',
    district: '罗湖区',
    region: '广东省 深圳市 罗湖区',
    address: '宝安南路1881号华润万象城一期一层188号',
    creditCode: '91440300MA5IB00533',
    legalPerson: '聂云宸',
    contactPhone: '13566778805',
    deviceCount: 2,
    yinshengStatus: 'PASSED',
    merchantType: '企业商户',
  },
  {
    id: 'cand_store_06',
    storeName: '费大厨辣椒炒肉 (华强北九方店)',
    merchantName: '深圳费大厨餐饮管理服务有限公司',
    category: '快餐简餐',
    province: '广东省',
    city: '深圳市',
    district: '福田区',
    region: '广东省 深圳市 福田区',
    address: '中航路1号华强北九方购物中心L5层',
    creditCode: '91440300MA5JC00644',
    legalPerson: '费良慧',
    contactPhone: '13422334406',
    deviceCount: 3,
    yinshengStatus: 'NOT_SUBMITTED',
    merchantType: '企业商户',
  },
  {
    id: 'cand_store_07',
    storeName: '八合里牛肉火锅 (南山海岸城店)',
    merchantName: '深圳市八合里海记餐饮管理有限公司',
    category: '火锅餐饮',
    province: '广东省',
    city: '深圳市',
    district: '南山区',
    region: '广东省 深圳市 南山区',
    address: '文心五路33号海岸城购物中心B1层023号',
    creditCode: '91440300MA5LE00755',
    legalPerson: '林成新',
    contactPhone: '13399887707',
    deviceCount: 4,
    yinshengStatus: 'PASSED',
    merchantType: '企业商户',
  },
  {
    id: 'cand_store_08',
    storeName: '奈雪的茶 (深业上城旗舰店)',
    merchantName: '深圳市奈雪餐饮管理有限公司',
    category: '饮品甜品',
    province: '广东省',
    city: '深圳市',
    district: '福田区',
    region: '广东省 深圳市 福田区',
    address: '皇岗路5001号深业上城小镇南区二楼',
    creditCode: '91440300MA5KD00866',
    legalPerson: '彭心',
    contactPhone: '13144556608',
    deviceCount: 2,
    yinshengStatus: 'PASSED',
    merchantType: '企业商户',
  },
  {
    id: 'cand_store_09',
    storeName: '陶陶居酒家 (广州天河正佳广场店)',
    merchantName: '广州陶陶居饮食有限公司',
    category: '快餐简餐',
    province: '广东省',
    city: '广州市',
    district: '天河区',
    region: '广东省 广州市 天河区',
    address: '天河路228号正佳广场六楼6C059铺',
    creditCode: '91440101MA59B8821N',
    legalPerson: '尹江波',
    contactPhone: '13922110099',
    deviceCount: 4,
    yinshengStatus: 'PASSED',
    merchantType: '企业商户',
  },
  {
    id: 'cand_store_10',
    storeName: '蛙来哒炭烧牛蛙 (宝安壹方城店)',
    merchantName: '深圳市蛙来哒餐饮管理有限公司',
    category: '特色烧烤',
    province: '广东省',
    city: '深圳市',
    district: '宝安区',
    region: '广东省 深圳市 宝安区',
    address: '新安街道新湖路99号壹方城购物中心L4层032号',
    creditCode: '91440300MA5MN9920K',
    legalPerson: '罗清',
    contactPhone: '13688776610',
    deviceCount: 3,
    yinshengStatus: 'PASSED',
    merchantType: '企业商户',
  },
];

export const AddExistingStoreModal: React.FC<AddExistingStoreModalProps> = ({
  isOpen,
  onClose,
  presetAgent,
}) => {
  const { currentUser, accounts, stores, addStore, addUnifiedAudit, accessibleStores, viewMode } = useApp();
  const isMobile = viewMode === 'MOBILE';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedProvince, setSelectedProvince] = useState('ALL');
  const [selectedCity, setSelectedCity] = useState('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync state when modal opens or preset changes
  useEffect(() => {
    if (isOpen) {
      setSelectedCandidateId(null);
      setSearchTerm('');
      setSelectedCategory('ALL');
      setSelectedProvince('ALL');
      setSelectedCity('ALL');
      setSelectedDistrict('ALL');
    }
  }, [isOpen, presetAgent, currentUser.id]);

  // Cascading province / city / district options
  const provinceOptions = useMemo(() => {
    const set = new Set(CANDIDATE_EXISTING_STORES.map(s => s.province));
    return Array.from(set);
  }, []);

  const cityOptions = useMemo(() => {
    const filtered = selectedProvince === 'ALL'
      ? CANDIDATE_EXISTING_STORES
      : CANDIDATE_EXISTING_STORES.filter(s => s.province === selectedProvince);
    return Array.from(new Set(filtered.map(s => s.city)));
  }, [selectedProvince]);

  const districtOptions = useMemo(() => {
    const filtered = CANDIDATE_EXISTING_STORES.filter(s => {
      const matchP = selectedProvince === 'ALL' || s.province === selectedProvince;
      const matchC = selectedCity === 'ALL' || s.city === selectedCity;
      return matchP && matchC;
    });
    return Array.from(new Set(filtered.map(s => s.district)));
  }, [selectedProvince, selectedCity]);

  if (!isOpen) return null;

  // Filter candidates not already in accessible stores by name
  const existingNames = new Set(accessibleStores.map(s => s.storeName));

  const filteredCandidates = CANDIDATE_EXISTING_STORES.filter(store => {
    const isAlreadyAdded = existingNames.has(store.storeName);
    const matchSearch =
      store.storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.merchantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.creditCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = selectedCategory === 'ALL' || store.category === selectedCategory;
    const matchProvince = selectedProvince === 'ALL' || store.province === selectedProvince;
    const matchCity = selectedCity === 'ALL' || store.city === selectedCity;
    const matchDistrict = selectedDistrict === 'ALL' || store.district === selectedDistrict;
    return matchSearch && matchCategory && matchProvince && matchCity && matchDistrict && !isAlreadyAdded;
  });

  const categories = ['ALL', '饮品甜品', '特色烧烤', '火锅餐饮', '快餐简餐'];

  // Identify selected candidate and target agent
  const selectedCandidate = CANDIDATE_EXISTING_STORES.find(c => c.id === selectedCandidateId);
  const targetAgent = presetAgent || currentUser;

  const handleConfirmAdd = () => {
    if (!selectedCandidate) {
      return;
    }

    // Determine agent hierarchy chain according to direct level binding
    let finalL1Id = '';
    let finalL1Name = '';
    let finalL2Id: string | undefined = undefined;
    let finalL2Name: string | undefined = undefined;
    let finalPartnerId: string | undefined = undefined;
    let finalPartnerName: string | undefined = undefined;

    if (targetAgent.role === 'LEVEL_1') {
      finalL1Id = targetAgent.id;
      finalL1Name = targetAgent.name;
    } else if (targetAgent.role === 'LEVEL_2') {
      finalL2Id = targetAgent.id;
      finalL2Name = targetAgent.name;
      const parentL1 = accounts.find(a => a.id === targetAgent.parentId) || accounts.find(a => a.role === 'LEVEL_1');
      if (parentL1) {
        finalL1Id = parentL1.id;
        finalL1Name = parentL1.name;
      } else {
        finalL1Id = targetAgent.parentId || 'usr_l1_sz';
        finalL1Name = targetAgent.parentName || '直属一级代理商';
      }
    } else if (targetAgent.role === 'INVESTMENT_AGENT' || targetAgent.role === 'PARTNER') {
      finalPartnerId = targetAgent.id;
      finalPartnerName = targetAgent.name;
      const parentL2 = accounts.find(a => a.id === targetAgent.parentId);
      if (parentL2) {
        finalL2Id = parentL2.id;
        finalL2Name = parentL2.name;
        const parentL1 = accounts.find(a => a.id === parentL2.parentId) || accounts.find(a => a.role === 'LEVEL_1');
        if (parentL1) {
          finalL1Id = parentL1.id;
          finalL1Name = parentL1.name;
        }
      } else {
        const parentL1 = accounts.find(a => a.id === targetAgent.parentId) || accounts.find(a => a.role === 'LEVEL_1');
        if (parentL1) {
          finalL1Id = parentL1.id;
          finalL1Name = parentL1.name;
        }
      }
    } else {
      finalL1Id = 'usr_hq_admin';
      finalL1Name = '拼就乐总部直营';
    }

    if (!finalL1Id) {
      const fallbackL1 = accounts.find(a => a.role === 'LEVEL_1');
      finalL1Id = fallbackL1 ? fallbackL1.id : targetAgent.id;
      finalL1Name = fallbackL1 ? fallbackL1.name : targetAgent.name;
    }

    const newStoreId = `M${Math.floor(10820 + stores.length + Math.random() * 100)}`;

    addStore({
      id: newStoreId,
      storeName: selectedCandidate.storeName,
      merchantName: selectedCandidate.merchantName,
      industry: selectedCandidate.category,
      category: selectedCandidate.category,
      isChain: false,
      merchantType: selectedCandidate.merchantType,
      licenseNumber: selectedCandidate.creditCode,
      province: selectedCandidate.province,
      city: selectedCandidate.city,
      district: selectedCandidate.district,
      region: selectedCandidate.region,
      address: selectedCandidate.address,
      contactName: selectedCandidate.legalPerson,
      phone: selectedCandidate.contactPhone,
      legalPerson: selectedCandidate.legalPerson,
      tableCount: 12,
      deviceCount: selectedCandidate.deviceCount,
      speakerSn: `PJS-SPK-${Math.floor(100000 + Math.random() * 900000)}`,
      qrCodeStands: 12,
      printerCount: 1,
      hardwareDeposit: 0,
      yinshengStatus: selectedCandidate.yinshengStatus,
      status: 'pending_audit',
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
      dailyAverageOrders: 100,
      dailyAverageGMV: 3000,
    });

    // Submit store binding audit to Platform Audit Center & My Submitted Audits
    addUnifiedAudit({
      category: 'STORE_ONBOARD_AUDIT',
      title: `${selectedCandidate.storeName} 未绑定门店归属绑定审核`,
      targetId: newStoreId,
      targetName: selectedCandidate.storeName,
      targetDetail: `门店编号: ${newStoreId} | 业务类型: APP自主入驻门店绑定 | 申请绑定代理: ${targetAgent.name} | 区域: ${selectedCandidate.region} | 法人: ${selectedCandidate.legalPerson} (${selectedCandidate.contactPhone})`,
      applicantId: currentUser.id,
      applicantName: currentUser.name,
      applicantRole: currentUser.role,
      tag: 'APP未绑定门店 · 申请归属绑定待审',
      dataPayload: {
        bindType: 'STORE_BIND',
        storeCode: newStoreId,
        storeName: selectedCandidate.storeName,
        merchantName: selectedCandidate.merchantName,
        industry: selectedCandidate.category,
        category: selectedCandidate.category,
        isChain: false,
        merchantType: selectedCandidate.merchantType,
        licenseNumber: selectedCandidate.creditCode,
        province: selectedCandidate.province,
        city: selectedCandidate.city,
        district: selectedCandidate.district,
        region: selectedCandidate.region,
        address: selectedCandidate.address,
        operatorLegalPerson: selectedCandidate.legalPerson,
        legalPerson: selectedCandidate.legalPerson,
        legalPhone: selectedCandidate.contactPhone,
        contactPhone: selectedCandidate.contactPhone,
        merchantPhone: selectedCandidate.contactPhone,
        boundAgentId: targetAgent.id,
        boundAgentName: targetAgent.name,
        level1AgentName: finalL1Name,
        level1AgentCode: finalL1Id,
        level2AgentName: finalL2Name,
        level2AgentCode: finalL2Id,
        partnerName: finalPartnerName,
        partnerCode: finalPartnerId,
      },
    });

    setToastMessage(`已提交【${selectedCandidate.storeName}】绑定至【${targetAgent.name}】的申请，等待平台风控审核！`);
    setTimeout(() => {
      setToastMessage(null);
      onClose();
    }, 1200);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center bg-slate-900/50 backdrop-blur-xs ${
        isMobile
          ? 'items-end p-0 mobile-bottom-sheet-overlay'
          : 'items-center p-2 sm:p-4'
      }`}
    >
      <div
        className={`bg-white shadow-xl border border-slate-200 flex flex-col overflow-hidden text-slate-800 ${
          isMobile
            ? 'w-full max-w-full h-[95%] max-h-[95%] rounded-t-3xl rounded-b-none text-xs'
            : 'max-w-3xl w-full max-h-[90vh] rounded-2xl'
        }`}
      >
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-base text-slate-900">
                  添加未绑定的门店
                </h3>
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  APP自主入驻池
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                通过拼就乐APP直接入驻的商户门店，通过这里做个归属代理绑定并提交平台审核
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Toast */}
        {toastMessage && (
          <div className="mx-6 mt-3 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Filter & Province/City/District Row */}
        <div className="px-3.5 py-2.5 sm:px-6 sm:py-3 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 shrink-0">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="输入门店名称 / 营业主体 / 统一信用代码..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none text-slate-900"
            />
          </div>

          {/* 省市区 筛选 */}
          <div className="flex items-center gap-1.5 text-xs flex-wrap">
            <span className="text-slate-600 font-medium whitespace-nowrap flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              省市区:
            </span>
            <select
              value={selectedProvince}
              onChange={e => {
                setSelectedProvince(e.target.value);
                setSelectedCity('ALL');
                setSelectedDistrict('ALL');
              }}
              className="px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-none cursor-pointer"
            >
              <option value="ALL">全部省份</option>
              {provinceOptions.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              value={selectedCity}
              onChange={e => {
                setSelectedCity(e.target.value);
                setSelectedDistrict('ALL');
              }}
              className="px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-none cursor-pointer"
            >
              <option value="ALL">全部城市</option>
              {cityOptions.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={selectedDistrict}
              onChange={e => setSelectedDistrict(e.target.value)}
              className="px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-none cursor-pointer"
            >
              <option value="ALL">全部区县</option>
              {districtOptions.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Chips */}
        <div className="px-3.5 py-2 sm:px-6 sm:py-2 border-b border-slate-100 flex items-center gap-1.5 shrink-0 overflow-x-auto text-xs">
          <span className="text-slate-400 text-[11px] mr-1 shrink-0">分类:</span>
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                selectedCategory === cat
                  ? 'bg-orange-600 text-white font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat === 'ALL' ? '全部' : cat}
            </button>
          ))}
          <span className="ml-auto text-slate-400 text-[11px] shrink-0">
            可选: <strong className="text-slate-700">{filteredCandidates.length}</strong> 家
          </span>
        </div>

        {/* Candidate Stores List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-2.5 sm:space-y-3 bg-slate-50/50">
          {filteredCandidates.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Store className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-medium text-slate-600">未找到符合筛选条件的未绑定门店</p>
              <p className="text-xs text-slate-400 mt-1">
                请尝试切换省市区或更换关键词搜索，或直接使用“本地上传添加”录入新门店资料
              </p>
            </div>
          ) : (
            filteredCandidates.map(candidate => {
              const isSelected = selectedCandidateId === candidate.id;
              return (
                <div
                  key={candidate.id}
                  onClick={() => setSelectedCandidateId(candidate.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-orange-50/70 border-orange-500 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          isSelected
                            ? 'bg-orange-600 border-orange-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>

                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-sm text-slate-900 truncate">
                            {candidate.storeName}
                          </h4>
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">
                            {candidate.category}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                            {candidate.province}·{candidate.city}·{candidate.district}
                          </span>
                          {candidate.yinshengStatus === 'PASSED' ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <ShieldCheck className="w-3 h-3 text-emerald-600" />
                              银盛资质已通
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                              待进件开通
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-slate-500 flex items-center gap-3 flex-wrap">
                          <span>主体: <strong className="text-slate-700">{candidate.merchantName}</strong></span>
                          <span>代码: <span className="font-mono text-slate-600">{candidate.creditCode}</span></span>
                          <span>法人: <span className="text-slate-700">{candidate.legalPerson}</span></span>
                        </div>

                        <div className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{candidate.region} {candidate.address}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500">
            {selectedCandidate ? (
              <span>
                已选中: <strong className="text-slate-900">{selectedCandidate.storeName}</strong>
                <span className="text-slate-400 ml-1">
                  (将绑定至 {targetAgent.name} 并提交风控审核)
                </span>
              </span>
            ) : (
              <span>请在上表中选择需要添加绑定的未绑定门店 (目标代理：{targetAgent.name})</span>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              取消
            </button>

            <button
              type="button"
              disabled={!selectedCandidate}
              onClick={handleConfirmAdd}
              className="px-4 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>添加绑定提交平台审核</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
