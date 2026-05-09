const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { MongoClient, ObjectId } = require('mongodb');

const MONGO_URL = 'mongodb://127.0.0.1:27017';
const DB_NAME = 'airModel';
const UPLOAD_DIR = path.resolve(__dirname, 'uploads/knowledge');

const DOCS = [
  {
    title: '航模日常维护保养指南',
    sourceFile: '航模维护保养指南.txt',
    fileType: 'txt',
    status: 'completed',
  },
  {
    title: '航模售后服务政策',
    sourceFile: '航模售后服务政策.txt',
    fileType: 'txt',
    status: 'completed',
  },
  {
    title: '中国长征系列运载火箭发展史',
    inlineContent: `长征系列运载火箭是中国自行研制的航天运载工具家族，自1970年长征一号成功将东方红一号卫星送入轨道以来，长征系列已经成为中国航天事业的重要支柱。

一、发展历程
1970年4月24日，长征一号在酒泉卫星发射中心成功首飞，将我国第一颗人造卫星东方红一号送入太空，实现了我国航天事业从无到有的突破。
1984年，长征三号成功发射，使我国成为世界上第三个掌握地球同步轨道发射技术的国家。
2016年11月3日，长征五号成功首飞，使我国进入世界大型运载火箭行列。
2020年5月5日，长征五号B成功首飞，正式拉开我国载人空间站建造的序幕。

二、主要型号
长征一号：我国第一代运载火箭，采用常规推进剂。
长征二号：我国主力中型运载火箭，可执行近地轨道任务。
长征三号：我国地球同步轨道发射主力火箭，多次执行北斗、嫦娥任务。
长征五号：我国新一代大推力液氧液氢运载火箭，运载能力达25吨级。
长征六号：我国新一代小型液体运载火箭，主要用于太阳同步轨道发射。
长征七号：我国新一代中型运载火箭，主要承担天舟货运飞船发射任务。
长征八号：我国新一代中型运载火箭，主要面向商业发射市场。

三、未来展望
长征九号正在研制中，预计将成为我国未来重型运载火箭，运载能力可达百吨级，将为载人登月和深空探测任务提供运载保障。`,
    fileType: 'txt',
    status: 'completed',
  },
  {
    title: '天宫空间站知识科普',
    inlineContent: `天宫空间站是中国独立建造和运营的近地轨道载人空间站，是我国航天事业发展的又一里程碑。

一、空间站构成
天宫空间站由天和核心舱、问天实验舱和梦天实验舱三个舱段组成，整体呈T字形构型。
天和核心舱：2021年4月29日由长征五号B运载火箭发射入轨，是空间站的主控舱段。
问天实验舱：2022年7月24日发射，主要用于开展空间生命科学和生物技术研究。
梦天实验舱：2022年10月31日发射，主要用于开展微重力科学研究。

二、技术特点
空间站总质量约100吨，常态化驻留3名航天员，每半年进行一次乘组轮换。
配备14个科学实验柜，支持空间生命科学、材料科学、流体物理、基础物理等多个学科的研究。
其中无容器材料实验柜利用微重力实现超高纯度材料制备，是地面不可复现的科研能力。

三、未来规划
2030年前后，巡天光学舱将与空间站共轨飞行，配备口径2米、视场是哈勃300倍的太空望远镜，可由航天员进行维修与升级。`,
    fileType: 'txt',
    status: 'completed',
  },
  {
    title: '嫦娥探月工程历程',
    inlineContent: `嫦娥探月工程是中国深空探测的重要组成部分，按照"绕、落、回"三步走战略稳步推进。

一、绕月探测
嫦娥一号：2007年10月24日发射，2009年3月1日成功撞月，完成了我国首次月球探测任务，获取了第一幅完整的月球影像图。
嫦娥二号：2010年10月1日发射，对月球虹湾地区进行高分辨率成像，并扩展任务到拉格朗日L2点和图塔蒂斯小行星探测。

二、月面软着陆
嫦娥三号：2013年12月14日成功在月球虹湾地区软着陆，玉兔一号月球车开展月面巡视探测，使我国成为继美苏后第三个实现月面软着陆的国家。
嫦娥四号：2019年1月3日成功在月球背面南极-艾特肯盆地着陆，玉兔二号月球车开展月背巡视探测，实现了人类首次月背软着陆。

三、月球采样返回
嫦娥五号：2020年11月24日发射，12月17日成功携带1731克月壤样品返回地球，使我国成为继美苏后第三个实现月球采样返回的国家。
嫦娥六号：2024年5月3日发射，6月25日成功携带1935.3克月球背面样品返回地球，实现了人类首次月球背面采样返回。

四、未来展望
嫦娥七号、嫦娥八号将继续推进我国月球科研站建设，为我国载人登月奠定坚实基础。`,
    fileType: 'txt',
    status: 'completed',
  },
  {
    title: '航模商品挑选指南',
    inlineContent: `购买航模时，需要根据自己的兴趣、预算以及收藏目的进行综合考虑。

一、按比例分类
1:144：小巧精致，适合桌面摆放，价格相对实惠。
1:72：常见的航模比例，细节相对完整，性价比较高。
1:48：细节丰富，适合资深爱好者收藏。
1:32 / 1:24：大型展示比例，适合作为重点收藏品陈列。

二、按材质分类
合金材质：质感厚重，做工精细，价格较高，适合长期收藏。
塑料材质：价格亲民，色彩丰富，适合入门级爱好者。
树脂材质：可呈现复杂细节，适合特殊主题模型。

三、选购建议
首次购买建议从知名型号入手，例如长征五号、神舟飞船、天宫空间站等具有代表性的型号。
注意查看商品的细节图，确认涂装、做工、配件是否齐全。
预算有限可以从1:144或1:72比例入手，后期可逐步升级到更大比例的精品收藏。
购买时注意核对商品规格描述，避免买到与预期不符的产品。`,
    fileType: 'txt',
    status: 'completed',
  },
  {
    title: '北斗卫星导航系统简介',
    inlineContent: `北斗卫星导航系统（BDS）是我国自行研制建设的全球卫星导航系统，已经成为我国重要的空间基础设施。

一、发展历程
北斗一号：2000年建成，采用有源定位体制，覆盖中国及周边地区。
北斗二号：2012年建成，采用无源定位体制，覆盖亚太地区。
北斗三号：2020年7月31日全面建成，提供全球服务，实现了我国北斗系统从区域到全球的跨越。

二、系统特点
北斗系统由35颗卫星组成，包括地球静止轨道卫星、倾斜地球同步轨道卫星和中圆地球轨道卫星。
具备定位、导航、授时、短报文通信等多项功能，其中短报文通信是北斗系统的独有特色。
在交通运输、农业、渔业、应急救援、智慧城市等领域得到广泛应用。

三、应用场景
车辆导航与车队管理：为出行提供精准定位与路径规划。
精准农业：实现农机自动驾驶与精准播种。
海洋渔业：为渔船提供定位与短报文通信支持。
应急救援：在地震、洪水等灾害场景下提供位置信息支持。`,
    fileType: 'txt',
    status: 'completed',
  },
  {
    title: '航模运输与物流说明',
    inlineContent: `本平台为保障航模商品的运输安全，对包装与物流环节做了专门的规范。

一、包装方式
所有航模商品发货前均采用珍珠棉、气泡膜双层防震包装，外层使用专用航模运输纸箱。
易碎部位（如机翼、起落架、太阳能板等）单独使用泡沫卡槽固定，避免运输途中震动损坏。
合金材质模型额外加贴"易碎物品"警示标签，提醒物流人员小心搬运。

二、配送范围
本平台支持全国大陆地区配送，部分地区暂不支持，包括港澳台地区、新疆部分县市以及西藏部分地区。
偏远地区可能产生额外运费，下单前请仔细查看运费说明。

三、物流时效
默认采用顺丰快递、京东物流、中通快递三家承运商。
华东、华南、华中地区一般 1-3 个工作日送达。
华北、西北、东北地区一般 3-5 个工作日送达。
新疆、西藏、青海等偏远地区一般 5-7 个工作日送达。

四、签收注意事项
收到包裹后请当面检查外包装是否完好，如发现明显破损请立即拒收。
开箱时请使用安全工具，避免划伤模型表面。
如发现商品有质量问题，请保留包装与商品证据，并在 24 小时内联系平台客服处理。`,
    fileType: 'txt',
    status: 'completed',
  },
  {
    title: '神舟载人飞船知识介绍',
    inlineContent: `神舟载人飞船是中国自行研制的载人航天器，是我国载人航天工程的关键组成部分。

一、飞船构成
神舟飞船采用三舱构型，包括轨道舱、返回舱和推进舱。
轨道舱：主要用于航天员在轨工作和生活。
返回舱：航天员发射和返回时的座舱，是飞船唯一可返回地面的舱段。
推进舱：提供飞船动力与电力支持。

二、发展历程
神舟五号：2003年10月15日，杨利伟乘坐神舟五号飞船完成首次载人航天飞行，使我国成为第三个独立掌握载人航天技术的国家。
神舟六号：2005年实现"两人多天"飞行，开展了我国首次载人多天太空科学实验。
神舟七号：2008年实现我国航天员首次太空出舱活动。
神舟九号、十号：分别于 2012、2013 年与天宫一号实现交会对接。
神舟十二号至十九号：持续执行天宫空间站乘组轮换任务，实现了我国载人航天的常态化运行。

三、技术特点
飞船具备自主与人工双重控制能力，可在紧急情况下由航天员手动操作。
配备先进的环境控制与生命保障系统，可支持长达数月的在轨驻留。`,
    fileType: 'txt',
    status: 'completed',
  },
  {
    title: '航模电池使用与保养指南（处理失败示例）',
    inlineContent: '由于文档格式异常，处理失败。请重新上传 .txt 或 .md 格式文件。',
    fileType: 'txt',
    status: 'failed',
    processMessage: '文档解析失败：检测到非文本字符，请确认文件编码为 UTF-8',
  },
];

function md5(content) {
  return crypto.createHash('md5').update(content).digest('hex');
}

(async () => {
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  const db = client.db(DB_NAME);
  const coll = db.collection('knowledgedocuments');

  await coll.deleteMany({});
  console.log('cleared knowledgedocuments');

  const now = new Date();
  let inserted = 0;

  for (const doc of DOCS) {
    let content;
    let filePath;
    let fileSize;

    if (doc.sourceFile) {
      const fp = path.join(UPLOAD_DIR, doc.sourceFile);
      content = fs.readFileSync(fp, 'utf8');
      filePath = `uploads/knowledge/${doc.sourceFile}`;
      fileSize = fs.statSync(fp).size;
    } else {
      content = doc.inlineContent;
      const fakeName = `document-${Date.now()}-${Math.floor(Math.random() * 1e9)}.txt`;
      const fakePath = path.join(UPLOAD_DIR, fakeName);
      fs.writeFileSync(fakePath, content, 'utf8');
      filePath = `uploads/knowledge/${fakeName}`;
      fileSize = Buffer.byteLength(content, 'utf8');
    }

    const chunkCount = Math.max(1, Math.ceil(content.length / 800));
    const isCompleted = doc.status === 'completed';

    await coll.insertOne({
      title: doc.title,
      content,
      fileType: doc.fileType,
      filePath,
      fileSize,
      md5Hash: md5(content + Math.random()),
      status: doc.status,
      processProgress: isCompleted ? 100 : 0,
      processMessage: doc.processMessage || (isCompleted ? '处理完成' : ''),
      chunkCount: isCompleted ? chunkCount : 0,
      vectorCount: isCompleted ? chunkCount : 0,
      metadata: {
        category: '航天知识',
        source: '种子数据',
      },
      createdAt: new Date(now.getTime() - inserted * 3600 * 1000),
      updatedAt: new Date(now.getTime() - inserted * 3600 * 1000),
    });
    inserted++;
    console.log(`+ ${doc.title} [${doc.status}]`);
  }

  console.log(`\ndone: inserted ${inserted} documents`);
  await client.close();
})().catch(e => { console.error(e); process.exit(1); });
