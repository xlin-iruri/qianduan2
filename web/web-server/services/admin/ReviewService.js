// 操作数据库
const ReviewModel = require("../../models/ReviewModel")
const ProductModel = require("../../models/ProductModel")
const UserModel = require("../../models/UserModel")

const ReviewService = {
    // 获取评论列表（分页 + 按商品名/用户名 关键字）
    getList: async ({ keyword, page, pageSize }) => {
        const currentPage = Number(page) || 1
        const limit = Number(pageSize) || 10
        const skip = (currentPage - 1) * limit

        let productIdFilter = null
        let userIdFilter = null

        if (keyword && String(keyword).trim() !== '') {
            const kw = String(keyword).trim()
            const safeKw = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            const regex = new RegExp(safeKw, 'i')

            const [matchedProducts, matchedUsers] = await Promise.all([
                ProductModel.find({ title: { $regex: regex } }, { _id: 1 }),
                UserModel.find({ username: { $regex: regex } }, { _id: 1 })
            ])
            productIdFilter = matchedProducts.map(p => p._id)
            userIdFilter = matchedUsers.map(u => u._id)

            if (productIdFilter.length === 0 && userIdFilter.length === 0) {
                return { total: 0, items: [] }
            }
        }

        const query = {}
        if (productIdFilter && userIdFilter) {
            const ors = []
            if (productIdFilter.length > 0) ors.push({ productId: { $in: productIdFilter } })
            if (userIdFilter.length > 0) ors.push({ userId: { $in: userIdFilter } })
            query.$or = ors
        }

        const total = await ReviewModel.countDocuments(query)
        const reviews = await ReviewModel.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('productId', 'title cover')
            .populate('userId', 'username avatar')

        const items = reviews.map(r => {
            const obj = r.toObject()
            obj.productName = obj.productId && obj.productId.title ? obj.productId.title : ''
            obj.productCover = obj.productId && obj.productId.cover ? obj.productId.cover : ''
            obj.username = obj.userId && obj.userId.username ? obj.userId.username : ''
            return obj
        })

        return { total, items }
    },

    // 删除评论
    delList: async ({ _id }) => {
        return ReviewModel.deleteOne({ _id })
    }
}

module.exports = ReviewService
