// 操作数据库
const ProductModel = require("../../models/ProductModel")

const ProductService = {
    // 新增产品
    add:async ({title,introduction,detail,category,price,stock,cover,editTime,createTime})=>{
        return ProductModel.create({
            title,introduction,detail,category,price,stock,cover,sales:0,editTime,createTime
        })
    },

    // 编辑产品
    updateList:async({title,introduction,category,price,stock,_id,cover,editTime})=>{
        if(cover){
            return ProductModel.updateOne({_id},{
                title,introduction,category,price,stock,cover,editTime
            })
        }else{
            return ProductModel.updateOne({_id},{
                title,introduction,category,price,stock,editTime
            })
        }
    },

    // 获取产品列表
    getList:async ({_id})=>{
        return _id?ProductModel.find({_id}):ProductModel.find({})
    },

    // 获取产品列表（分页 + 关键字搜索）
    getListPaged:async ({keyword,page,pageSize})=>{
        const query = {}
        if(keyword && String(keyword).trim() !== ''){
            const kw = String(keyword).trim()
            const regex = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i')
            query.$or = [
                {title:{$regex:regex}},
                {introduction:{$regex:regex}},
                {detail:{$regex:regex}}
            ]
        }
        const currentPage = Number(page)||1
        const limit = Number(pageSize)||10
        const skip = (currentPage-1)*limit
        const total = await ProductModel.countDocuments(query)
        const items = await ProductModel.find(query)
            .sort({editTime:-1,createTime:-1})
            .skip(skip)
            .limit(limit)
        return {total,items}
    },

    // 删除产品
    delList:async ({_id})=>{
        return ProductModel.deleteOne({
            _id
        })
    },

    // publish:async ({_id,isPublish,editTime})=>{
    //     return NewsModel.updateOne({
    //         _id
    //     },{
    //         isPublish,
    //         editTime
    //     })
    // }
}

module.exports = ProductService