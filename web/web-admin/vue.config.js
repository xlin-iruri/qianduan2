const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,

  // 配置反向代理
  devServer:{
    port: 8081,
    proxy:{
      "/adminapi":{
        target:"http://127.0.0.1:3005",
        changeOrigin:true
      },
      "/productuploads": { target:"http://127.0.0.1:3005", changeOrigin:true },
      "/avataruploads":  { target:"http://127.0.0.1:3005", changeOrigin:true },
      "/reviewuploads":  { target:"http://127.0.0.1:3005", changeOrigin:true }
    }
  }
})

