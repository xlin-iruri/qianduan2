// 产品接口联通数据库
const ProductModel = require("../../models/ProductModel")

const ProductService = {
    // 获取产品列表，支持分类、搜索、排序、分页
    getList:async ({category, keyword, sortBy, page = 1, pageSize = 10})=>{
        const query = {}
        
        // 分类筛选
        if (category) {
            query.category = category
        }
        
        // 关键词搜索
        if (keyword) {
            query.$or = [
            { title: { $regex: keyword, $options: 'i' } },
            { introduction: { $regex: keyword, $options: 'i' } },
            { tags: { $elemMatch: { $regex: keyword, $options: 'i' } } }
        ]
        }
        
        // 排序
        const sortOptions = {}
        if (sortBy) {
            switch (sortBy) {
                case 'price_asc':
                    sortOptions.price = 1
                    break
                case 'price_desc':
                    sortOptions.price = -1
                    break
                case 'sales':
                    sortOptions.sales = -1
                    break
                default:
                    sortOptions.createTime = -1
            }
        } else {
            sortOptions.createTime = -1
        }
        
        // 分页
        const skip = (page - 1) * pageSize
        
        const total = await ProductModel.countDocuments(query)
        const list = await ProductModel.find(query)
            .sort(sortOptions)
            .skip(skip)
            .limit(pageSize)
            .exec()
        
        return { list, total, page, pageSize }
    },
    
    // 获取单个产品详情
    getDetail:async ({_id})=>{
        return await ProductModel.findOne({_id})
    },
    
    // 获取分类列表
    getCategories:async ()=>{
        return await ProductModel.distinct('category')
    },
    
    // 增加销量
    increaseSales:async ({_id, quantity = 1})=>{
        // 先检查当前库存是否足够
        const product = await ProductModel.findById(_id);
        if (!product) {
            throw new Error('商品不存在');
        }
        
        // 确保库存不会为负
        if (product.stock < quantity) {
            throw new Error('库存不足');
        }
        
        return await ProductModel.updateOne({_id}, {$inc: { sales: quantity, stock: -quantity }})
    }
   
}

module.exports = ProductService