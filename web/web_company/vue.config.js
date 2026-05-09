const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,

  // 配置反向代理(企业门户官网)
  devServer:{
    proxy:{
      "/webapi":{
        target:"http://localhost:3005",
        changeOrigin:true
      },
      // 代理支付宝回调请求到后端服务器
      "/alipay":{
        target:"http://localhost:3005",
        changeOrigin:true
      },
      // 代理支付宝回调请求到后端服务器（兼容/api/alipay路径）
      "/api/alipay":{
        target:"http://localhost:3005",
        changeOrigin:true
      },
      "/productuploads": { target:"http://localhost:3005", changeOrigin:true },
      "/avataruploads":  { target:"http://localhost:3005", changeOrigin:true },
      "/reviewuploads":  { target:"http://localhost:3005", changeOrigin:true }
    },
    // 允许内网穿透域名访问
    allowedHosts: ['cda99625.natappfree.cc']
  }
})

