const LogisticsService = require('../../services/web/LogisticsService');
const JWT = require('../../util/JWT');

const queryLogistics = async (req, res) => {
    try {
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        const userId = payload._id;
        const { orderId } = req.params;

        const result = await LogisticsService.queryLogisticsMock(orderId, userId);

        if (result.code === 200) {
            res.json({
                ActionType: 'OK',
                data: result.data,
                message: result.message
            });
        } else {
            res.json({
                ActionType: 'FAILED',
                error: result.message
            });
        }
    } catch (error) {
        console.error('查询物流失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '查询物流失败'
        });
    }
};

const getLogisticsCompanies = async (req, res) => {
    try {
        const result = LogisticsService.getLogisticsCompanies();
        
        res.json({
            ActionType: 'OK',
            data: result.data,
            message: result.message
        });
    } catch (error) {
        console.error('获取物流公司列表失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '获取物流公司列表失败'
        });
    }
};

module.exports = {
    queryLogistics,
    getLogisticsCompanies
};
