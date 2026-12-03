import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { StoreMerchant, UserAccount } from '../../types';
import { formatStoreId, formatAgentId } from '../../utils/permissionUtils';
import {
  X,
  Store,
  Speaker,
  MapPin,
  Building2,
  Percent,
  CheckCircle2,
  Layers,
  CreditCard,
  Calendar,
  Phone,
  User,
  Sliders,
  DollarSign,
  Utensils,
  Bike,
  Monitor,
  Image as ImageIcon,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Pencil,
  Check,
  AlertCircle,
  Search,
  ChevronDown,
  Sparkles,
  ArrowUp,
  RotateCcw,
  Upload,
  Save,
  GitBranch,
  ZoomIn,
  ArrowRight
} from 'lucide-react';

export interface UnifiedAgentItem {
  id: string;
  name: string;
  role: 'HEADQUARTERS' | 'LEVEL_1' | 'LEVEL_2' | 'INVESTMENT_AGENT' | 'PARTNER';
  tierCategory: 'HQ' | 'LEVEL_1' | 'LEVEL_2' | 'PARTNER';
  tierLabel: string; // e.g. "一级城市总代", "二级区域代理", "普通代理/BD", "平台总部直属"
  shortTier: string; // e.g. "一级", "二级", "普代/BD", "平台直属"
  badgeClass: string;
  region?: string;
  parentId?: string;
  parentName?: string;
  phone?: string;
  username?: string;
}

export interface ResolvedChainResult {
  partnerId?: string;
  partnerName?: string;
  level2AgentId?: string;
  level2AgentName?: string;
  level1AgentId?: string;
  level1AgentName?: string;
  directLevelText: string;
  directAgentName: string;
  chainFlow: { name: string; tier: string; isDirectNode?: boolean }[];
  chainString: string;
}

export function computeChainForAgent(
  agent: UnifiedAgentItem | null,
  allAccounts: UserAccount[],
  currentStoreName: string = '本门店'
): ResolvedChainResult {
  if (!agent || agent.tierCategory === 'HQ') {
    return {
      partnerId: undefined,
      partnerName: undefined,
      level2AgentId: undefined,
      level2AgentName: undefined,
      level1AgentId: undefined,
      level1AgentName: undefined,
      directLevelText: '拼就乐平台直辖',
      directAgentName: '拼就乐平台总部',
      chainFlow: [
        { name: '拼就乐平台总部', tier: '平台总部', isDirectNode: true },
        { name: currentStoreName, tier: '门店' },
      ],
      chainString: `拼就乐平台总部 ➔ ${currentStoreName}`,
    };
  }

  if (agent.tierCategory === 'PARTNER') {
    const pId = agent.id;
    const pName = agent.name;
    let l2Id: string | undefined = undefined;
    let l2Name: string | undefined = undefined;
    let l1Id: string | undefined = undefined;
    let l1Name: string | undefined = undefined;

    if (agent.parentId) {
      const parent = allAccounts.find(a => a.id === agent.parentId);
      if (parent) {
        if (parent.role === 'LEVEL_2' || parent.levelName?.includes('二级')) {
          l2Id = parent.id;
          l2Name = parent.name;
          if (parent.parentId) {
            const grandParent = allAccounts.find(a => a.id === parent.parentId);
            if (
              grandParent &&
              (grandParent.role === 'LEVEL_1' ||
                grandParent.levelName?.includes('一级') ||
                grandParent.role === 'HEADQUARTERS')
            ) {
              l1Id = grandParent.id;
              l1Name = grandParent.name;
            }
          }
        } else if (
          parent.role === 'LEVEL_1' ||
          parent.levelName?.includes('一级') ||
          parent.role === 'HEADQUARTERS'
        ) {
          l1Id = parent.id;
          l1Name = parent.name;
        }
      }
    }

    const flow: { name: string; tier: string; isDirectNode?: boolean }[] = [
      { name: '拼就乐平台', tier: '平台' },
    ];
    if (l1Name) {
      flow.push({ name: l1Name, tier: '一级总代' });
    }
    if (l2Name) {
      flow.push({ name: l2Name, tier: '二级代理' });
    }
    flow.push({ name: pName, tier: '基层普通代理/BD', isDirectNode: true });
    flow.push({ name: currentStoreName, tier: '门店' });

    return {
      partnerId: pId,
      partnerName: pName,
      level2AgentId: l2Id,
      level2AgentName: l2Name,
      level1AgentId: l1Id,
      level1AgentName: l1Name,
      directLevelText: `基层普通代理/BD：${pName}`,
      directAgentName: pName,
      chainFlow: flow,
      chainString: flow.map(f => f.name).join(' ➔ '),
    };
  }

  if (agent.tierCategory === 'LEVEL_2') {
    const l2Id = agent.id;
    const l2Name = agent.name;
    let l1Id: string | undefined = undefined;
    let l1Name: string | undefined = undefined;

    if (agent.parentId) {
      const parent = allAccounts.find(a => a.id === agent.parentId);
      if (
        parent &&
        (parent.role === 'LEVEL_1' ||
          parent.levelName?.includes('一级') ||
          parent.role === 'HEADQUARTERS')
      ) {
        l1Id = parent.id;
        l1Name = parent.name;
      }
    }

    const flow: { name: string; tier: string; isDirectNode?: boolean }[] = [
      { name: '拼就乐平台', tier: '平台' },
    ];
    if (l1Name) {
      flow.push({ name: l1Name, tier: '一级总代' });
    }
    flow.push({ name: l2Name, tier: '二级区域代理', isDirectNode: true });
    flow.push({ name: currentStoreName, tier: '门店 (直属二级，无基层BD)' });

    return {
      partnerId: undefined,
      partnerName: undefined,
      level2AgentId: l2Id,
      level2AgentName: l2Name,
      level1AgentId: l1Id,
      level1AgentName: l1Name,
      directLevelText: `中层二级区域代理：${l2Name}`,
      directAgentName: l2Name,
      chainFlow: flow,
      chainString: flow.map(f => f.name).join(' ➔ '),
    };
  }

  if (agent.tierCategory === 'LEVEL_1') {
    const l1Id = agent.id;
    const l1Name = agent.name;

    const flow: { name: string; tier: string; isDirectNode?: boolean }[] = [
      { name: '拼就乐平台', tier: '平台' },
      { name: l1Name, tier: '一级城市总代', isDirectNode: true },
      { name: currentStoreName, tier: '门店 (直辖一级，无二级/BD)' },
    ];

    return {
      partnerId: undefined,
      partnerName: undefined,
      level2AgentId: undefined,
      level2AgentName: undefined,
      level1AgentId: l1Id,
      level1AgentName: l1Name,
      directLevelText: `高层一级城市总代：${l1Name}`,
      directAgentName: l1Name,
      chainFlow: flow,
      chainString: flow.map(f => f.name).join(' ➔ '),
    };
  }

  return {
    partnerId: undefined,
    partnerName: undefined,
    level2AgentId: undefined,
    level2AgentName: undefined,
    level1AgentId: undefined,
    level1AgentName: undefined,
    directLevelText: '拼就乐平台直属',
    directAgentName: '拼就乐平台总部',
    chainFlow: [
      { name: '拼就乐平台总部', tier: '平台总部', isDirectNode: true },
      { name: currentStoreName, tier: '门店' },
    ],
    chainString: `拼就乐平台总部 ➔ ${currentStoreName}`,
  };
}




interface StoreDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreMerchant | null;
  onOpenSplitConfig?: (store: StoreMerchant) => void;
  onOpenDelete?: (store: StoreMerchant) => void;
}

export const StoreDetailModal: React.FC<StoreDetailModalProps> = ({
  isOpen,
  onClose,
  store: initialStore,
  onOpenSplitConfig,
  onOpenDelete
}) => {
  const { viewMode, stores, accounts, unifiedAudits, updateStore, currentUser } = useApp();
  const store = (initialStore && stores.find(s => s.id === initialStore.id)) || initialStore;
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobileDevice = viewMode === 'MOBILE' || windowWidth < 768;
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // 拼就乐平台账户特权检测 (平台总部超管 / 平台管理中心)
  const isPlatformAdmin =
    currentUser.role === 'HEADQUARTERS' ||
    Boolean(currentUser.name?.includes('拼就乐')) ||
    Boolean(currentUser.levelName?.includes('拼就乐')) ||
    currentUser.username === 'pjl_admin';

  // 渠道归属及代理商链路编辑状态 (全层级单列表简化选择模式)
  const [isEditingChain, setIsEditingChain] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('usr_hq_admin');
  const [searchAgentQuery, setSearchAgentQuery] = useState('');
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<'ALL' | 'PARTNER' | 'LEVEL_2' | 'LEVEL_1' | 'HQ'>('ALL');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [saveErrorMsg, setSaveErrorMsg] = useState('');

  // 门店资料信息编辑状态 (与“驳回”状态下重新编辑门店资料逻辑与内容 1:1 完全一致)
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [storeOnboardTab, setStoreOnboardTab] = useState<1 | 2 | 3>(1);
  const [showPassword, setShowPassword] = useState(true);
  const [profileSaveSuccessMsg, setProfileSaveSuccessMsg] = useState('');
  const [selectedSettlementBiz, setSelectedSettlementBiz] = useState<'dineIn' | 'takeaway' | 'cashier'>('dineIn');

  // Step 1: 门店基础信息 (14项全量字段 + LOGO + 简介)
  const [storeCode, setStoreCode] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeLogo, setStoreLogo] = useState('');
  const [industryLabel, setIndustryLabel] = useState('餐饮美食');
  const [isChain, setIsChain] = useState<boolean>(false);
  const [merchantTypeLabel, setMerchantTypeLabel] = useState<'个体工商户' | '企业商户' | '小微商户'>('企业商户');
  const [businessLicenseNo, setBusinessLicenseNo] = useState('');
  const [establishedDate, setEstablishedDate] = useState('');
  const [businessHours, setBusinessHours] = useState('');
  const [legalPersonName, setLegalPersonName] = useState('');
  const [legalPersonPhone, setLegalPersonPhone] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [province, setProvince] = useState('广东省');
  const [city, setCity] = useState('深圳市');
  const [district, setDistrict] = useState('南山区');
  const [address, setAddress] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [description, setDescription] = useState('');
  const [storeLoginUsername, setStoreLoginUsername] = useState('');
  const [storeLoginPassword, setStoreLoginPassword] = useState('');

  // Step 2: 法人、营业执照资质与结算账户 (4项实名结算信息 + 4张核心资质证照)
  const [legalPersonIdCard, setLegalPersonIdCard] = useState('');
  const [bankAccountNo, setBankAccountNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccountName, setBankAccountName] = useState('');
  const [licenseImageUrl, setLicenseImageUrl] = useState('');
  const [hygienePermitUrl, setHygienePermitUrl] = useState('');
  const [idCardFrontUrl, setIdCardFrontUrl] = useState('');
  const [idCardBackUrl, setIdCardBackUrl] = useState('');

  // Step 3: 门店现场照片与归属链路 (3张现场实景照 + 归属代理商与推荐拓店关系下拉菜单)
  const [storeFrontImageUrl, setStoreFrontImageUrl] = useState('');
  const [indoorImageUrl, setIndoorImageUrl] = useState('');
  const [cashierImageUrl, setCashierImageUrl] = useState('');
  const [upperUpperAgentId, setUpperUpperAgentId] = useState('');
  const [upperUpperAgentName, setUpperUpperAgentName] = useState('');
  const [upperUpperAgentCode, setUpperUpperAgentCode] = useState('');
  const [boundAgentId, setBoundAgentId] = useState('');
  const [boundAgentName, setBoundAgentName] = useState('');
  const [boundAgentCode, setBoundAgentCode] = useState('');
  const [partnerAgentId, setPartnerAgentId] = useState('');
  const [partnerAgentName, setPartnerAgentName] = useState('');
  const [partnerAgentCode, setPartnerAgentCode] = useState('');

  // 1. 系统内全层级代理商统一列表 (涵盖平台直属、一级总代、二级区域代理、普通代理/BD)
  const allAgentOptions: UnifiedAgentItem[] = useMemo(() => {
    const list: UnifiedAgentItem[] = [];
    const seenIds = new Set<string>();

    const pushUnique = (item: UnifiedAgentItem) => {
      if (!seenIds.has(item.id)) {
        seenIds.add(item.id);
        list.push(item);
      }
    };

    // ① 平台直辖选项 (直接归属拼就乐平台总部)
    pushUnique({
      id: 'usr_hq_admin',
      name: '拼就乐平台总部 (直辖直管)',
      role: 'HEADQUARTERS',
      tierCategory: 'HQ',
      tierLabel: '平台直属',
      shortTier: '平台直属',
      badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
      region: '总部直辖',
      username: 'pjl_admin',
    });

    // ② 基层普通代理 / 创业者 / 招商BD (排除一级、二级主代理，避免“城市合伙人”字样误判为基层BD)
    accounts
      .filter(
        a =>
          a.status !== 'disabled' &&
          a.id !== 'usr_hq_admin' &&
          a.role !== 'HEADQUARTERS' &&
          a.role !== 'LEVEL_1' &&
          a.role !== 'LEVEL_2' &&
          (a.role === 'INVESTMENT_AGENT' ||
            a.role === 'PARTNER' ||
            a.levelName?.includes('创业') ||
            a.levelName?.includes('普通') ||
            a.levelName?.includes('BD') ||
            a.operatorRoleName?.includes('拓店'))
      )
      .forEach(a => {
        pushUnique({
          id: a.id,
          name: a.name,
          role: a.role,
          tierCategory: 'PARTNER',
          tierLabel: a.levelName?.includes('创业') ? '创业者 (普代/BD)' : '普通代理 / 招商BD',
          shortTier: '普代/BD',
          badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
          region: a.region,
          parentId: a.parentId,
          parentName: a.parentName,
          phone: a.phone,
          username: a.username,
        });
      });

    // ③ 中层二级区域代理商
    accounts
      .filter(
        a =>
          (a.role === 'LEVEL_2' || a.levelName?.includes('二级')) &&
          a.accountType !== 'SUB_OPERATOR' &&
          a.status !== 'disabled'
      )
      .forEach(a => {
        pushUnique({
          id: a.id,
          name: a.name,
          role: a.role,
          tierCategory: 'LEVEL_2',
          tierLabel: a.levelName || '二级区域代理商',
          shortTier: '二级',
          badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
          region: a.region,
          parentId: a.parentId,
          parentName: a.parentName,
          phone: a.phone,
          username: a.username,
        });
      });

    // ④ 高层一级城市总代
    accounts
      .filter(
        a =>
          (a.role === 'LEVEL_1' || a.levelName?.includes('一级')) &&
          a.accountType !== 'SUB_OPERATOR' &&
          a.id !== 'usr_hq_admin' &&
          a.status !== 'disabled'
      )
      .forEach(a => {
        pushUnique({
          id: a.id,
          name: a.name,
          role: a.role,
          tierCategory: 'LEVEL_1',
          tierLabel: a.levelName || '一级城市代理商',
          shortTier: '一级',
          badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
          region: a.region,
          parentId: a.parentId,
          parentName: a.parentName || '拼就乐平台总部',
          phone: a.phone,
          username: a.username,
        });
      });

    return list;
  }, [accounts]);

  // 根据当前选择的代理商ID，查找当前选中的代理商
  const currentSelectedAgent = useMemo(() => {
    return allAgentOptions.find(opt => opt.id === selectedAgentId) || null;
  }, [allAgentOptions, selectedAgentId]);

  // 实时推导归属链路
  const currentResolvedChain = useMemo(() => {
    return computeChainForAgent(currentSelectedAgent, accounts, store?.storeName || '本门店');
  }, [currentSelectedAgent, accounts, store?.storeName]);

  // 过滤后的代理商列表 (支持搜索与分类Tab过滤)
  const filteredAgentList = useMemo(() => {
    return allAgentOptions.filter(item => {
      // 类别筛选
      if (selectedCategoryTab === 'PARTNER' && item.tierCategory !== 'PARTNER') return false;
      if (selectedCategoryTab === 'LEVEL_2' && item.tierCategory !== 'LEVEL_2') return false;
      if (selectedCategoryTab === 'LEVEL_1' && item.tierCategory !== 'LEVEL_1') return false;
      if (selectedCategoryTab === 'HQ' && item.tierCategory !== 'HQ') return false;

      // 关键词搜索
      if (!searchAgentQuery.trim()) return true;
      const q = searchAgentQuery.toLowerCase().trim();
      return (
        item.name.toLowerCase().includes(q) ||
        item.tierLabel.toLowerCase().includes(q) ||
        item.shortTier.toLowerCase().includes(q) ||
        (item.region && item.region.toLowerCase().includes(q)) ||
        (item.username && item.username.toLowerCase().includes(q)) ||
        (item.phone && item.phone.toLowerCase().includes(q)) ||
        (item.parentName && item.parentName.toLowerCase().includes(q))
      );
    });
  }, [allAgentOptions, selectedCategoryTab, searchAgentQuery]);

  // 统计各类别人数
  const categoryCounts = useMemo(() => {
    return {
      all: allAgentOptions.length,
      partner: allAgentOptions.filter(a => a.tierCategory === 'PARTNER').length,
      level2: allAgentOptions.filter(a => a.tierCategory === 'LEVEL_2').length,
      level1: allAgentOptions.filter(a => a.tierCategory === 'LEVEL_1').length,
      hq: allAgentOptions.filter(a => a.tierCategory === 'HQ').length,
    };
  }, [allAgentOptions]);

  // 初始化或切换门店时更新状态
  useEffect(() => {
    if (store) {
      let matchedId = 'usr_hq_admin';
      if (store.partnerId) {
        matchedId = store.partnerId;
      } else if (store.partnerName) {
        const p = allAgentOptions.find(a => a.name === store.partnerName);
        if (p) matchedId = p.id;
      } else if (store.level2AgentId) {
        matchedId = store.level2AgentId;
      } else if (store.level2AgentName) {
        const l2 = allAgentOptions.find(a => a.name === store.level2AgentName);
        if (l2) matchedId = l2.id;
      } else if (store.level1AgentId) {
        matchedId = store.level1AgentId;
      } else if (store.level1AgentName) {
        const l1 = allAgentOptions.find(a => a.name === store.level1AgentName);
        if (l1) matchedId = l1.id;
      }
      setSelectedAgentId(matchedId);
      setSearchAgentQuery('');
      setSelectedCategoryTab('ALL');
      setIsEditingChain(false);
      setIsEditingProfile(false);
      setSelectedSettlementBiz('dineIn');
      setSaveSuccessMsg('');
      setSaveErrorMsg('');
      setProfileSaveSuccessMsg('');
    }
  }, [store?.id, isOpen]);

  const populateProfileFormFromStore = (s: StoreMerchant) => {
    const matchedAudit = unifiedAudits.find(
      a =>
        a.category === 'STORE_ONBOARD_AUDIT' &&
        (a.targetId === s.id ||
          a.dataPayload?.storeId === s.id ||
          a.dataPayload?.storeCode === formatStoreId(s.id) ||
          a.targetName === s.storeName)
    );
    const payload = matchedAudit?.dataPayload || {};

    const sCode = formatStoreId(s.id);
    const sName = s.storeName || payload.storeName || '商户门店';
    const lPhone =
      s.legalPhone || payload.legalPersonPhone || payload.legalPhone || s.phone || '13823196688';
    const bLic = s.licenseNumber || payload.businessLicenseNo || payload.licenseNumber || '91440300MA5K88991X';
    const lName = s.legalPerson || s.operatorLegalPerson || payload.legalPersonName || s.contactName || '林建国';
    const rawTags: string[] =
      s.merchantTags ||
      payload.tags ||
      payload.merchantTags || ['品质连锁餐饮', '银盛直清特约店', '支持扫码点单'];

    setStoreCode(sCode);
    setStoreName(sName);
    setStoreLogo(
      s.storeLogo ||
        payload.logoUrl ||
        payload.storeLogo ||
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200&auto=format&fit=crop&q=80'
    );
    setIndustryLabel(s.industry || s.category || payload.industryLabel || '餐饮美食');
    setIsChain(s.isChain ?? payload.isChain ?? true);
    setMerchantTypeLabel((s.merchantType || payload.merchantTypeLabel || '企业商户') as any);
    setBusinessLicenseNo(bLic);
    setEstablishedDate(s.establishedDate || payload.establishedDate || s.joinedAt || '2023-05-18');
    setBusinessHours(s.businessHours || payload.businessHours || '09:30 - 22:30 (周一至周日)');
    setLegalPersonName(lName);
    setLegalPersonPhone(lPhone);
    setStorePhone(s.merchantPhone || payload.storePhone || payload.merchantPhone || s.phone || '0755-86996688');
    setProvince(s.province || payload.province || '广东省');
    setCity(s.city || payload.city || '深圳市');
    setDistrict(s.district || payload.district || '南山区');
    setAddress(s.address || payload.address || '粤海街道海德三道海岸城购物中心西区3楼302室');
    setTagsInput(Array.isArray(rawTags) ? rawTags.join('，') : String(rawTags));
    setDescription(
      s.merchantIntro ||
        payload.description ||
        payload.merchantIntro ||
        '主营精品粤式茶点与融合粤菜，门店面积480平，设12个包厢与大厅卡座，日均接待300+桌。'
    );
    setStoreLoginUsername(s.loginUsername || payload.loginUsername || lPhone);
    setStoreLoginPassword(s.loginPassword || payload.loginPassword || '123456');

    // Step 2: 法人实名证件与结算卡 + 4张资质证照
    setLegalPersonIdCard(
      s.legalPersonIdCard || payload.legalPersonIdCard || payload.idCardNo || '440301198608192817'
    );
    setBankAccountNo(
      s.settlementAccount || payload.settlementAccountNo || payload.settlementAccount || '6225887551089980834'
    );
    setBankName(
      s.bankBranch || payload.settlementBankName || payload.bankBranch || '招商银行股份有限公司深圳南山支行'
    );
    setBankAccountName(
      s.settlementAccountName || payload.settlementAccountName || s.merchantName || sName
    );

    const certs = payload.certificates || [];
    setLicenseImageUrl(
      s.licenseImageUrl ||
        certs[0]?.url ||
        payload.licenseImageUrl ||
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&auto=format&fit=crop&q=80'
    );
    setHygienePermitUrl(
      s.hygienePermitUrl ||
        certs[1]?.url ||
        payload.hygienePermitUrl ||
        'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&auto=format&fit=crop&q=80'
    );
    setIdCardFrontUrl(
      s.idCardFrontUrl ||
        certs[2]?.url ||
        payload.idCardFrontUrl ||
        'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80'
    );
    setIdCardBackUrl(
      s.idCardBackUrl ||
        certs[3]?.url ||
        payload.idCardBackUrl ||
        'https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=800&auto=format&fit=crop&q=80'
    );

    // Step 3: 3张现场照片 + 归属代理商与推荐拓店关系
    const storePhotos = payload.storePhotos || [];
    setStoreFrontImageUrl(
      s.storeFrontImageUrl ||
        storePhotos[0]?.url ||
        payload.storeFrontImageUrl ||
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80'
    );
    setIndoorImageUrl(
      s.indoorImageUrl ||
        storePhotos[1]?.url ||
        payload.indoorImageUrl ||
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80'
    );
    setCashierImageUrl(
      s.cashierImageUrl ||
        storePhotos[2]?.url ||
        payload.cashierImageUrl ||
        'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&auto=format&fit=crop&q=80'
    );

    // 解析归属层级 (与 ReEditAuditModal 完全一致)
    const accountMap = new Map<string, UserAccount>(accounts.map(a => [a.id, a]));
    const defaultL1Id =
      s.level1AgentId ||
      payload.level1AgentId ||
      accounts.find(a => a.role === 'LEVEL_1' && a.name === s.level1AgentName)?.id ||
      'usr_l1_sz';
    const resolvedL1 =
      accountMap.get(defaultL1Id) ||
      accounts.find(a => a.role === 'LEVEL_1' && a.accountType !== 'SUB_OPERATOR');
    const resolvedL1Code = resolvedL1 ? formatAgentId(resolvedL1.id) : 'P10789';
    const resolvedL1Display = resolvedL1
      ? `${resolvedL1.name} (${resolvedL1Code})`
      : s.level1AgentName || payload.upperUpperAgentName || '深圳福田总代 (P10789)';

    setUpperUpperAgentId(resolvedL1?.id || defaultL1Id);
    setUpperUpperAgentName(resolvedL1Display);
    setUpperUpperAgentCode(resolvedL1Code);

    const rawBoundId = s.level2AgentId || payload.boundAgentId || payload.level2AgentId || '';
    const rawBoundName = s.level2AgentName || payload.boundAgentName || payload.level2AgentName || '';
    const matchedBoundAcc =
      accountMap.get(rawBoundId) ||
      accounts.find(
        a =>
          a.accountType !== 'SUB_OPERATOR' &&
          rawBoundName &&
          (a.name === rawBoundName || rawBoundName.includes(a.name))
      ) ||
      accounts.find(
        a =>
          a.parentId === (resolvedL1?.id || 'usr_l1_sz') &&
          a.role === 'LEVEL_2' &&
          a.accountType !== 'SUB_OPERATOR'
      );

    const resolvedBoundId = matchedBoundAcc?.id || rawBoundId || 'usr_l2_hqb';
    const resolvedBoundName = matchedBoundAcc?.name || rawBoundName || '华强北运营部 (张伟)';
    const resolvedBoundCode = matchedBoundAcc
      ? formatAgentId(matchedBoundAcc.id)
      : payload.boundAgentCode || payload.level2AgentCode || 'P20881';

    setBoundAgentId(resolvedBoundId);
    setBoundAgentName(resolvedBoundName);
    setBoundAgentCode(resolvedBoundCode);

    const rawPartnerId = s.partnerId || payload.partnerAgentId || payload.partnerId || '';
    const rawPartnerName = s.partnerName || payload.partnerAgentName || payload.partnerName || '';
    const matchedPartnerAcc =
      (rawPartnerId && accountMap.get(rawPartnerId)) ||
      (rawPartnerName
        ? accounts.find(
            a =>
              a.accountType !== 'SUB_OPERATOR' &&
              (a.role === 'INVESTMENT_AGENT' || a.role === 'PARTNER') &&
              (a.name === rawPartnerName || rawPartnerName.includes(a.name))
          )
        : undefined);

    if (matchedPartnerAcc) {
      setPartnerAgentId(matchedPartnerAcc.id);
      setPartnerAgentName(matchedPartnerAcc.name);
      setPartnerAgentCode(formatAgentId(matchedPartnerAcc.id));
    } else {
      setPartnerAgentId('NONE');
      setPartnerAgentName('无 (直属上级代理直接拓店)');
      setPartnerAgentCode('');
    }
  };

  const handleStartEditProfile = () => {
    if (!store) return;
    populateProfileFormFromStore(store);
    setStoreOnboardTab(1);
    setProfileSaveSuccessMsg('');
    setIsEditingProfile(true);
  };

  const handleCancelEditProfile = () => {
    setIsEditingProfile(false);
  };

  const handleSaveProfile = () => {
    if (!store) return;
    const trimmedName = storeName.trim() || store.storeName;
    const parsedTags = tagsInput
      .split(/[,，、\s]+/)
      .map(t => t.trim())
      .filter(Boolean);

    const accountMap = new Map<string, UserAccount>(accounts.map(a => [a.id, a]));
    const l1Acc = accountMap.get(upperUpperAgentId);
    const l2Acc = accountMap.get(boundAgentId);
    const partnerAcc = partnerAgentId && partnerAgentId !== 'NONE' ? accountMap.get(partnerAgentId) : undefined;

    const cleanL1Name = l1Acc ? l1Acc.name : upperUpperAgentName.replace(/\s*\(P\d+\).*$/, '');
    const cleanL2Name = l2Acc ? l2Acc.name : boundAgentName;
    const cleanPartnerName =
      partnerAgentId === 'NONE' ? undefined : partnerAcc ? partnerAcc.name : partnerAgentName;

    updateStore(store.id, {
      storeName: trimmedName,
      merchantName: bankAccountName.trim() || store.merchantName || trimmedName,
      storeLogo,
      industry: industryLabel,
      category: industryLabel,
      isChain,
      merchantType: merchantTypeLabel,
      licenseNumber: businessLicenseNo,
      establishedDate,
      businessHours,
      legalPerson: legalPersonName,
      operatorLegalPerson: legalPersonName,
      legalPhone: legalPersonPhone,
      contactName: legalPersonName || store.contactName,
      phone: legalPersonPhone || store.phone,
      contactPhone: legalPersonPhone || store.phone,
      merchantPhone: storePhone,
      province,
      city,
      district,
      region: `${province}${city}${district}`,
      address,
      merchantTags: parsedTags,
      merchantIntro: description,
      loginUsername: storeLoginUsername,
      loginPassword: storeLoginPassword,
      legalPersonIdCard,
      settlementAccount: bankAccountNo,
      bankBranch: bankName,
      settlementAccountName: bankAccountName,
      licenseImageUrl,
      hygienePermitUrl,
      idCardFrontUrl,
      idCardBackUrl,
      storeFrontImageUrl,
      indoorImageUrl,
      cashierImageUrl,
      level1AgentId: upperUpperAgentId || store.level1AgentId,
      level1AgentName: cleanL1Name || store.level1AgentName,
      level2AgentId: boundAgentId || store.level2AgentId,
      level2AgentName: cleanL2Name || store.level2AgentName,
      partnerId: partnerAgentId === 'NONE' ? undefined : partnerAgentId,
      partnerName: cleanPartnerName,
    });

    setIsEditingProfile(false);
    setProfileSaveSuccessMsg(`已提交【${trimmedName}】的最新门店资料至平台审核！`);
    setTimeout(() => {
      setProfileSaveSuccessMsg('');
    }, 4000);
  };

  const handleUploadStorePhoto = (setter: (url: string) => void) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target?.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setter(reader.result);
          }
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleStartEdit = () => {
    if (!store) return;
    let matchedId = 'usr_hq_admin';
    if (store.partnerId) {
      matchedId = store.partnerId;
    } else if (store.partnerName) {
      const p = allAgentOptions.find(a => a.name === store.partnerName);
      if (p) matchedId = p.id;
    } else if (store.level2AgentId) {
      matchedId = store.level2AgentId;
    } else if (store.level2AgentName) {
      const l2 = allAgentOptions.find(a => a.name === store.level2AgentName);
      if (l2) matchedId = l2.id;
    } else if (store.level1AgentId) {
      matchedId = store.level1AgentId;
    } else if (store.level1AgentName) {
      const l1 = allAgentOptions.find(a => a.name === store.level1AgentName);
      if (l1) matchedId = l1.id;
    }
    setSelectedAgentId(matchedId);
    setSearchAgentQuery('');
    setSelectedCategoryTab('ALL');
    setSaveSuccessMsg('');
    setSaveErrorMsg('');
    setIsEditingChain(true);
  };

  const handleCancelEdit = () => {
    if (!store) return;
    setIsEditingChain(false);
    setSearchAgentQuery('');
    setSaveErrorMsg('');
  };

  const handleSaveChain = () => {
    if (!store) return;
    setSaveErrorMsg('');

    const resolved = computeChainForAgent(currentSelectedAgent, accounts, store.storeName);

    // 同步更新分润方中的对应代理账号
    let updatedBeneficiaries = store.splitBeneficiaries;
    if (updatedBeneficiaries && updatedBeneficiaries.length > 0) {
      updatedBeneficiaries = updatedBeneficiaries.map(b => {
        if (b.role === 'LEVEL_1' || b.roleName.includes('一级')) {
          return {
            ...b,
            accountId: resolved.level1AgentId || 'usr_hq_admin',
            accountName: resolved.level1AgentName || '拼就乐总部直属 (无一级代理)'
          };
        }
        if (b.role === 'LEVEL_2' || b.roleName.includes('二级')) {
          return {
            ...b,
            accountId: resolved.level2AgentId || b.accountId,
            accountName: resolved.level2AgentName || '(直辖无二级)'
          };
        }
        if (
          b.role === 'INVESTMENT_AGENT' ||
          b.role === 'PARTNER' ||
          b.roleName.includes('招商') ||
          b.roleName.includes('普通') ||
          b.roleName.includes('合伙') ||
          b.roleName.includes('BD')
        ) {
          return {
            ...b,
            accountId: resolved.partnerId || b.accountId,
            accountName: resolved.partnerName || '(无招商BD)'
          };
        }
        return b;
      });
    }

    updateStore(store.id, {
      level1AgentId: resolved.level1AgentId,
      level1AgentName: resolved.level1AgentName,
      level2AgentId: resolved.level2AgentId,
      level2AgentName: resolved.level2AgentName,
      partnerId: resolved.partnerId,
      partnerName: resolved.partnerName,
      splitBeneficiaries: updatedBeneficiaries,
    });

    const directName = currentSelectedAgent ? currentSelectedAgent.name : '拼就乐平台总部直辖';
    setSaveSuccessMsg(`已成功保存！当前门店归属：【${directName}】，代理商链路已自动生成。`);
    setIsEditingChain(false);
    setTimeout(() => {
      setSaveSuccessMsg('');
    }, 4000);
  };

  if (!isOpen || !store) return null;

  const bSplits = store.businessSplitRules || {
    dineIn: { settlementType: 'GUARANTEED', calcMode: 'ORDER_FIXED', value: 1, desc: '从平台到店业务毛利池中按订单分润 1元' },
    takeaway: { settlementType: 'GUARANTEED', calcMode: 'ORDER_FIXED', value: 1, desc: '从平台外卖业务毛利池中按订单分润 1元' },
    cashier: { settlementType: 'PREMIUM_SHARE', calcMode: 'PERCENTAGE', value: 20, desc: '从收银机点单业务溢价中按比例分润 20% (扣除费率后)' },
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div
        className={`bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-200 relative flex flex-col overflow-hidden text-gray-800 transition-all ${
          isMobileDevice
            ? 'w-full max-w-[430px] max-h-[92vh] text-xs'
            : 'w-full max-w-3xl max-h-[92vh] text-xs'
        }`}
      >
        {/* Pinned Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 shadow-2xs">
              <Store className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate max-w-[190px] sm:max-w-xs whitespace-nowrap">
                  {store.storeName}
                </h3>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-gray-100 text-gray-700 border border-gray-200 shrink-0 whitespace-nowrap">
                  {formatStoreId(store.id)}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-700 border border-gray-200 shrink-0 whitespace-nowrap">
                  {store.industry || store.category} · {store.isChain ? '连锁' : '单店'}
                </span>
                {(() => {
                  const getStatus = (s: string) => {
                    if (s === '营业中' || s === '待开业' || s === '暂停营业' || s === '店铺关闭') return s;
                    if (s === 'pending_audit') return '待开业';
                    if (s === 'suspended') return '暂停营业';
                    if (s === 'pending_deletion') return '店铺关闭';
                    return '营业中';
                  };
                  const status = getStatus(store.status);
                  const colorMap: Record<string, string> = {
                    '营业中': 'bg-slate-100 text-slate-800 border-slate-200',
                    '待开业': 'bg-gray-100 text-gray-700 border-gray-200',
                    '暂停营业': 'bg-amber-50 text-amber-800 border-amber-200',
                    '店铺关闭': 'bg-gray-100 text-gray-500 border-gray-200',
                  };
                  return (
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium border shrink-0 whitespace-nowrap ${colorMap[status]}`}>
                      {status}
                    </span>
                  );
                })()}
              </div>
              <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5 truncate whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span className="truncate">{store.region} · {store.address}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-3.5 sm:space-y-4 pr-2">
          {profileSaveSuccessMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-2 animate-in fade-in duration-200">
              <div className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{profileSaveSuccessMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setProfileSaveSuccessMsg('')}
                className="text-emerald-600 hover:text-emerald-800 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isEditingProfile ? (
            (() => {
              const certItems = [
                {
                  title: '营业执照正本扫描件',
                  subtitle: `统一社会信用代码：${businessLicenseNo}`,
                  badge: '工商核验',
                  url: licenseImageUrl,
                  setter: setLicenseImageUrl,
                },
                {
                  title: '食品经营许可证 / 行业经营许可',
                  subtitle: '许可证编号：JY24403050199281',
                  badge: '资质文件',
                  url: hygienePermitUrl,
                  setter: setHygienePermitUrl,
                },
                {
                  title: '法人身份证人像面',
                  subtitle: `法人姓名：${legalPersonName}`,
                  badge: '实名核验',
                  url: idCardFrontUrl,
                  setter: setIdCardFrontUrl,
                },
                {
                  title: '法人身份证国徽面',
                  subtitle: '签发机关：深圳市公安局南山分局',
                  badge: '证件背面',
                  url: idCardBackUrl,
                  setter: setIdCardBackUrl,
                },
              ];

              const photoItems = [
                {
                  title: '门店门头招牌实景照',
                  subtitle: '门头清晰完整，含街道门牌号',
                  badge: '门头实景',
                  url: storeFrontImageUrl,
                  setter: setStoreFrontImageUrl,
                },
                {
                  title: '店内大堂环境全景照',
                  subtitle: '堂食就餐区与包厢走廊实拍',
                  badge: '堂食环境',
                  url: indoorImageUrl,
                  setter: setIndoorImageUrl,
                },
                {
                  title: '收银台及智能播报设备照',
                  subtitle: '已张贴拼就乐聚合码牌并部署云音箱',
                  badge: '收银硬件',
                  url: cashierImageUrl,
                  setter: setCashierImageUrl,
                },
              ];

              return (
                <div className="space-y-3.5">
                  {/* 3 步标签栏：与“驳回”状态下重新编辑门店资料完全一致 */}
                  <div
                    className={`flex ${
                      isMobileDevice ? 'flex-col' : 'flex-col sm:flex-row'
                    } items-stretch gap-1.5 bg-[#f4f4f5] p-1.5 rounded-2xl border border-neutral-200/80`}
                  >
                    <button
                      type="button"
                      onClick={() => setStoreOnboardTab(1)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
                        isMobileDevice ? 'justify-start text-left' : 'justify-center text-center'
                      } gap-2 cursor-pointer ${
                        storeOnboardTab === 1
                          ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                          : 'text-neutral-500 hover:text-neutral-900'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                          storeOnboardTab === 1
                            ? 'bg-neutral-900 text-white'
                            : 'bg-neutral-200 text-neutral-700'
                        }`}
                      >
                        1
                      </span>
                      <span className="leading-snug">门店基础信息</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoreOnboardTab(2)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
                        isMobileDevice ? 'justify-start text-left' : 'justify-center text-center'
                      } gap-2 cursor-pointer ${
                        storeOnboardTab === 2
                          ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                          : 'text-neutral-500 hover:text-neutral-900'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                          storeOnboardTab === 2
                            ? 'bg-neutral-900 text-white'
                            : 'bg-neutral-200 text-neutral-700'
                        }`}
                      >
                        2
                      </span>
                      <span className="leading-snug">法人、营业执照资质与结算账户</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoreOnboardTab(3)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center ${
                        isMobileDevice ? 'justify-start text-left' : 'justify-center text-center'
                      } gap-2 cursor-pointer ${
                        storeOnboardTab === 3
                          ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200/80'
                          : 'text-neutral-500 hover:text-neutral-900'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                          storeOnboardTab === 3
                            ? 'bg-neutral-900 text-white'
                            : 'bg-neutral-200 text-neutral-700'
                        }`}
                      >
                        3
                      </span>
                      <span className="leading-snug">门店现场照片与归属链路</span>
                    </button>
                  </div>

                  {storeOnboardTab === 1 && (
                    <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5 space-y-3.5">
                      {/* 门店头像、店名与简介可编辑区 */}
                      <div className="pb-3 border-b border-neutral-200/70 space-y-2.5">
                        <div className="flex items-start gap-3">
                          <div className="relative group shrink-0">
                            <img
                              src={storeLogo}
                              alt={storeName}
                              className="w-14 h-14 rounded-xl object-cover border border-neutral-300"
                            />
                            <button
                              type="button"
                              onClick={() => handleUploadStorePhoto(setStoreLogo)}
                              className="mt-1 w-full text-[10px] font-bold text-orange-600 hover:underline text-center block cursor-pointer"
                            >
                              更换LOGO
                            </button>
                          </div>
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div>
                              <label className="text-[10px] text-neutral-400 font-medium block mb-0.5">
                                门店名称 (招牌全称) *
                              </label>
                              <input
                                type="text"
                                value={storeName}
                                onChange={e => setStoreName(e.target.value)}
                                className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-sm font-bold text-neutral-900 focus:outline-none focus:border-orange-500 bg-white"
                              />
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2 py-0.5 rounded-md bg-white text-neutral-800 border border-neutral-200 font-mono text-[11px] font-bold whitespace-nowrap">
                                编号：{storeCode}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-neutral-200/80 text-neutral-700 text-[11px] font-bold whitespace-nowrap">
                                {isChain ? '连锁品牌门店' : '独立单店'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            门店经营简介
                          </label>
                          <textarea
                            rows={2}
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 text-xs text-neutral-800 bg-white focus:outline-none focus:border-orange-500 resize-none"
                          />
                        </div>
                      </div>

                      {/* 基础入驻信息 11 项网格 (全可编辑) */}
                      <div
                        className={`grid ${
                          isMobileDevice ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-4'
                        } gap-2.5 text-xs`}
                      >
                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            1. 门店编号
                          </label>
                          <input
                            type="text"
                            value={storeCode}
                            disabled
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-neutral-100 font-mono font-bold text-neutral-600 cursor-not-allowed"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            2. 所属行业分类
                          </label>
                          <input
                            type="text"
                            value={industryLabel}
                            onChange={e => setIndustryLabel(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            3. 是否连锁门店
                          </label>
                          <select
                            value={isChain ? 'chain' : 'single'}
                            onChange={e => setIsChain(e.target.value === 'chain')}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500 cursor-pointer"
                          >
                            <option value="chain">是 (连锁门店)</option>
                            <option value="single">否 (精品单店)</option>
                          </select>
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            4. 商户主体类型
                          </label>
                          <select
                            value={merchantTypeLabel}
                            onChange={e => setMerchantTypeLabel(e.target.value as any)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500 cursor-pointer"
                          >
                            <option value="企业商户">企业商户</option>
                            <option value="个体工商户">个体工商户</option>
                            <option value="小微商户">小微商户</option>
                          </select>
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            5. 营业执照注册号
                          </label>
                          <input
                            type="text"
                            value={businessLicenseNo}
                            onChange={e => setBusinessLicenseNo(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            6. 成立日期
                          </label>
                          <input
                            type="text"
                            value={establishedDate}
                            onChange={e => setEstablishedDate(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            7. 门店营业时间
                          </label>
                          <input
                            type="text"
                            value={businessHours}
                            onChange={e => setBusinessHours(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            8. 法人代表姓名
                          </label>
                          <input
                            type="text"
                            value={legalPersonName}
                            onChange={e => setLegalPersonName(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            9. 法人联系手机
                          </label>
                          <input
                            type="text"
                            value={legalPersonPhone}
                            onChange={e => setLegalPersonPhone(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            10. 门店客服座机
                          </label>
                          <input
                            type="text"
                            value={storePhone}
                            onChange={e => setStorePhone(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                          />
                        </div>

                        <div
                          className={`p-3 rounded-xl bg-white border border-neutral-200/60 ${
                            isMobileDevice ? '' : 'md:col-span-2'
                          }`}
                        >
                          <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                            11. 所在省市区及详细经营地址
                          </label>
                          <div className="grid grid-cols-3 gap-1.5 mb-1.5">
                            <input
                              type="text"
                              value={province}
                              onChange={e => setProvince(e.target.value)}
                              placeholder="省份"
                              className="px-2 py-1 rounded border border-neutral-300 font-bold text-neutral-900 text-xs"
                            />
                            <input
                              type="text"
                              value={city}
                              onChange={e => setCity(e.target.value)}
                              placeholder="城市"
                              className="px-2 py-1 rounded border border-neutral-300 font-bold text-neutral-900 text-xs"
                            />
                            <input
                              type="text"
                              value={district}
                              onChange={e => setDistrict(e.target.value)}
                              placeholder="区县"
                              className="px-2 py-1 rounded border border-neutral-300 font-bold text-neutral-900 text-xs"
                            />
                          </div>
                          <input
                            type="text"
                            value={address}
                            onChange={e => setAddress(e.target.value)}
                            placeholder="详细街道门牌地址"
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                          />
                        </div>
                      </div>

                      {/* 12. 门店特色标签 */}
                      <div className="pt-2.5 border-t border-neutral-200/70 text-xs space-y-1.5">
                        <label className="text-neutral-500 font-medium block">
                          12. 门店特色标签 (多个标签用逗号分隔)：
                        </label>
                        <input
                          type="text"
                          value={tagsInput}
                          onChange={e => setTagsInput(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                        />
                      </div>

                      {/* 13 & 14. 门店后台登录名与密码配置 (可编辑) */}
                      <div
                        className={`grid ${
                          isMobileDevice ? 'grid-cols-1' : 'grid-cols-2'
                        } gap-2.5 pt-2.5 border-t border-neutral-200/70 text-xs`}
                      >
                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] text-neutral-400 font-medium">
                              13. 门店后台登录名（可用手机号） *
                            </label>
                            <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 text-[10px] font-bold">
                              门店主账号
                            </span>
                          </div>
                          <input
                            type="text"
                            value={storeLoginUsername}
                            onChange={e => setStoreLoginUsername(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] text-neutral-400 font-medium">
                              14. 门店后台登录密码 (至少6位) *
                            </label>
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="text-[10px] font-bold text-neutral-600 hover:text-neutral-900 underline whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {showPassword ? '隐藏密码' : '查看密码'}
                            </button>
                          </div>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={storeLoginPassword}
                            onChange={e => setStoreLoginPassword(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {storeOnboardTab === 2 && (
                    <div className="space-y-3.5">
                      {/* 法人身份与结算银行卡信息 (可编辑) */}
                      <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
                        <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-3 pb-2.5 border-b border-neutral-200/70">
                          <CreditCard size={15} className="text-neutral-700 shrink-0" />
                          <span>法人实名证件与第三方支付存管结算卡信息</span>
                        </h5>
                        <div
                          className={`grid ${
                            isMobileDevice ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
                          } gap-2.5 text-xs`}
                        >
                          <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                            <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                              法人身份证号
                            </label>
                            <input
                              type="text"
                              value={legalPersonIdCard}
                              onChange={e => setLegalPersonIdCard(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                            />
                          </div>

                          <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                            <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                              结算银行账号 (银盛通道卡号)
                            </label>
                            <input
                              type="text"
                              value={bankAccountNo}
                              onChange={e => setBankAccountNo(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-mono font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                            />
                          </div>

                          <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                            <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                              开户银行支行名称
                            </label>
                            <input
                              type="text"
                              value={bankName}
                              onChange={e => setBankName(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                            />
                          </div>

                          <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                            <label className="text-[11px] text-neutral-400 font-medium block mb-1">
                              结算账户开户名
                            </label>
                            <input
                              type="text"
                              value={bankAccountName}
                              onChange={e => setBankAccountName(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* 4 张核心资质证照核验与重新上传 */}
                      <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
                        <div
                          className={`flex ${
                            isMobileDevice ? 'flex-col items-start' : 'items-center justify-between'
                          } gap-1 mb-3`}
                        >
                          <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                            <ImageIcon size={15} className="text-neutral-700 shrink-0" />
                            <span>营业执照、经营许可证与法人双面身份证影印件 (支持重新上传替换)</span>
                          </h5>
                          <span className="text-[11px] text-neutral-500 font-medium whitespace-nowrap">
                            点击图片放大预览 · 点击下方按钮替换图片
                          </span>
                        </div>
                        <div
                          className={`grid ${
                            isMobileDevice ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'
                          } gap-2.5`}
                        >
                          {certItems.map((c, i) => (
                            <div
                              key={i}
                              className="rounded-xl border border-neutral-200/80 overflow-hidden bg-white flex flex-col justify-between"
                            >
                              <div
                                onClick={() => setPreviewImage(c.url)}
                                className="group cursor-pointer relative h-24 overflow-hidden bg-neutral-900"
                              >
                                <img
                                  src={c.url}
                                  alt={c.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                                />
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-neutral-900/80 text-white text-[10px] font-bold">
                                  {c.badge}
                                </span>
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <span className="px-2 py-1 rounded-lg bg-white text-neutral-900 text-[10px] font-bold flex items-center gap-1 shadow-md">
                                    <ZoomIn size={11} /> 放大查看
                                  </span>
                                </div>
                              </div>
                              <div className="p-2.5 space-y-2">
                                <div>
                                  <div className="text-xs font-bold text-neutral-900 truncate">{c.title}</div>
                                  <div className="text-[10px] text-neutral-500 truncate mt-0.5">{c.subtitle}</div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleUploadStorePhoto(c.setter)}
                                  className="w-full py-1 px-2 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                                >
                                  <Upload size={11} />
                                  <span>重新上传证照</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {storeOnboardTab === 3 && (
                    <div className="space-y-3.5">
                      {/* 门店现场三张实景照 (可重新上传) */}
                      <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5">
                        <div
                          className={`flex ${
                            isMobileDevice ? 'flex-col items-start' : 'items-center justify-between'
                          } gap-1 mb-3`}
                        >
                          <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                            <Store size={15} className="text-neutral-700 shrink-0" />
                            <span>门店门头照、堂食环境照与收银台实景照片 (支持重新上传替换)</span>
                          </h5>
                          <span className="text-[11px] text-neutral-500 font-medium whitespace-nowrap">
                            共 3 张必传现场照片
                          </span>
                        </div>
                        <div
                          className={`grid ${
                            isMobileDevice ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
                          } gap-3`}
                        >
                          {photoItems.map((p, i) => (
                            <div
                              key={i}
                              className="rounded-xl border border-neutral-200/80 overflow-hidden bg-white flex flex-col justify-between"
                            >
                              <div
                                onClick={() => setPreviewImage(p.url)}
                                className="group cursor-pointer relative h-32 overflow-hidden bg-neutral-900"
                              >
                                <img
                                  src={p.url}
                                  alt={p.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-neutral-900/80 text-white text-[10px] font-bold">
                                  {p.badge}
                                </span>
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <span className="px-2.5 py-1 rounded-lg bg-white text-neutral-900 text-[11px] font-bold flex items-center gap-1 shadow-md">
                                    <ZoomIn size={12} /> 放大查看现场照
                                  </span>
                                </div>
                              </div>
                              <div className="p-2.5 space-y-2">
                                <div>
                                  <div className="text-xs font-bold text-neutral-900">{p.title}</div>
                                  <div className="text-[11px] text-neutral-500 mt-0.5">{p.subtitle}</div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleUploadStorePhoto(p.setter)}
                                  className="w-full py-1.5 px-2.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                                >
                                  <Upload size={12} />
                                  <span>重新上传现场照片</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 上级代理归属链与推荐拓店关系 (与“驳回”状态下重新编辑门店资料完全一致) */}
                      {(() => {
                        const accountMap = new Map<string, UserAccount>(accounts.map(a => [a.id, a]));
                        const allL1Agents = accounts.filter(
                          a => a.role === 'LEVEL_1' && a.accountType !== 'SUB_OPERATOR' && a.status !== 'disabled'
                        );
                        const myL1Agent =
                          accountMap.get(upperUpperAgentId) ||
                          allL1Agents.find(a => a.name === store.level1AgentName) ||
                          allL1Agents[0];

                        const l1RootId = myL1Agent?.id || 'usr_l1_sz';
                        const isDescendantOf = (candidateId: string, ancestorId: string): boolean => {
                          if (candidateId === ancestorId) return true;
                          let curr = accountMap.get(candidateId);
                          const seen = new Set<string>();
                          while (curr && curr.parentId && !seen.has(curr.id)) {
                            seen.add(curr.id);
                            if (curr.parentId === ancestorId) return true;
                            curr = accountMap.get(curr.parentId);
                          }
                          return false;
                        };

                        const l1SelectOptions = allL1Agents.map(a => {
                          const code = formatAgentId(a.id);
                          return {
                            id: a.id,
                            name: a.name,
                            code,
                            display: `${a.name} (${code})`,
                          };
                        });

                        const l2Accounts = accounts.filter(a => {
                          if (a.accountType === 'SUB_OPERATOR' || a.role === 'HEADQUARTERS') return false;
                          return (a.role === 'LEVEL_2' && a.parentId === l1RootId) || a.id === l1RootId;
                        });

                        const l2SelectOptions = l2Accounts.map(a => {
                          const code = formatAgentId(a.id);
                          const roleTag =
                            a.role === 'LEVEL_1'
                              ? '城市总代本级直辖'
                              : a.role === 'LEVEL_2'
                              ? '二级区域代理'
                              : a.role === 'INVESTMENT_AGENT'
                              ? '普通代理 (拓店合伙人)'
                              : '个人创业者 (BD)';
                          return {
                            id: a.id,
                            name: a.name,
                            code,
                            roleTag,
                            region: a.region || '',
                            display: `${a.name} (${code}) · ${roleTag}`,
                          };
                        });

                        if (
                          boundAgentName &&
                          !l2SelectOptions.some(opt => opt.id === boundAgentId || opt.name === boundAgentName)
                        ) {
                          l2SelectOptions.unshift({
                            id: boundAgentId || 'custom_bound',
                            name: boundAgentName,
                            code: boundAgentCode || 'P20881',
                            roleTag: '本体系关联代理',
                            region: '',
                            display: `${boundAgentName} (${boundAgentCode || 'P20881'})`,
                          });
                        }

                        const partnerAccounts = accounts.filter(a => {
                          if (a.accountType === 'SUB_OPERATOR') return false;
                          if (a.role !== 'INVESTMENT_AGENT' && a.role !== 'PARTNER') return false;
                          return isDescendantOf(a.id, l1RootId);
                        });

                        const sortedPartnerAccounts = [...partnerAccounts].sort((a, b) => {
                          const aDirect = a.parentId === boundAgentId ? 0 : 1;
                          const bDirect = b.parentId === boundAgentId ? 0 : 1;
                          return aDirect - bDirect;
                        });

                        const partnerSelectOptions = sortedPartnerAccounts.map(a => {
                          const code = formatAgentId(a.id);
                          const parentAcc = a.parentId ? accountMap.get(a.parentId) : undefined;
                          const roleTag =
                            a.role === 'INVESTMENT_AGENT' ? '普通代理/拓店合伙人' : '个人创业者/BD';
                          return {
                            id: a.id,
                            name: a.name,
                            code,
                            roleTag,
                            parentName: parentAcc?.name || '',
                            display: `${a.name} (${code}) · ${roleTag}${parentAcc ? ` [归属: ${parentAcc.name}]` : ''}`,
                          };
                        });

                        const selectedL1Value =
                          l1SelectOptions.find(
                            o =>
                              o.id === upperUpperAgentId ||
                              o.display === upperUpperAgentName ||
                              o.name === upperUpperAgentName
                          )?.id ||
                          l1SelectOptions[0]?.id ||
                          '';

                        const selectedL2Value =
                          l2SelectOptions.find(o => o.id === boundAgentId || o.name === boundAgentName)?.id ||
                          l2SelectOptions[0]?.id ||
                          '';

                        const selectedPartnerValue =
                          partnerAgentId &&
                          partnerAgentId !== 'NONE' &&
                          partnerSelectOptions.some(o => o.id === partnerAgentId)
                            ? partnerAgentId
                            : partnerSelectOptions.find(o => o.name === partnerAgentName)?.id || 'NONE';

                        return (
                          <div className="bg-[#f7f7f8] rounded-2xl border border-neutral-200/70 p-3.5 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h5 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                                <GitBranch size={15} className="text-neutral-700 shrink-0" />
                                <span>门店入驻归属代理商与推荐拓店关系</span>
                              </h5>
                              <span className="px-2 py-0.5 rounded-md bg-neutral-900 text-white text-[11px] font-bold">
                                当前代理体系：{myL1Agent?.name || '深圳福田总代'}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                              {/* 1. 上上级代理 (城市总代) */}
                              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                                <label className="text-[11px] text-neutral-500 font-medium block mb-1.5">
                                  上上级代理 (城市总代 · 本级体系根节点)
                                </label>
                                <select
                                  value={selectedL1Value}
                                  onChange={e => {
                                    const chosen = l1SelectOptions.find(o => o.id === e.target.value);
                                    if (chosen) {
                                      setUpperUpperAgentId(chosen.id);
                                      setUpperUpperAgentName(chosen.display);
                                      setUpperUpperAgentCode(chosen.code);
                                      const firstSubL2 = accounts.find(
                                        a =>
                                          a.parentId === chosen.id &&
                                          a.role === 'LEVEL_2' &&
                                          a.accountType !== 'SUB_OPERATOR'
                                      );
                                      if (firstSubL2) {
                                        setBoundAgentId(firstSubL2.id);
                                        setBoundAgentName(firstSubL2.name);
                                        setBoundAgentCode(formatAgentId(firstSubL2.id));
                                      } else {
                                        setBoundAgentId(chosen.id);
                                        setBoundAgentName(chosen.name);
                                        setBoundAgentCode(chosen.code);
                                      }
                                      setPartnerAgentId('NONE');
                                      setPartnerAgentName('无 (直属上级代理直接拓店)');
                                      setPartnerAgentCode('');
                                    }
                                  }}
                                  className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500 cursor-pointer"
                                >
                                  {l1SelectOptions.map(opt => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.display}
                                    </option>
                                  ))}
                                </select>
                                <div className="text-[10px] text-neutral-400 mt-1">
                                  选择所属的一级城市总代根节点层级
                                </div>
                              </div>

                              {/* 2. 直属上级代理 (区域代理) */}
                              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                                <label className="text-[11px] text-neutral-500 font-medium block mb-1.5">
                                  直属上级代理 (区域代理 · 管辖归属选择)
                                </label>
                                <select
                                  value={selectedL2Value}
                                  onChange={e => {
                                    const chosen = l2SelectOptions.find(o => o.id === e.target.value);
                                    if (chosen) {
                                      setBoundAgentId(chosen.id);
                                      setBoundAgentName(chosen.name);
                                      setBoundAgentCode(chosen.code);
                                      const currentPartnerAcc = accountMap.get(partnerAgentId);
                                      if (
                                        currentPartnerAcc &&
                                        currentPartnerAcc.parentId !== chosen.id &&
                                        chosen.id !== l1RootId
                                      ) {
                                        const firstSubPartner = partnerAccounts.find(
                                          p => p.parentId === chosen.id
                                        );
                                        if (firstSubPartner) {
                                          setPartnerAgentId(firstSubPartner.id);
                                          setPartnerAgentName(firstSubPartner.name);
                                          setPartnerAgentCode(formatAgentId(firstSubPartner.id));
                                        } else {
                                          setPartnerAgentId('NONE');
                                          setPartnerAgentName('无 (直属上级代理直接拓店)');
                                          setPartnerAgentCode('');
                                        }
                                      }
                                    }
                                  }}
                                  className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500 cursor-pointer"
                                >
                                  {l2SelectOptions.map(opt => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.display}
                                    </option>
                                  ))}
                                </select>
                                <div className="text-[10px] text-neutral-400 mt-1">
                                  仅限选择【{myL1Agent?.name || '本代理体系'}】管辖层级内的代理节点
                                </div>
                              </div>

                              {/* 3. 推荐拓店关系 (普通代理 / BD) */}
                              <div className="p-3 rounded-xl bg-white border border-neutral-200/60">
                                <label className="text-[11px] text-neutral-500 font-medium block mb-1.5">
                                  推荐拓店关系 (普通代理 / 个人创业者 BD)
                                </label>
                                <select
                                  value={selectedPartnerValue}
                                  onChange={e => {
                                    const val = e.target.value;
                                    if (val === 'NONE') {
                                      setPartnerAgentId('NONE');
                                      setPartnerAgentName('无 (直属上级代理直接拓店)');
                                      setPartnerAgentCode('');
                                    } else {
                                      const chosen = partnerSelectOptions.find(o => o.id === val);
                                      if (chosen) {
                                        setPartnerAgentId(chosen.id);
                                        setPartnerAgentName(chosen.name);
                                        setPartnerAgentCode(chosen.code);
                                      }
                                    }
                                  }}
                                  className="w-full px-2.5 py-2 rounded-lg border border-neutral-300 font-bold text-neutral-900 bg-white focus:outline-none focus:border-orange-500 cursor-pointer"
                                >
                                  <option value="NONE">无推荐拓店人 (直属上级代理直接拓店签约)</option>
                                  {partnerSelectOptions.map(opt => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.display}
                                    </option>
                                  ))}
                                </select>
                                <div className="text-[10px] text-neutral-400 mt-1">
                                  从本代理层级下辖的普通代理 / BD 拓客人员中选择
                                </div>
                              </div>
                            </div>

                            {/* 实时归属链路预览 */}
                            <div className="p-2.5 rounded-xl bg-white border border-neutral-200/80 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-600">
                              <span className="font-bold text-neutral-500">变更后归属链路：</span>
                              <span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-800 font-bold">
                                {upperUpperAgentName}
                              </span>
                              <ArrowRight size={12} className="text-neutral-400 shrink-0" />
                              <span className="px-2 py-0.5 rounded bg-neutral-900 text-white font-bold">
                                {boundAgentName} ({boundAgentCode})
                              </span>
                              <ArrowRight size={12} className="text-neutral-400 shrink-0" />
                              <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200 font-bold">
                                推荐拓店：
                                {selectedPartnerValue === 'NONE'
                                  ? '直属上级直接拓店'
                                  : `${partnerAgentName} (${partnerAgentCode})`}
                              </span>
                              <ArrowRight size={12} className="text-neutral-400 shrink-0" />
                              <span className="font-bold text-neutral-900">
                                {storeName || store.storeName}
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            <>
              {/* 1. Key Metrics 4-Grid (Completely Horizontal labels and values) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 bg-gray-50/80 p-3 sm:p-3.5 rounded-xl border border-gray-200 shadow-2xs">
                <div className="bg-white p-2.5 rounded-lg border border-gray-200 shadow-2xs flex flex-col justify-between">
                  <span className="text-[10px] sm:text-[11px] text-gray-500 block whitespace-nowrap">本月流水</span>
                  <div className="text-sm sm:text-base font-bold text-gray-900 font-mono mt-0.5 truncate whitespace-nowrap">
                    ¥{store.monthlyGMV.toLocaleString()}
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-gray-200 shadow-2xs flex flex-col justify-between">
                  <span className="text-[10px] sm:text-[11px] text-gray-500 block whitespace-nowrap">当月单量</span>
                  <div className="text-sm sm:text-base font-bold text-gray-900 font-mono mt-0.5 truncate whitespace-nowrap">
                    {(store.totalOrders || (store.dailyAverageOrders || 0) * 30).toLocaleString()} 单
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-gray-200 shadow-2xs flex flex-col justify-between">
                  <span className="text-[10px] sm:text-[11px] text-gray-500 block whitespace-nowrap">硬件设备</span>
                  <div className="text-sm sm:text-base font-bold text-gray-900 font-mono mt-0.5 truncate whitespace-nowrap">
                    {store.deviceCount} 套
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-gray-200 shadow-2xs flex flex-col justify-between">
                  <span className="text-[10px] sm:text-[11px] text-gray-500 block whitespace-nowrap">业务结算规则</span>
                  <div className="grid grid-cols-3 gap-0.5 bg-gray-100 p-0.5 rounded-md my-1">
                    {(
                      [
                        { key: 'dineIn', label: '到店' },
                        { key: 'takeaway', label: '外卖' },
                        { key: 'cashier', label: '收银机' },
                      ] as const
                    ).map(tab => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setSelectedSettlementBiz(tab.key)}
                        className={`py-0.5 px-1 rounded text-[10px] transition-all cursor-pointer whitespace-nowrap text-center ${
                          selectedSettlementBiz === tab.key
                            ? 'bg-white text-gray-900 shadow-2xs font-bold'
                            : 'text-gray-500 hover:text-gray-800 font-medium'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <div className="text-xs sm:text-[13px] font-normal text-gray-900 truncate whitespace-nowrap">
                    {selectedSettlementBiz === 'dineIn'
                      ? bSplits.dineIn?.settlementType === 'PERCENTAGE'
                        ? '按比例结算'
                        : '保底价结算'
                      : selectedSettlementBiz === 'takeaway'
                      ? bSplits.takeaway?.settlementType === 'PERCENTAGE'
                        ? '按比例结算'
                        : '保底价结算'
                      : '0.38-0.5%'}
                  </div>
                </div>
              </div>

              {/* 2. 3 Business Line Split Rules & Beneficiaries */}
              <div className="p-3.5 sm:p-4 bg-white rounded-xl border border-gray-200 shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-gray-100">
                  <div className="min-w-0">
                    <h4 className="font-semibold text-gray-900 text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap">
                      <Percent className="w-4 h-4 text-gray-600 shrink-0" />
                      <span>商户分润方与三大业务分账规则</span>
                    </h4>
                    <p className="text-[10px] sm:text-[11px] text-gray-500 mt-0.5 whitespace-nowrap">
                      支持多层级代理作为独立分润方 · 银盛支付实时分账划拨
                    </p>
                  </div>
                  {onOpenSplitConfig && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSplitConfig(store);
                      }}
                      className="self-start sm:self-auto px-3 py-1.5 text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg shadow-2xs transition-all flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <Sliders className="w-3.5 h-3.5 text-gray-500" />
                      <span>配置分润方</span>
                    </button>
                  )}
                </div>

                {store.splitBeneficiaries && store.splitBeneficiaries.length > 0 ? (
                  <div className="space-y-2.5 pt-1">
                    {store.splitBeneficiaries.map((b, idx) => (
                      <div key={b.id} className="p-3 bg-gray-50/90 rounded-xl border border-gray-200 space-y-2">
                        <div className="flex items-center justify-between flex-wrap gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="w-5 h-5 rounded-md bg-slate-700 text-white text-[10px] font-semibold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <strong className="text-xs text-gray-900 truncate">{b.accountName}</strong>
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-normal rounded border border-gray-200 shrink-0 whitespace-nowrap">
                              {b.roleName}
                            </span>
                          </div>
                          <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap">代理商编号: {formatAgentId(b.accountId)}</span>
                        </div>

                        {/* Rates row: strictly 1 column on mobile, or 3 columns on PC */}
                        <div className={isMobileDevice ? 'grid grid-cols-1 gap-1.5 text-xs' : 'grid grid-cols-3 gap-2 text-xs'}>
                          <div className="p-2 bg-white rounded-lg border border-gray-200 flex items-center justify-between">
                            <span className="text-gray-600 whitespace-nowrap">
                              1. 到店业务 ({b.dineIn.calcMode === 'ORDER_FIXED' ? '按订单' : b.dineIn.calcMode === 'PORTION_FIXED' ? '按份数' : '按比例'})
                            </span>
                            <strong className="text-gray-900 font-bold whitespace-nowrap">
                              {b.dineIn.calcMode === 'PERCENTAGE' ? `${b.dineIn.value}%` : `¥${b.dineIn.value}/${b.dineIn.calcMode === 'ORDER_FIXED' ? '单' : '份'}`}
                              {b.dineIn.orderScope === 'LOTTERY_AND_DIRECT' && (
                                <span className="ml-1 text-[10px] text-gray-500 font-normal">
                                  (+直购{b.dineIn.directValue}%)
                                </span>
                              )}
                            </strong>
                          </div>

                          <div className="p-2 bg-white rounded-lg border border-gray-200 flex items-center justify-between">
                            <span className="text-gray-600 whitespace-nowrap">
                              2. 外卖业务 ({b.takeaway.calcMode === 'ORDER_FIXED' ? '按订单' : b.takeaway.calcMode === 'PORTION_FIXED' ? '按份数' : '按比例'})
                            </span>
                            <strong className="text-gray-900 font-bold whitespace-nowrap">
                              {b.takeaway.calcMode === 'PERCENTAGE' ? `${b.takeaway.value}%` : `¥${b.takeaway.value}/${b.takeaway.calcMode === 'ORDER_FIXED' ? '单' : '份'}`}
                              {b.takeaway.orderScope === 'LOTTERY_AND_DIRECT' && (
                                <span className="ml-1 text-[10px] text-gray-500 font-normal">
                                  (+直购{b.takeaway.directValue}%)
                                </span>
                              )}
                            </strong>
                          </div>

                          <div className="p-2 bg-white rounded-lg border border-gray-200 flex items-center justify-between">
                            <span className="text-gray-600 whitespace-nowrap">3. 收银机 (按比例)</span>
                            <strong className="text-gray-900 font-bold whitespace-nowrap">
                              {b.cashier.value}% 溢价
                            </strong>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={isMobileDevice ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-3 gap-2.5'}>
                    {/* 1. 到店业务 */}
                    <div className="p-2.5 sm:p-3 bg-gray-50/80 rounded-xl border border-gray-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-gray-900 text-xs flex items-center gap-1 whitespace-nowrap">
                          <Utensils className="w-3.5 h-3.5 text-gray-600" />
                          <span>1. 到店业务</span>
                        </div>
                        <span className="text-[10px] font-normal px-1.5 py-0.5 bg-gray-100 text-gray-700 border border-gray-200 rounded whitespace-nowrap">
                          保底价结算
                        </span>
                      </div>
                      <div className="text-sm font-bold text-gray-900 font-mono whitespace-nowrap">
                        {bSplits.dineIn.calcMode === 'ORDER_FIXED' ? `¥${bSplits.dineIn.value} /单` : `${bSplits.dineIn.value}%`}
                      </div>
                      <p className="text-[10px] text-gray-500 line-clamp-1">{bSplits.dineIn.desc}</p>
                    </div>

                    {/* 2. 外卖业务 */}
                    <div className="p-2.5 sm:p-3 bg-gray-50/80 rounded-xl border border-gray-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-gray-900 text-xs flex items-center gap-1 whitespace-nowrap">
                          <Bike className="w-3.5 h-3.5 text-gray-600" />
                          <span>2. 外卖业务</span>
                        </div>
                        <span className="text-[10px] font-normal px-1.5 py-0.5 bg-gray-100 text-gray-700 border border-gray-200 rounded whitespace-nowrap">
                          保底价结算
                        </span>
                      </div>
                      <div className="text-sm font-bold text-gray-900 font-mono whitespace-nowrap">
                        {bSplits.takeaway.calcMode === 'PORTION_FIXED' ? `¥${bSplits.takeaway.value} /份` : bSplits.takeaway.calcMode === 'ORDER_FIXED' ? `¥${bSplits.takeaway.value} /单` : `${bSplits.takeaway.value}%`}
                      </div>
                      <p className="text-[10px] text-gray-500 line-clamp-1">{bSplits.takeaway.desc}</p>
                    </div>

                    {/* 3. 收银机业务 */}
                    <div className="p-2.5 sm:p-3 bg-gray-50/80 rounded-xl border border-gray-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-gray-900 text-xs flex items-center gap-1 whitespace-nowrap">
                          <Monitor className="w-3.5 h-3.5 text-gray-600" />
                          <span>3. 收银机业务</span>
                        </div>
                        <span className="text-[10px] font-normal px-1.5 py-0.5 bg-gray-100 text-gray-700 border border-gray-200 rounded whitespace-nowrap">
                          扣点溢价分润
                        </span>
                      </div>
                      <div className="text-sm font-bold text-gray-900 font-mono whitespace-nowrap">
                        {bSplits.cashier.calcMode === 'PERCENTAGE' ? `${bSplits.cashier.value}%` : `¥${bSplits.cashier.value} /单`}
                      </div>
                      <p className="text-[10px] text-gray-500 line-clamp-1">{bSplits.cashier.desc}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Qualification Photos / Certificates */}
              <div className="p-3.5 sm:p-4 bg-gray-50/80 rounded-xl border border-gray-200 space-y-2.5">
                <h4 className="font-semibold text-gray-900 text-xs flex items-center gap-1.5 whitespace-nowrap">
                  <ShieldCheck className="w-4 h-4 text-gray-600" />
                  商户营业执照与现场照片资质
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                  {[
                    { label: '营业执照', url: store.licenseImageUrl },
                    { label: '门头全景', url: store.storeFrontImageUrl },
                    { label: '店内环境', url: store.indoorImageUrl },
                    { label: '收银台与台卡', url: store.cashierImageUrl },
                  ].map((photo, idx) =>
                    photo.url ? (
                      <div
                        key={idx}
                        className="space-y-1.5 text-center cursor-pointer group"
                        onClick={() => setPreviewImage(photo.url!)}
                      >
                        <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white aspect-4/3">
                          <img
                            src={photo.url}
                            alt={photo.label}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <span className="text-[10px] text-gray-600 font-semibold block whitespace-nowrap">
                          {photo.label}
                        </span>
                      </div>
                    ) : null
                  )}
                </div>
              </div>

              {/* 4. Multi-tier Agent Binding Chain */}
              <div className="p-3.5 sm:p-4 bg-gray-50/80 rounded-xl border border-gray-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="font-semibold text-gray-900 text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap">
                      <Layers className="w-4 h-4 text-gray-600" />
                      <span>渠道归属及代理商链路</span>
                    </h4>
                    {isPlatformAdmin && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-normal text-gray-700 bg-gray-100 border border-gray-200 whitespace-nowrap">
                        平台特权
                      </span>
                    )}
                  </div>
                  {isPlatformAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditingChain) {
                          handleCancelEdit();
                        } else {
                          handleStartEdit();
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-normal text-gray-700 hover:text-gray-900 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
                      title="拼就乐平台有编辑权限：修改渠道归属及代理商链路"
                    >
                      <Pencil className="w-3.5 h-3.5 text-gray-500" />
                      <span>{isEditingChain ? '取消编辑' : '修改链路'}</span>
                    </button>
                  )}
                </div>

                {saveSuccessMsg && (
                  <div className="p-2 rounded-lg bg-gray-100 border border-gray-300 text-gray-800 text-xs flex items-center gap-1.5 animate-in fade-in duration-200">
                    <Check className="w-4 h-4 shrink-0 text-gray-700" />
                    <span>{saveSuccessMsg}</span>
                  </div>
                )}

                {isEditingChain ? (
                  <div className="p-3.5 bg-white rounded-xl border border-gray-200 shadow-2xs space-y-3">
                    {/* 顶部标题与简要说明 */}
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100 flex-wrap gap-1.5">
                      <div className="space-y-0.5">
                        <span className="text-xs font-semibold text-gray-900 flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5 text-gray-600" />
                          修改门店渠道归属 (系统全层级统一列表)
                        </span>
                        <p className="text-[10px] text-gray-500">
                          简化规则：在下方列表中搜索并选择任意层级的代理商名称，门店即归属在该代理商下，保存后自动生成并显示归属链路。
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-normal text-gray-700 bg-gray-100 border border-gray-200 whitespace-nowrap">
                        一键选定层级 · 自动推导链路
                      </span>
                    </div>

                    {saveErrorMsg && (
                      <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                        <span>{saveErrorMsg}</span>
                      </div>
                    )}

                    {/* 搜索与分类快速过滤栏 */}
                    <div className="space-y-2 bg-gray-50/70 p-2.5 rounded-xl border border-gray-100">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={searchAgentQuery}
                          onChange={(e) => setSearchAgentQuery(e.target.value)}
                          placeholder="搜索代理商全称、层级(一级/二级/普代/BD)、区域或账号..."
                          autoFocus
                          className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-500 text-gray-900 placeholder:text-gray-400"
                        />
                        {searchAgentQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchAgentQuery('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      {/* 快捷层级过滤标签 */}
                      <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                        <span className="text-gray-400 text-[10px] shrink-0">快捷筛选:</span>
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryTab('ALL')}
                          className={`px-2 py-0.5 rounded-lg border text-[10px] transition-colors cursor-pointer ${
                            selectedCategoryTab === 'ALL'
                              ? 'bg-slate-800 text-white border-slate-800 font-medium'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          全部 ({categoryCounts.all})
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryTab('PARTNER')}
                          className={`px-2 py-0.5 rounded-lg border text-[10px] transition-colors cursor-pointer ${
                            selectedCategoryTab === 'PARTNER'
                              ? 'bg-slate-800 text-white border-slate-800 font-medium'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          普通代理/BD ({categoryCounts.partner})
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryTab('LEVEL_2')}
                          className={`px-2 py-0.5 rounded-lg border text-[10px] transition-colors cursor-pointer ${
                            selectedCategoryTab === 'LEVEL_2'
                              ? 'bg-slate-800 text-white border-slate-800 font-medium'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          二级区域代理 ({categoryCounts.level2})
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryTab('LEVEL_1')}
                          className={`px-2 py-0.5 rounded-lg border text-[10px] transition-colors cursor-pointer ${
                            selectedCategoryTab === 'LEVEL_1'
                              ? 'bg-slate-800 text-white border-slate-800 font-medium'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          一级城市总代 ({categoryCounts.level1})
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryTab('HQ')}
                          className={`px-2 py-0.5 rounded-lg border text-[10px] transition-colors cursor-pointer ${
                            selectedCategoryTab === 'HQ'
                              ? 'bg-slate-800 text-white border-slate-800 font-medium'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          平台直属 ({categoryCounts.hq})
                        </button>
                      </div>
                    </div>

                    {/* 代理商单列表 (列出系统内所有的层级的代理商名称，支持点击直接选中) */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-gray-400 px-1">
                        <span>点击下方任意代理商，门店即归属于该层级：</span>
                        <span>共找到 {filteredAgentList.length} 个候选层级</span>
                      </div>

                      <div className="max-h-56 sm:max-h-64 overflow-y-auto divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
                        {filteredAgentList.length > 0 ? (
                          filteredAgentList.map((item: UnifiedAgentItem) => {
                            const isSelected = selectedAgentId === item.id;
                            return (
                              <div
                                key={item.id}
                                onClick={() => setSelectedAgentId(item.id)}
                                className={`px-3 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-slate-50/90 border-l-4 border-l-slate-800'
                                    : 'hover:bg-gray-50/80 border-l-4 border-l-transparent'
                                }`}
                              >
                                {/* 单选圈 */}
                                <div className="shrink-0">
                                  <div
                                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                                      isSelected
                                        ? 'border-slate-800 bg-slate-800 text-white'
                                        : 'border-gray-300 bg-white'
                                    }`}
                                  >
                                    {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                  </div>
                                </div>

                                {/* 代理商信息 */}
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className={`text-xs truncate ${isSelected ? 'font-bold text-gray-900' : 'text-gray-800 font-medium'}`}>
                                      {item.name}
                                    </span>
                                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-normal border shrink-0 ${item.badgeClass}`}>
                                      {item.tierLabel}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2.5 text-[10px] text-gray-400 flex-wrap">
                                    {item.region && <span>📍 {item.region}</span>}
                                    {item.parentName && (
                                      <span className="truncate">🔗 所属上级: {item.parentName}</span>
                                    )}
                                    {item.username && <span className="font-mono">👤 {item.username}</span>}
                                  </div>
                                </div>

                                {/* 选中提示徽章 */}
                                {isSelected && (
                                  <div className="shrink-0 flex items-center gap-1 text-[10px] font-medium text-slate-800 bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">
                                    <Check className="w-3 h-3 text-slate-800" />
                                    <span>已选为直接归属</span>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <div className="py-6 text-center text-xs text-gray-400 space-y-1">
                            <p>未搜索到 “{searchAgentQuery}” 相关的代理商名称</p>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchAgentQuery('');
                                setSelectedCategoryTab('ALL');
                              }}
                              className="text-gray-700 hover:underline text-[11px] cursor-pointer"
                            >
                              清除搜索词并查看全部
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 选定后自动推导并实时显示的归属链路卡片 */}
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                      <div className="flex items-center justify-between flex-wrap gap-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-xs font-semibold text-gray-900 truncate">
                            选定归属：{currentSelectedAgent ? currentSelectedAgent.name : '拼就乐平台总部'}
                          </span>
                          {currentSelectedAgent && (
                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-normal border shrink-0 ${currentSelectedAgent.badgeClass}`}>
                              {currentSelectedAgent.tierLabel}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-600 bg-gray-200/70 px-1.5 py-0.5 rounded shrink-0">
                          自动关联上下级链路
                        </span>
                      </div>

                      <div className="bg-white p-2.5 rounded-lg border border-gray-200 shadow-2xs">
                        <span className="text-[10px] text-gray-400 block mb-1">自动生成的代理归属全链路：</span>
                        <div className="flex items-center gap-1 text-[11px] flex-wrap">
                          {currentResolvedChain.chainFlow.map((node: { name: string; tier: string; isDirectNode?: boolean }, idx: number) => (
                            <React.Fragment key={idx}>
                              {idx > 0 && <span className="text-gray-400 font-normal shrink-0">➔</span>}
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] shrink-0 ${
                                  node.isDirectNode
                                    ? 'bg-slate-800 text-white font-medium shadow-2xs'
                                    : node.tier === '门店'
                                    ? 'bg-gray-100 text-gray-900 font-medium border border-gray-300'
                                    : 'bg-gray-50 text-gray-700 font-normal border border-gray-200'
                                }`}
                              >
                                {node.name}
                                {node.isDirectNode && ' (直接挂靠)'}
                              </span>
                            </React.Fragment>
                          ))}
                        </div>
                      </div>

                      <p className="text-[10px] text-gray-500 leading-tight">
                        提示：该门店将归属在【{currentResolvedChain.directAgentName}】下，系统已根据上下级拓扑关系自动生成上级全链路，保存后即生效。
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-gray-100 flex-wrap gap-2">
                      <div className="flex items-center gap-2 text-[10px] text-gray-400">
                        <button
                          type="button"
                          onClick={() => setSelectedAgentId('usr_hq_admin')}
                          className="text-gray-500 hover:text-gray-800 underline cursor-pointer"
                        >
                          重置为拼就乐平台直辖
                        </button>
                        <span>· 保存后将同步该门店的多级分润方账号信息</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="px-3 py-1.5 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer border border-gray-200"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveChain}
                          className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-800 hover:bg-slate-900 active:bg-black rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>保存归属链路</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-2.5">
                    <div className="flex items-center justify-between flex-wrap gap-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">当前直接归属：</span>
                        <span className="font-semibold text-gray-900">
                          {store.partnerName || store.level2AgentName || store.level1AgentName || '拼就乐平台直辖'}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-gray-100 text-gray-700 border border-gray-200">
                          {store.partnerName ? '普代/BD' : store.level2AgentName ? '二级代理' : store.level1AgentName ? '一级总代' : '平台直属'}
                        </span>
                      </div>
                    </div>

                    <div className="bg-gray-50/80 p-2.5 rounded-lg border border-gray-200">
                      <span className="text-[10px] text-gray-400 block mb-1.5">代理归属链路流向：</span>
                      <div className="flex items-center gap-1.5 text-xs flex-wrap">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-white text-gray-700 border border-gray-200 shrink-0">
                          拼就乐平台
                        </span>
                        {store.level1AgentName && (
                          <>
                            <span className="text-gray-400 font-normal shrink-0">➔</span>
                            <span className="px-2 py-0.5 rounded text-[11px] bg-white text-gray-700 border border-gray-200 shrink-0">
                              {store.level1AgentName} (一级)
                            </span>
                          </>
                        )}
                        {store.level2AgentName && (
                          <>
                            <span className="text-gray-400 font-normal shrink-0">➔</span>
                            <span className="px-2 py-0.5 rounded text-[11px] bg-white text-gray-700 border border-gray-200 shrink-0">
                              {store.level2AgentName} (二级)
                            </span>
                          </>
                        )}
                        {store.partnerName && (
                          <>
                            <span className="text-gray-400 font-normal shrink-0">➔</span>
                            <span className="px-2 py-0.5 rounded text-[11px] bg-white text-gray-700 border border-gray-200 shrink-0">
                              {store.partnerName} (普代/BD)
                            </span>
                          </>
                        )}
                        <span className="text-gray-400 font-normal shrink-0">➔</span>
                        <span className="px-2 py-0.5 rounded text-[11px] bg-gray-900 text-white font-medium shrink-0">
                          {store.storeName} (本门店)
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 5. Hardware & Settlement Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                <div className="p-3 sm:p-3.5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-2">
                  <h4 className="font-semibold text-gray-900 text-xs flex items-center gap-1.5 whitespace-nowrap">
                    <Speaker className="w-4 h-4 text-gray-600" />
                    硬件设备配置
                  </h4>
                  <div className="space-y-1.5 text-[11px] text-gray-600">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 whitespace-nowrap">主控音箱SN号:</span>
                      <span className="font-mono font-bold text-gray-900 whitespace-nowrap">{store.speakerSn}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 whitespace-nowrap">桌牌音箱发放:</span>
                      <span className="font-bold text-gray-900 whitespace-nowrap">{store.deviceCount} 套</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 whitespace-nowrap">扫码点餐台卡:</span>
                      <span className="font-medium text-gray-800 whitespace-nowrap">{store.qrCodeStands} 张</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 whitespace-nowrap">云打印机:</span>
                      <span className="font-medium text-gray-800 whitespace-nowrap">{store.printerCount} 台</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 sm:p-3.5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-2">
                  <h4 className="font-semibold text-gray-900 text-xs flex items-center gap-1.5 whitespace-nowrap">
                    <CreditCard className="w-4 h-4 text-gray-600" />
                    资质与打款结算
                  </h4>
                  <div className="space-y-1.5 text-[11px] text-gray-600">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 whitespace-nowrap">统一信用代码:</span>
                      <span className="font-mono text-gray-800 text-[10px] truncate max-w-[150px] whitespace-nowrap">{store.licenseNumber}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 whitespace-nowrap">结算通道:</span>
                      <span className="font-bold text-gray-900 whitespace-nowrap">{store.settlementType}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 whitespace-nowrap">结算账号:</span>
                      <span className="font-mono text-gray-800 break-all text-[10px]">{store.settlementAccount}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 whitespace-nowrap">店长联系:</span>
                      <span className="font-medium text-gray-800 whitespace-nowrap">{store.contactName} ({store.phone})</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Pinned Footer Actions */}
        <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-t border-gray-100 bg-white flex items-center justify-between gap-2 shrink-0 flex-wrap">
          <div className="flex items-center gap-2">
            {onOpenDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDelete(store);
                }}
                className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                解绑门店
              </button>
            )}
            {isPlatformAdmin && (
              <button
                type="button"
                onClick={() => {
                  if (isEditingProfile) {
                    handleCancelEditProfile();
                  } else {
                    handleStartEditProfile();
                  }
                }}
                className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {isEditingProfile ? '取消编辑资料' : '编辑门店资料'}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isEditingProfile ? (
              <>
                <button
                  type="button"
                  onClick={handleCancelEditProfile}
                  className="px-3.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="px-4 py-1.5 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-xs whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>提交平台审核</span>
                </button>
              </>
            ) : (
              <>
                {onOpenSplitConfig && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSplitConfig(store);
                    }}
                    className="px-3.5 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
                  >
                    分润设置
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  关闭
                </button>
              </>
            )}
          </div>
        </div>

        {/* Image Preview Modal */}
        {previewImage && (
          <div
            className="fixed inset-0 z-60 bg-black/85 flex items-center justify-center p-4 animate-in fade-in"
            onClick={() => setPreviewImage(null)}
          >
            <div className="relative max-w-xl max-h-[85vh] w-full" onClick={e => e.stopPropagation()}>
              <img
                src={previewImage}
                alt="资质照片预览"
                className="max-w-full max-h-[80vh] mx-auto object-contain rounded-2xl shadow-2xl border border-white/20"
              />
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white p-2 rounded-full cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
