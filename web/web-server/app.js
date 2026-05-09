var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');
var cron = require('node-cron');
// 引入数据库配置
require('./config/db.config');
const OrderService = require('./services/admin/OrderService');


var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
const UserRouter = require('./routes/admin/UserRouter');// [后台管理系统]用户相关接口
const ProductRouter = require('./routes/admin/ProductRouter');// [后台管理系统]产品相关接口
const OrderRouter = require('./routes/admin/OrderRouter');// [后台管理系统]订单相关接口
const ReviewRouter = require('./routes/admin/ReviewRouter');// [后台管理系统]评论相关接口

const webProductRouter = require('./routes/web/ProductRouter');// [企业门户网站]产品相关接口
const webUserRouter = require('./routes/web/UserRouter');// [企业门户网站]用户相关接口
const webCartRouter = require('./routes/web/CartRouter');// [企业门户网站]购物车相关接口
const webProfileRouter = require('./routes/web/ProfileRouter');// [企业门户网站]个人中心相关接口
const webFavoriteRouter = require('./routes/web/FavoriteRouter');// [企业门户网站]收藏相关接口
const webBrowseHistoryRouter = require('./routes/web/BrowseHistoryRouter');// [企业门户网站]浏览记录相关接口
const webOrderRouter = require('./routes/web/OrderRouter');// [企业门户网站]订单相关接口
const webReviewRouter = require('./routes/web/ReviewRouter');// [企业门户网站]评价相关接口
const webLogisticsRouter = require('./routes/web/LogisticsRouter');// [企业门户网站]物流相关接口
const ragRouter = require('./routes/rag');// [RAG智能服务]语义搜索、智能客服、推荐系统
const knowledgeRouter = require('./routes/admin/knowledge');// [知识库管理]文档上传、处理、向量存储
const JWT = require('./util/JWT');

var app = express();

// 移除视图引擎配置，使用前后端分离架构

// 初始化 RAG 服务
const { initializeRAGService } = require('./services/ragService');
// 延迟初始化，等待数据库连接完成
setTimeout(() => {
  initializeRAGService().catch(err => {
    console.error('RAG 服务初始化失败:', err.message);
  });
}, 5000);

// 使用CORS中间件，配置允许Authorization头
app.use(cors({
  origin: '*', // 允许所有来源，生产环境应该限制具体域名
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Authorization'] // 允许前端访问Authorization响应头
}));

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);

app.use(webProductRouter)// 5.[官网]产品相关接口 
app.use(webUserRouter)// 6.[官网]用户相关接口 
app.use(webCartRouter)// 7.[官网]购物车相关接口 
app.use(webProfileRouter)// 8.[官网]个人中心相关接口
app.use(webFavoriteRouter)// 9.[官网]收藏相关接口
app.use(webBrowseHistoryRouter)// 10.[官网]浏览记录相关接口
app.use(webOrderRouter)// 11.[官网]订单相关接口
app.use(webReviewRouter)// 12.[官网]评价相关接口
app.use(webLogisticsRouter)// 13.[官网]物流相关接口
app.use('/api/rag', ragRouter)// 14.[RAG智能服务]语义搜索、智能客服、推荐系统
app.use('/api/admin/knowledge', knowledgeRouter)// 15.[知识库管理]文档上传、处理、向量存储


/*
 /adminapi/* - 后台系统用的(需要中间件进行登录校验)
 /webapi/* - 企业官网用的(不需要登录校验)
*/

// 设置中间件验证token(在所有的中间件之前,不放行后续接口无法响应)
/*
  token有效,中间件放行next(),token无效则不放行[返回401状态]
*/
app.use((req,res,next)=>{
  // 根据注释，/webapi/* - 企业官网用的(不需要登录校验)
  if(req.url.startsWith("/webapi/")){
    next()
    return;
  }
  
  // 支付宝回调路径不需要登录校验
  if(req.url.startsWith("/alipay/") || req.url.startsWith("/api/alipay/")){
    next()
    return;
  }
  
  // 如果token有效 ,next() 
  // 如果token过期了, 返回401错误
  /*
    首先排除登录接口(因为登录接口没有token)
  */
  if(req.url==="/adminapi/user/login"){
    next()
    return;
  }

  // 处理Authorization头不存在的情况
  if(!req.headers["authorization"] || !req.headers["authorization"].startsWith("Bearer ")){
    res.status(401).send({errCode:"-1",errorInfo:"未授权"})
    return;
  }
  
  const token = req.headers["authorization"].split(" ")[1]
  // token解析
  if(token){
    var payload = JWT.verify(token)
    // console.log(payload)
    if(payload){
      // 每一次请求,重新生成新的token
      const newToken = JWT.generate({
        _id:payload._id,
        username:payload.username
      },"7d")
      res.header("Authorization",newToken)
      next()
    }else{
      res.status(401).send({errCode:"-1",errorInfo:"token过期"})
    }
  }else{
    res.status(401).send({errCode:"-1",errorInfo:"未授权"})
  }
})

app.use(UserRouter)// 1.用户相关接口
app.use(ProductRouter)// 3.产品相关接口
app.use(OrderRouter)// 4.[后台]订单相关接口
app.use(ReviewRouter)// 5.[后台]评论相关接口

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // 返回JSON格式错误响应
  res.status(err.status || 500);
  res.json({
    message: err.message,
    error: req.app.get('env') === 'development' ? err : {}
  });
});

// 配置定时任务：每分钟执行一次，自动取消超过30分钟未支付的订单
cron.schedule('* * * * *', async () => {
  console.log('执行定时任务：自动取消超过30分钟未支付的订单');
  try {
    const result = await OrderService.autoCancelOrders();
    console.log('定时任务执行完成:', result.message);
  } catch (error) {
    console.error('定时任务执行失败:', error);
  }
});

module.exports = app;
