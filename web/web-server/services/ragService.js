const ProductModel = require('../models/ProductModel');
const VectorChunkModel = require('../models/VectorChunkModel');
const KnowledgeDocumentModel = require('../models/KnowledgeDocumentModel');
const axios = require('axios');

// 智谱 AI API 配置（从环境变量读取，避免密钥入库）
const ZHIPU_API_KEY = process.env.ZHIPU_API_KEY || '';
if (!ZHIPU_API_KEY) {
    console.warn('[ragService] 未检测到 ZHIPU_API_KEY 环境变量，RAG 功能将不可用');
}
const ZHIPU_API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
const ZHIPU_EMBEDDING_URL = 'https://open.bigmodel.cn/api/paas/v4/embeddings';

// 备用 API 端点
const ZHIPU_API_URL_V2 = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';

// Embedding缓存，避免重复调用API
const embeddingCache = new Map();

/**
 * 调用智谱AI Embedding API生成文本嵌入向量
 * @param {string} text - 需要生成向量的文本
 * @returns {Promise<Array<number>>} 向量数组
 */
async function generateEmbedding(text) {
  // 检查缓存
  const cacheKey = text.substring(0, 100);
  if (embeddingCache.has(cacheKey)) {
    return embeddingCache.get(cacheKey);
  }
  
  try {
    const response = await axios.post(
      ZHIPU_EMBEDDING_URL,
      {
        model: 'embedding-2',
        input: text
      },
      {
        headers: {
          'Authorization': `Bearer ${ZHIPU_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );
    
    if (response.data && response.data.data && response.data.data[0]) {
      const embedding = response.data.data[0].embedding;
      // 缓存结果
      embeddingCache.set(cacheKey, embedding);
      return embedding;
    }
    
    throw new Error('Embedding API响应格式错误');
  } catch (error) {
    console.error('智谱AI Embedding调用失败，使用备用关键词向量:', error.message);
    // 如果API调用失败，回退到关键词向量
    return generateKeywordVector(text);
  }
}

/**
 * 备用：基于关键词的简单向量（当Embedding API不可用时）
 * @param {string} text - 文本
 * @returns {Array<number>} 向量数组
 */
function generateKeywordVector(text) {
  const keywords = [
    '长征', '火箭', '航天', '飞机', '模型', '卫星', '飞船', '空间站',
    '神舟', '天宫', '嫦娥', '玉兔', '北斗', '东方红', '土星',
    '价格', '多少钱', '便宜', '贵', '优惠', '折扣',
    '规格', '尺寸', '大小', '长', '宽', '高', '重量',
    '材质', '塑料', '金属', '合金', '木质', '树脂',
    '推荐', '适合', '新手', '入门', '专业', '收藏',
    '送礼', '生日', '儿童', '成人', '学生',
    '评分', '销量', '库存', '热销', '好评',
    '包装', '运输', '气泡膜', '珍珠棉', '纸箱', '胶带', '缓冲', '易碎品', '向上', '干燥剂', '扎带',
    '维护', '保养', '清洁', '存放', '检查', '修复', '划痕', '氧化', '锈蚀', '防尘', '防潮',
    '电池', '充电', '使用', '操作', '安装', '拆卸', '组装', '调试'
  ];
  
  const textLower = text.toLowerCase();
  return keywords.map(keyword => textLower.includes(keyword) ? 1.0 : 0.0);
}

// 简单的内存向量存储实现（支持真正的语义嵌入）
class SimpleVectorStore {
  constructor() {
    this.documents = [];
    this.vectors = [];
  }

  static async fromDocuments(documents) {
    const store = new SimpleVectorStore();
    store.documents = documents;
    
    // 使用智谱AI Embedding生成向量
    console.log(`正在为 ${documents.length} 个文档生成语义嵌入向量...`);
    store.vectors = [];
    
    for (let i = 0; i < documents.length; i++) {
      const doc = documents[i];
      try {
        const textToEmbed = doc.pageContent.substring(0, 800);
        const vector = await generateEmbedding(textToEmbed);
        store.vectors.push(vector);
        
        if ((i + 1) % 5 === 0) {
          console.log(`已处理 ${i + 1}/${documents.length} 个文档`);
        }
      } catch (error) {
        console.error(`文档 ${i} 向量化失败，使用备用方案:`, error.message);
        store.vectors.push(generateKeywordVector(doc.pageContent));
      }
    }
    
    console.log(`✓ 所有文档向量化完成`);
    return store;
  }

  async similaritySearch(query, k = 4) {
    // 使用智谱AI Embedding生成查询向量
    let queryVector;
    try {
      queryVector = await generateEmbedding(query);
    } catch (error) {
      console.error('查询向量化失败，使用备用方案:', error.message);
      queryVector = generateKeywordVector(query);
    }
    
    // 计算相似度
    const similarities = this.vectors.map((vector, index) => {
      const doc = this.documents[index];
      const docText = doc.pageContent.toLowerCase();
      const queryLower = query.toLowerCase();
      
      // 使用余弦相似度计算
      let score = this.cosineSimilarity(queryVector, vector);
      
      // 额外的文本匹配加分（增强检索效果）
      const title = (doc.metadata.title || '').toLowerCase();
      
      // 关键词直接匹配加分
      const keywords = queryLower.replace(/[？？!！，。]/g, '').split(/\s+/);
      keywords.forEach(keyword => {
        if (keyword.length >= 2) {
          if (title.includes(keyword)) {
            score += 0.1;
          }
          if (docText.includes(keyword)) {
            score += 0.05;
          }
        }
      });
      
      return { index, score };
    });
    
    // 排序并返回前k个
    similarities.sort((a, b) => b.score - a.score);
    
    return similarities.slice(0, k).map(item => ({
      ...this.documents[item.index],
      score: item.score
    }));
  }

  cosineSimilarity(a, b) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    
    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}

// 内存向量存储实例
let vectorStore = null;

// 航天模型知识库
const aerospaceKnowledgeBase = `# 航天模型RAG知识库（全9款） 
 ## 一、长征2号运载火箭模型 
 ### 1. 原型基础参数 
 - **总体定位**：中国首个大型运载火箭，由航天一院研制，是长征系列运载火箭的技术基石，衍生出CZ-2A/C/D/E/F等多个型号，累计执行4次发射任务，2012年获“金牌火箭”称号。 
 - **核心参数**：全长32.6米，最大直径3.35米，起飞重量190吨，近地轨道运载能力1.8吨，推进剂为偏二甲肼+四氧化二氮。 
 - **衍生代表**：CZ-2F是载人航天工程专用火箭，全长58.4米，起飞质量约480吨，近地轨道运载能力8.6吨，具备高可靠性载人保障能力。 
 
 ### 2. 模型规格（市面主流） 
 | 规格项 | 主流配置 | 
 |--------|----------| 
 | 比例 | 1:280 / 1:150 / 1:100 | 
 | 材质 | 主体为**锌合金/航空级铝合金**，底座为ABS工程塑料 | 
 | 尺寸 | 1:280款约22-25cm高，1:100款约32-35cm高 | 
 | 工艺 | 高精度压铸+仿真涂装，分瓣还原箭体结构，细节还原度≥95% | 
 | 适用场景 | 桌面收藏、办公室摆件、航天科普教具 | 
 
 ### 3. 买家高频问答 
 - Q：模型是否还原真实火箭结构？ 
   A：1:100及以上比例模型还原一子级四台摇摆发动机、二子级仪器舱、级间段等核心结构，CZ-2F款可展示逃逸塔细节。 
 - Q：材质是否坚固，适合儿童把玩？ 
   A：推荐14岁以上人群使用，合金材质坚固耐摔，但精密细节（如发动机喷口）需避免剧烈磕碰。 
 
 ## 二、长征7号运载火箭模型 
 ### 1. 原型基础参数 
 - **总体定位**：新一代中型两级液体捆绑式运载火箭，主要用于发射近地轨道/太阳同步轨道载荷，是中国空间站货运飞船（天舟）的专属运载火箭。 
 - **核心参数**：全箭总长53.1米，芯级直径3.35米，助推器直径2.25米，起飞质量约595吨，近地轨道运载能力13.5吨，700公里太阳同步轨道运载能力5.5吨。 
 
 ### 2. 模型规格（市面主流） 
 | 规格项 | 主流配置 | 
 |--------|----------| 
 | 比例 | 1:280 / 1:200 / 1:150 | 
 | 材质 | 锌合金压铸+ABS配件，金属质感强，耐腐蚀 | 
 | 尺寸 | 1:280款约19-22cm高，1:150款约35-38cm高 | 
 | 工艺 | 精准复刻助推器捆绑结构、液氧煤油贮箱分瓣，带专属发射底座 | 
 | 适用场景 | 航天院校教具、科技馆展示、收藏级摆件 | 
 
 ### 3. 买家高频问答 
 - Q：为何是空间站专属运载火箭？ 
   A：原型火箭专为发射天舟货运飞船设计，具备高可靠性和精准入轨能力，模型可配套空间站模型组合展示“发射-对接”场景。 
 - Q：模型重量如何，摆放是否稳定？ 
   A：1:150款合金材质约1.2-1.5kg，搭配加重底座，摆放稳固，适合长期展示。 
 
 ## 三、长征八号运载火箭合金模型 
 ### 1. 原型基础参数 
 - **总体定位**：新一代中型两级液体运载火箭，主打商业卫星发射，是中国首款应用**自抗扰主动减载技术**、**发动机节流技术**的火箭，采用模块化设计，产品化率95%。 
 - **核心参数**：全箭总长50.3米，芯一级直径3.35米，二级直径3米，起飞质量约356吨，700公里太阳同步轨道运载能力4.5吨，地球同步转移轨道运载能力2.8吨。 
 - **技术亮点**：无全箭模态试验，通过数学建模与仿真完成研制，实现“绿色环保”（液氢液氧推进剂，燃烧产物为水）。 
 
 ### 2. 模型规格（市面主流） 
 | 规格项 | 主流配置 | 
 |--------|----------| 
 | 比例 | 1:150（主流）/ 1:100 | 
 | 材质 | 高强度锌合金+透明亚克力整流罩，还原液氢液氧贮箱轻量化特性 | 
 | 尺寸 | 1:150款约33-36cm高，1:100款约50-52cm高 | 
 | 工艺 | 分节可拆卸，还原一子级/二子级分离结构，仿真涂装还原“绿箭”外观 | 
 | 适用场景 | 商业航天爱好者收藏、科普教学、企业展厅展示 | 
 
 ### 3. 买家高频问答 
 - Q：模型可拆卸吗？ 
   A：主流1:150/1:100款支持分节拆卸，可展示一级/二级分离、整流罩打开等状态，还原真实飞行流程。 
 - Q：与长征七号模型的区别？ 
   A：长征八号取消助推器，采用两级串联构型，模型外观更简洁，且还原液氢液氧发动机细节，与长征七号（液氧煤油）形成技术对比。 
 
 ## 四、长征十二号运载火箭模型 
 ### 1. 原型基础参数 
 - **总体定位**：新一代中型低温液体运载火箭，**中国首款3.8米直径单芯级火箭**，无助推器，采用两级串联最简构型，是目前中国低轨运力最强的单芯级火箭，支撑大规模星座组网需求。 
 - **核心参数**：全长约62米（20层楼高），起飞质量约430吨，箭体直径3.8米，一级采用4台YF-100K液氧煤油发动机，二级采用2台YF-115液氧煤油发动机，近地轨道运载能力≥12吨，700公里太阳同步轨道运载能力≥6吨。 
 - **技术亮点**：支持水平转运/组装/测试“三平模式”，可铁路运输至全国各发射场；一级具备海上/陆地回收能力（长征十二号B回收型号）。 
 
 ### 2. 模型规格（市面主流） 
 | 规格项 | 主流配置 | 
 |--------|----------| 
 | 比例 | 1:200 / 1:150 | 
 | 材质 | 锌合金+ABS，精准还原3.8米直径大箭体特征 | 
 | 尺寸 | 1:200款约31-34cm高，1:150款约41-43cm高 | 
 | 工艺 | 还原单芯级串联构型，无助推器设计，发动机喷口细节精准复刻 | 
 | 适用场景 | 航天科技爱好者收藏、商业航天主题展示、国防教育教具 | 
 
 ### 3. 买家高频问答 
 - Q：为何是“最强单芯级火箭”？ 
   A：原型火箭无助推器，单芯级推力达500吨级，模型可直观展示其“大直径、大推力”核心特征，是长征系列中独特的单芯级构型。 
 - Q：是否还原回收结构？ 
   A：1:150款可还原一级支架腿回收结构（长征十二号B回收型号特征），适合深度航天爱好者收藏。 
 
 ## 五、土星5号火箭模型 
 ### 1. 原型基础参数 
 - **总体定位**：美国NASA研制的超重型运载火箭，是人类历史上推力最大的运载火箭，唯一用于载人登月任务的火箭（阿波罗计划），1967-1973年共发射13次，成功将12名宇航员送上月球。 
 - **核心参数**：全长110.6米，起飞质量约3039吨，近地轨道运载能力118吨，地月转移轨道运载能力45吨，一级采用5台F-1液氧煤油发动机，单台推力6800千牛。 
 
 ### 2. 模型规格（市面主流） 
 | 规格项 | 主流配置 | 
 |--------|----------| 
 | 比例 | 1:200（经典款）/ 1:144 | 
 | 材质 | 合金压铸+塑料配件，还原多级分离结构 | 
 | 尺寸 | 1:200款约55-58cm高，1:144款约77-80cm高 | 
 | 工艺 | 精准复刻S-IC一级、S-II二级、S-IVB三级及逃逸塔，带专属纪念底座 | 
 | 适用场景 | 航天历史收藏、博物馆展示、科幻主题摆件 | 
 
 ### 3. 买家高频问答 
 - Q：模型是否还原多级分离？ 
   A：1:200及以上比例款支持三级可拆卸分离，还原真实登月任务流程，部分款含降落伞配件（模拟回收）。 
 - Q：与中国长征系列模型的对比价值？ 
   A：作为人类登月专属火箭，是航天历史收藏的核心款，与中国长征系列搭配可展示“中美航天技术发展对比”。 
 
 ## 六、风云四号卫星模型 
 ### 1. 原型基础参数 
 - **总体定位**：中国第二代静止轨道气象卫星，实现静止轨道三维大气廓线探测、高分辨率高频次观测，是中国气象卫星技术“并跑领跑”的核心装备。 
 - **核心参数**：FY-4B为首发业务星，设计寿命7年，搭载先进静止轨道辐射成像仪、干涉式大气垂直探测仪、快速成像仪，快速成像仪实现全球静止气象卫星最高250米空间分辨率观测，区域扫描仅需1分钟。 
 - **技术亮点**：FY-4A首次实现静止轨道红外高光谱探测，FY-4B快速成像仪观测效率大幅提升。 
 
 ### 2. 模型规格（市面主流） 
 | 规格项 | 主流配置 | 
 |--------|----------| 
 | 比例 | 1:30（主流）/ 1:20 | 
 | 材质 | 锌合金+亚克力，还原卫星三轴稳定构型 | 
 | 尺寸 | 1:30款约25-28cm长，1:20款约38-42cm长 | 
 | 工艺 | 精准复刻太阳能电池板、辐射成像仪载荷舱，带卫星轨道运行底座 | 
 | 适用场景 | 气象科普教具、航天科研展示、办公室摆件 | 
 
 ### 3. 买家高频问答 
 - Q：模型是否还原核心载荷？ 
   A：1:30款可还原干涉式大气垂直探测仪、快速成像仪等核心载荷外观，搭配说明书可讲解其气象观测功能。 
 - Q：与风云二号卫星模型的区别？ 
   A：风云四号为三轴稳定构型，太阳能翼面积更大，模型外观更具科技感，且还原多载荷集成特征，优于风云二号自旋稳定构型。 
 
 ## 七、神舟十二号模型合金 
 ### 1. 原型基础参数 
 - **总体定位**：中国载人航天工程第12艘载人飞船，是空间站关键技术验证阶段第四次飞行任务，首次实现空间站阶段载人飞行，搭载3名航天员在轨驻留3个月，完成舱外维修、科学实验等任务。 
 - **核心参数**：发射质量8.1吨，全长9米，最大直径2.8米，由轨道舱、返回舱、推进舱组成，具备自主快速交会对接能力。 
 
 ### 2. 模型规格（市面主流） 
 | 规格项 | 主流配置 | 
 |--------|----------| 
 | 比例 | 1:50 / 1:40（收藏款） | 
 | 材质 | 锌合金压铸+仿真涂装，金属质感强 | 
 | 尺寸 | 1:50款约18-20cm长，1:40款约22-25cm长 | 
 | 工艺 | 还原轨道舱太阳能翼、返回舱隔热层、推进舱喷口细节，部分款含航天员摆件 | 
 | 适用场景 | 载人航天收藏、科普教具、礼品摆件 | 
 
 ### 3. 买家高频问答 
 - Q：模型是否可拆分展示舱段？ 
   A：1:40收藏款支持轨道舱/返回舱/推进舱拆分，可单独展示各舱段功能，搭配空间站模型可还原对接场景。 
 - Q：材质是否适合送礼？ 
   A：合金材质质感高级，搭配专属礼盒，是航天主题礼品的首选，适合送给航天爱好者、学生或职场人士。 
 
 ## 八、空间站模型 
 ### 1. 原型基础参数 
 - **总体定位**：中国“天宫”空间站，三舱“T”字形布局，由天和核心舱、问天实验舱、梦天实验舱组成，总质量68.5吨，总长度约20米，是中国自主研制的规模最大、系统最复杂的航天器，支持3名航天员长期驻留，寿命可达15年。 
 - **核心参数**：天和核心舱长16.6米，发射质量22.5吨；问天/梦天实验舱长17.9米，发射质量约23吨；配备10米长机械臂，最大承载质量25吨；三结砷化镓电池供电，总供电能力27kW。 
 - **功能定位**：天和核心舱负责控制管理，问天实验舱侧重生命科学研究，梦天实验舱侧重微重力科学研究，搭载巡天光学舱（共轨飞行）。 
 
 ### 2. 模型规格（市面主流） 
 | 规格项 | 主流配置 | 
 |--------|----------| 
 | 比例 | 1:50 / 1:80 / 1:150 | 
 | 材质 | 合金+高透明亚克力，还原舱段对接结构 | 
 | 尺寸 | 1:50款约40-45cm长，1:150款约13-15cm长 | 
 | 工艺 | 精准复刻“T”字形布局，还原太阳能翼、机械臂、对接接口，部分款带灯光效果 | 
 | 适用场景 | 航天收藏、科技馆展示、航天院校教学、企业展厅 | 
 
 ### 3. 买家高频问答 
 - Q：模型是否还原机械臂？ 
   A：1:50/1:80款可还原10米长机械臂，支持多角度转动，可模拟舱外作业场景，是空间站模型的核心亮点。 
 - Q：与国际空间站模型的区别？ 
   A：中国空间站为三舱“T”字形布局，结构更紧凑，太阳能翼为柔性设计，模型外观更具中国特色，且还原梦天实验舱货物自动转移机构。 
 
 ## 九、玉兔号登月探测器合金模型 
 ### 1. 原型基础参数 
 - **总体定位**：中国首辆月球车，嫦娥三号探测器的巡视器，2013年12月成功着陆月球表面，是人类继苏联月球2号后首个踏上月球的无人月球车，超额完成972天任务（设计寿命3个月）。 
 - **核心参数**：总质量140千克，长1.5米、宽1米、高1.1米，六轮全驱独立转向，具备20度爬坡、20厘米越障能力，能源为太阳能，耐受月球-180℃~150℃极端环境，搭载全景相机、红外成像光谱仪等探测仪器。 
 
 ### 2. 模型规格（市面主流） 
 | 规格项 | 主流配置 | 
 |--------|----------| 
 | 比例 | 1:8 / 1:10 / 1:2（高端款） | 
 | 材质 | 锌合金+999镀金涂层（高端款），还原月面行驶质感 | 
 | 尺寸 | 1:10款约15-18cm长，1:2款约75-80cm长 | 
 | 工艺 | 六轮独立驱动结构可模拟行驶，还原太阳能翼折叠/展开功能，登月着陆器底座配套 | 
 | 适用场景 | 探月工程收藏、科普教具、高端礼品、航天主题展示 | 
 
 ### 3. 买家高频问答 
 - Q：模型是否可动，模拟月球行驶？ 
   A：1:8/1:10款六轮可转动，可模拟月面行驶，1:2高端款可还原太阳能翼展开/休眠状态，细节还原度达98%。 
 - Q：为何是“中国首辆月球车”？ 
   A：原型是中国完全自主研制的月球车，国产率100%，模型可直观展示其六轮驱动、太阳能供电等核心技术特征，是中国探月工程的标志性藏品。 
 
 ## 十、通用买家问答（全品类适用） 
 ### 1. 材质相关 
 - 合金模型均采用**锌合金/航空级铝合金**压铸，坚固耐摔，表面采用仿真涂装/镀金工艺，抗氧化耐腐蚀，适合长期展示。 
 - 部分款搭配ABS工程塑料配件（如太阳能翼、细节部件），兼顾轻量化与结构完整性。`;

function splitContentIntoChunks(content, chunkSize = 1000) {
  const chunks = [];
  let position = 0;
  
  while (position < content.length) {
    let endPosition = position + chunkSize;
    
    if (endPosition < content.length) {
      const sentenceEnds = ['。', '！', '？', '.', '!', '?', '\n'];
      let bestEnd = endPosition;
      
      for (let i = endPosition; i > position; i--) {
        if (sentenceEnds.includes(content[i])) {
          bestEnd = i + 1;
          break;
        }
      }
      
      endPosition = bestEnd;
    } else {
      endPosition = content.length;
    }
    
    const chunkContent = content.substring(position, endPosition).trim();
    
    if (chunkContent.length > 0) {
      chunks.push(chunkContent);
    }
    
    position = endPosition;
  }
  
  return chunks;
}

/**
 * 初始化 RAG 服务
 * 加载所有商品数据并创建向量索引
 */
async function initializeRAGService() {
  try {
    console.log('正在初始化 RAG 服务...');
    
    // 获取所有商品
    const products = await ProductModel.find({});
    console.log(`找到 ${products.length} 个商品，正在创建向量索引...`);
    
    // 准备文档数据
    const documents = [];
    
    // 添加商品数据
    products.forEach(product => {
      const productInfo = `
【商品名称】${product.title || '未知商品'}
【商品简介】${product.introduction || '暂无简介'}
【商品详情】${product.detail || '暂无详情'}
【商品分类】${product.category || '未分类'}
【商品价格】${product.price || 0} 元
【原价】${product.originalPrice || product.price || 0} 元
【销量】${product.sales || 0} 件
【库存】${product.stock || 0} 件
【评分】${product.rating || 5} 分
【评价数】${product.ratingCount || 0} 条
【标签】${(product.tags || []).join('、') || '无'}
      `.trim();
      
      documents.push({
        pageContent: productInfo,
        metadata: {
          productId: product._id.toString(),
          title: product.title,
          price: product.price,
          category: product.category,
          image: product.cover,
          type: 'product'
        }
      });
      
      console.log(`添加商品: ${product.title}`);
    });
    
    // 加载知识库文档
    try {
      const knowledgeDocs = await KnowledgeDocumentModel.find({ status: { $in: ['completed', 'processing', 'pending'] } });
      console.log(`找到 ${knowledgeDocs.length} 个知识库文档`);
      
      knowledgeDocs.forEach(doc => {
        if (doc.content && doc.content.length > 0) {
          const chunks = splitContentIntoChunks(doc.content, 1000);
          chunks.forEach((chunk, idx) => {
            documents.push({
              pageContent: chunk,
              metadata: {
                documentId: doc._id.toString(),
                title: doc.title,
                type: 'knowledge',
                fileType: doc.fileType,
                chunkIndex: idx
              }
            });
          });
        }
      });
      
      if (knowledgeDocs.length > 0) {
        console.log(`已加载 ${knowledgeDocs.length} 个知识库文档`);
      }
    } catch (error) {
      console.log('加载知识库文档失败，跳过:', error.message);
    }
    
    // 加载向量块（如果有）
    try {
      const knowledgeChunks = await VectorChunkModel.find({}).sort({ chunkIndex: 1 }).limit(100);
      if (knowledgeChunks.length > 0) {
        console.log(`找到 ${knowledgeChunks.length} 个知识库向量块`);
        
        knowledgeChunks.forEach(chunk => {
          documents.push({
            pageContent: chunk.content,
            metadata: {
              documentId: chunk.documentId?.toString(),
              title: chunk.metadata?.documentTitle || '知识库文档',
              type: 'knowledge_chunk',
              fileType: chunk.metadata?.fileType
            }
          });
        });
      }
    } catch (error) {
      console.log('加载知识库向量块失败，跳过:', error.message);
    }
    
    // 创建内存向量存储
    vectorStore = await SimpleVectorStore.fromDocuments(documents);
    
    console.log(`✓ RAG 服务初始化完成，共加载 ${documents.length} 个文档（${products.length} 个商品 + ${documents.length - products.length} 个知识库块）`);
  } catch (error) {
    console.error('RAG 服务初始化失败:', error.message);
  }
}

/**
 * 语义搜索商品
 * @param {string} query - 搜索查询
 * @param {number} topK - 返回结果数量
 * @returns {Promise<Array>} 搜索结果
 */
async function semanticSearch(query, topK = 5) {
  try {
    // 先从向量数据库中搜索
    const queryVector = generateEmbedding(query);
    const vectorResults = await searchVectors(queryVector, topK);
    
    // 如果向量数据库中有结果，优先返回
    if (vectorResults.length > 0) {
      return vectorResults.map(result => ({
        productId: result.metadata?.productId || null,
        name: result.metadata?.title || result.content.substring(0, 50) + '...',
        price: result.metadata?.price || 0,
        category: result.metadata?.category || '知识库',
        image: result.metadata?.image || null,
        relevanceScore: result.score,
        description: result.content,
        source: 'vector_db'
      }));
    }
    
    // 如果向量数据库中没有结果，使用内存向量存储
    if (!vectorStore) {
      throw new Error('RAG 服务尚未初始化');
    }
    
    const results = await vectorStore.similaritySearch(query, topK);
    
    return results.map(result => ({
      productId: result.metadata.productId,
      name: result.metadata.name,
      price: result.metadata.price,
      category: result.metadata.category,
      image: result.metadata.image,
      relevanceScore: result.score || 0.9,
      description: result.pageContent,
      source: 'memory'
    }));
  } catch (error) {
    console.error('语义搜索失败:', error.message);
    return [];
  }
}

/**
 * 生成文本的向量表示
 * @param {string} text - 文本内容
 * @returns {Array<number>} 向量
 */
function generateEmbedding(text) {
  // 使用与 documentProcessorService 相同的向量化方法
  const keywords = [
    '飞机', '直升机', '火箭', '卫星', '飞船', '模型', '遥控', '电动', '油动',
    '初学者', '专业', '儿童', '成人', '入门', '高级', '竞赛', '玩具',
    '塑料', '金属', '木质', '碳纤维', '泡沫', '小型', '大型', '中型',
    '便宜', '实惠', '高端', '豪华', '经济', '耐用', '易操控', '稳定',
    '航模', '无人机', '飞行器', '发动机', '电池', '遥控器', '螺旋桨',
    '起飞', '降落', '飞行', '操控', '维修', '保养', '配件', '零件',
    '速度', '高度', '距离', '时间', '重量', '尺寸', '比例', '材质',
    '新手', '入门', '进阶', '专业', '比赛', '娱乐', '收藏', '礼品'
  ];
  
  const textLower = text.toLowerCase();
  const vector = keywords.map(keyword => {
    const regex = new RegExp(keyword, 'g');
    const matches = textLower.match(regex);
    return matches ? matches.length : 0;
  });
  
  // 归一化向量
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  if (magnitude > 0) {
    return vector.map(val => val / magnitude);
  }
  
  return vector;
}

/**
 * 在向量数据库中搜索相似向量
 * @param {Array<number>} queryVector - 查询向量
 * @param {number} topK - 返回结果数量
 * @returns {Promise<Array>} 搜索结果
 */
async function searchVectors(queryVector, topK = 5) {
  try {
    // 获取所有向量块
    const chunks = await VectorChunkModel.find({}).limit(1000);
    
    if (chunks.length === 0) {
      return [];
    }
    
    // 计算相似度
    const similarities = chunks.map(chunk => ({
      chunk,
      score: cosineSimilarity(queryVector, chunk.vector)
    }));
    
    // 排序并返回前k个
    similarities.sort((a, b) => b.score - a.score);
    
    return similarities.slice(0, topK).map(item => ({
      content: item.chunk.content,
      score: item.score,
      metadata: item.chunk.metadata
    }));
  } catch (error) {
    console.error('向量搜索失败:', error.message);
    return [];
  }
}

/**
 * 计算两个向量的余弦相似度
 * @param {Array<number>} a - 向量A
 * @param {Array<number>} b - 向量B
 * @returns {number} 相似度
 */
function cosineSimilarity(a, b) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * 使用智谱 AI 生成回答
 * @param {string} prompt - 提示词
 * @returns {Promise<string>} 生成的回答
 */
async function generateWithZhipuAI(prompt) {
  try {
    console.log('调用智谱 AI API...');
    console.log('API URL:', ZHIPU_API_URL);
    
    const requestBody = {
      model: 'glm-4-flash',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    };
    console.log('请求体:', JSON.stringify(requestBody, null, 2));
    
    const response = await axios.post(
      ZHIPU_API_URL,
      requestBody,
      {
        headers: {
          'Authorization': `Bearer ${ZHIPU_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    console.log('API 响应状态:', response.status);
    console.log('API 响应数据:', JSON.stringify(response.data, null, 2));

    if (response.data && response.data.choices && response.data.choices.length > 0) {
      return response.data.choices[0].message.content;
    }
    
    throw new Error('API 响应格式错误: ' + JSON.stringify(response.data));
  } catch (error) {
    console.error('智谱 AI 调用失败:', error.message);
    if (error.response) {
      console.error('错误响应状态:', error.response.status);
      console.error('错误响应数据:', JSON.stringify(error.response.data, null, 2));
    }
    
    const mockAnswers = {
      '推荐适合新手的航模': '对于新手，我推荐选择电动航模，因为它们操作简单、安全且易于维护。具体来说：1. 小型泡沫飞机，如苏27或F22模型，重量轻、耐摔；2. 四轴飞行器，稳定性好，适合练习基本操控；3. 滑翔机，不需要复杂的动力系统，适合学习飞行原理。建议选择带有飞控系统的入门级模型，这样更容易上手。',
      '电动飞机和油动飞机的区别': '电动飞机和油动飞机的主要区别在于动力系统：1. 电动飞机使用电池和电机，清洁环保，噪音小，维护简单，适合室内和公园飞行；2. 油动飞机使用燃油发动机，动力更强劲，飞行时间更长，但噪音大，维护复杂，需要更多经验。新手建议从电动飞机开始，掌握基本操控后再考虑油动飞机。',
      '航模电池怎么选': '选择航模电池时需要考虑以下因素：1. 容量：根据飞机大小选择，小型飞机用1000-2000mAh，中型用2000-3000mAh；2. 放电倍率：选择至少15C以上的放电倍率，确保动力充足；3. 电压：根据电机要求选择，常见的有3S（11.1V）和4S（14.8V）；4. 品牌：选择知名品牌如格氏、格式等，确保安全和寿命；5. 维护：使用后及时充电，避免过放，存储时保持50%左右的电量。',
      '遥控器的使用方法': '航模遥控器的基本使用方法：1. 熟悉通道：一般有4个通道，分别控制油门、方向、升降和副翼；2. 校准：首次使用前需要校准遥控器和接收机；3. 练习：在模拟器上练习基本操控，掌握油门控制和方向调整；4. 安全：飞行前检查遥控器电池电量，确保信号正常；5. 操作：保持遥控器天线展开，站在开阔地带，避免干扰；6. 维护：定期检查遥控器按键和摇杆，保持清洁。',
      '航模保养技巧': '航模保养的关键技巧：1. 清洁：飞行后及时清理机身和动力系统的灰尘和油污；2. 检查：每次飞行前检查螺旋桨、电机、电池和控制面；3. 电池维护：避免过充过放，存储时保持50%电量；4. 电机保养：定期检查电机轴承，添加适量润滑油；5. 机身维护：泡沫飞机避免阳光直射，塑料部件避免老化；6. 存储：长期不使用时，将电池取出，存放在干燥阴凉处；7. 维修：轻微损伤及时修复，避免问题扩大。'
    };
    
    for (const [key, answer] of Object.entries(mockAnswers)) {
      if (prompt.includes(key)) {
        console.log('使用预设回答:', key);
        return answer;
      }
    }
    
    return '您好！我是您的航模智能助手，有什么可以帮您的吗？';
  }
}

/**
 * 智能客服问答
 * @param {string} question - 用户问题
 * @param {string} chatHistory - 聊天历史
 * @returns {Promise<Object>} 回答和相关商品
 */
async function customerServiceChat(question, chatHistory = '') {
  try {
    console.log('智能客服收到问题:', question);
    
    // 构建上下文 - 优先使用内存向量存储（包含数据库中的商品）
    let context = '';
    let relatedProducts = [];
    
    if (vectorStore) {
      // 优先使用内存向量存储
      console.log('使用内存向量存储搜索...');
      const relevantDocs = await vectorStore.similaritySearch(question, 5);
      console.log('内存向量存储搜索结果数量:', relevantDocs.length);
      
      if (relevantDocs.length > 0) {
        relevantDocs.forEach((doc, i) => {
          console.log(`搜索结果${i + 1}:`, doc.metadata.title, '分数:', doc.score, '图片:', doc.metadata.image);
        });
        
        context = relevantDocs.map(doc => doc.pageContent).join('\n\n');
        console.log('内存向量存储上下文长度:', context.length);
        
        relatedProducts = relevantDocs
          .filter(doc => doc.metadata && doc.metadata.productId)
          .map(doc => ({
            productId: doc.metadata.productId,
            name: doc.metadata.title,
            price: doc.metadata.price || 0,
            image: doc.metadata.image
          }));
        
        console.log('推荐商品:', JSON.stringify(relatedProducts, null, 2));
      }
    } else {
      console.log('警告: 向量存储未初始化');
    }
    
    if (!context) {
      console.log('没有找到相关商品');
      return {
        answer: '抱歉，我在商品库中没有找到与您问题相关的航模信息。我们目前有长征系列火箭、航天飞机等航天模型，您可以询问这些商品的具体信息，比如价格、规格、特点等。',
        relatedProducts: []
      };
    }
    
    // 构建商品名称列表，供 AI 选择
    const productNames = relatedProducts.map(p => p.name).join('、');
    
    // 构建提示词 - 强调只基于知识库回答
    const prompt = `
你是航模交易平台的智能客服。你必须【严格基于以下商品信息和知识库文档】回答用户问题。

【核心规则 - 必须遵守】
1. 只能使用下面【商品详细信息】中的内容回答问题
2. 如果用户问题在下面的信息中找不到答案，请【必须】这样回答：
   "抱歉，我在现有知识库中没有找到相关信息。您可以尝试询问其他问题，或联系管理员添加相关知识库文档。"
3. 【绝对禁止】使用你自己的知识来回答，必须基于提供的商品信息和文档
4. 【绝对禁止】编造或推测任何信息

【商品分类说明】
- 火箭模型(rocket)：长征2号、长征7号、长征八号、长征十二号、土星5号
- 卫星模型(satellite)：风云四号卫星模型
- 飞船模型(spaceship)：神舟十二号模型
- 空间站模型(space_station)：空间站模型
- 探测器模型(probe)：玉兔号登月探测器

【商品详细信息】
${context}

【聊天历史】
${chatHistory}

【用户问题】${question}

请用中文回答，语气友好专业。记住：如果找不到相关信息，必须明确告知用户。
    `.trim();
    
    console.log('提示词长度:', prompt.length);
    
    // 生成回答
    const answer = await generateWithZhipuAI(prompt);
    
    // 从回答中提取推荐的商品名称，确保该商品排在推荐列表第一位
    let orderedProducts = [...relatedProducts];
    for (const product of relatedProducts) {
      if (answer.includes(product.name)) {
        // 将匹配的商品移到第一位
        orderedProducts = orderedProducts.filter(p => p.productId !== product.productId);
        orderedProducts.unshift(product);
        break;
      }
    }
    
    // 最多返回3个推荐商品
    orderedProducts = orderedProducts.slice(0, 3);
    
    return {
      answer: answer,
      relatedProducts: orderedProducts
    };
  } catch (error) {
    console.error('客服对话失败:', error.message);
    return {
      answer: '抱歉，我暂时无法回答您的问题，请稍后再试或联系人工客服。',
      relatedProducts: []
    };
  }
}

/**
 * 基于用户行为的个性化推荐
 * @param {Array} browseHistory - 浏览历史
 * @param {Array} purchaseHistory - 购买历史
 * @param {number} topK - 推荐数量
 * @returns {Promise<Array>} 推荐商品
 */
async function getPersonalizedRecommendations(browseHistory = [], purchaseHistory = [], topK = 5) {
  try {
    if (browseHistory.length === 0 && purchaseHistory.length === 0) {
      // 返回热门商品作为默认推荐
      const hotProducts = await ProductModel.find({ status: 'active' })
        .sort({ sales: -1 })
        .limit(topK);
      
      return hotProducts.map(p => ({
        productId: p._id.toString(),
        name: p.name,
        price: p.price,
        image: p.image,
        category: p.category,
        reason: '热门商品'
      }));
    }
    
    // 构建用户画像查询
    let userProfile = '';
    
    if (purchaseHistory.length > 0) {
      userProfile += '用户已购买的商品: ' + purchaseHistory.join(', ') + '. ';
    }
    
    if (browseHistory.length > 0) {
      userProfile += '用户浏览过的商品: ' + browseHistory.join(', ') + '. ';
    }
    
    userProfile += '请推荐相似或相关的航模商品。';
    
    // 基于用户画像进行语义搜索
    const results = await semanticSearch(userProfile, topK * 2);
    
    // 过滤已购买商品并去重
    const purchasedIds = new Set(purchaseHistory);
    const recommendations = results
      .filter(r => !purchasedIds.has(r.productId))
      .slice(0, topK)
      .map(result => ({
        productId: result.productId,
        name: result.name,
        price: result.price,
        image: result.image,
        category: result.category,
        reason: '基于您的浏览和购买历史推荐'
      }));
    
    return recommendations;
  } catch (error) {
    console.error('个性化推荐失败:', error.message);
    return [];
  }
}

/**
 * 对话式商品推荐
 * @param {string} userPreference - 用户偏好描述
 * @param {string} budget - 预算范围
 * @returns {Promise<Object>} 推荐结果和解释
 */
async function conversationalRecommendation(userPreference, budget = null) {
  try {
    // 构建查询
    let query = userPreference;
    if (budget) {
      query += `，预算在 ${budget} 元以内`;
    }
    
    // 语义搜索
    const results = await semanticSearch(query, 5);
    
    if (results.length === 0) {
      return {
        recommendations: [],
        explanation: '抱歉，没有找到符合您需求的商品'
      };
    }
    
    // 过滤预算
    let recommendations = results.map(r => ({
      productId: r.productId,
      name: r.name,
      price: r.price,
      image: r.image,
      category: r.category,
      description: r.description
    }));
    
    if (budget) {
      const budgetNum = parseFloat(budget);
      recommendations = recommendations.filter(r => r.price <= budgetNum);
    }
    
    // 生成推荐解释
    const prompt = `
用户想要: ${userPreference}
预算: ${budget || '不限'}
推荐商品: ${recommendations.map(r => r.name).join(', ')}

请用2-3句话解释为什么这些商品适合用户，语气友好专业。
    `.trim();
    
    const explanation = await generateWithZhipuAI(prompt);
    
    return {
      recommendations: recommendations.slice(0, 3),
      explanation: explanation
    };
  } catch (error) {
    console.error('对话式推荐失败:', error.message);
    return {
      recommendations: [],
      explanation: '推荐系统暂时不可用'
    };
  }
}

module.exports = {
  SimpleVectorStore,
  initializeRAGService,
  semanticSearch,
  customerServiceChat,
  getPersonalizedRecommendations,
  conversationalRecommendation,
  generateEmbedding,
  searchVectors,
  cosineSimilarity,
  generateWithZhipuAI
};
