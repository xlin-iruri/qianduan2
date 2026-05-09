// 产品数据接口[企业官网]
const ProductService = require("../../services/web/ProductService")

const ProductController = {
    // 获取产品列表
    getList: async (req, res) => {
        console.log("ProductController.js - getList")
        const result = await ProductService.getList(req.query)
        res.send({
            ActionType:"OK",
            data:result
        })
    },
    
    // 获取产品详情
    getDetail: async (req, res) => {
        console.log("ProductController.js - getDetail")
        const result = await ProductService.getDetail(req.query)
        res.send({
            ActionType:"OK",
            data:result
        })
    },
    
    // 获取分类列表
    getCategories: async (req, res) => {
        console.log("ProductController.js - getCategories")
        const result = await ProductService.getCategories()
        res.send({
            ActionType:"OK",
            data:result
        })
    } 
}

module.exports = ProductController