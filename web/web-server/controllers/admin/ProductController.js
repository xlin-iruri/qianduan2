// 请求参数解析
const ProductService = require("../../services/admin/ProductService")

const ProductController = {
    // 新增产品接口
    add:async (req,res)=>{
        // console.log(req.file,req.body)
        const cover = req.file?`/productuploads/${req.file.filename}`:""
        const {title,introduction,detail,category,price,stock} = req.body
        //调用 service进行添加
        await ProductService.add({
            title,introduction,detail,category,price,stock,
            cover,
            editTime:new Date(),
            createTime:new Date()
        })
        res.send({
            ActionType:"OK"
        })
    },
    // 编辑产品接口
    updateList:async(req,res)=>{
        const cover = req.file?`/productuploads/${req.file.filename}`:""
        const {title,introduction,category,price,stock,_id} = req.body
        //调用 service进行添加
        await ProductService.updateList({
            _id,
            title,introduction,category,price,stock,
            cover,
            editTime:new Date()
        })
        res.send({
            ActionType:"OK"
        })

    },
    // 获取产品列表接口
    getList:async (req,res)=>{
        // 若显式带了分页/搜索参数，走分页模式，返回 {total, items}
        const {keyword,page,pageSize} = req.query || {}
        const hasPagination = (page !== undefined && page !== null && page !== '') ||
                              (pageSize !== undefined && pageSize !== null && pageSize !== '') ||
                              (keyword !== undefined && keyword !== null && keyword !== '')
        if(!req.params.id && hasPagination){
            const result = await ProductService.getListPaged({
                keyword: keyword || '',
                page: page || 1,
                pageSize: pageSize || 10
            })
            res.send({
                ActionType:"OK",
                data:result.items,
                total:result.total
            })
            return
        }
        const result =await ProductService.getList({_id:req.params.id})
        res.send({
            ActionType:"OK",
            data:result
        })
    },
    // 删除产品接口
    delList:async (req,res)=>{
        await ProductService.delList({_id:req.params.id})
        res.send({
            ActionType:"OK"
        })
    },
}

module.exports = ProductController