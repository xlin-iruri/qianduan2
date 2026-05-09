// 请求参数解析
const ReviewService = require("../../services/admin/ReviewService")

const ReviewController = {
    // 获取评论列表接口
    getList: async (req, res) => {
        try {
            const { keyword = '', page = 1, pageSize = 10 } = req.query
            const result = await ReviewService.getList({
                keyword,
                page: Number(page) || 1,
                pageSize: Number(pageSize) || 10
            })
            res.send({
                ActionType: "OK",
                data: result.items,
                total: result.total
            })
        } catch (error) {
            console.error('ReviewController.getList - 错误:', error)
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            })
        }
    },

    // 删除评论接口
    delList: async (req, res) => {
        try {
            await ReviewService.delList({ _id: req.params.id })
            res.send({
                ActionType: "OK"
            })
        } catch (error) {
            console.error('ReviewController.delList - 错误:', error)
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            })
        }
    }
}

module.exports = ReviewController
