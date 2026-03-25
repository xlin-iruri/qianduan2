const logisticsConfig = {
    kdniao: {
        appId: '1913434',
        appKey: 'ad29d3fb-6538-42bd-b5d9-08ebee247cbc',
        baseUrl: 'https://api.kdniao.com/Ebusiness/EbusinessOrderHandle.aspx',
        requestType: '1002'
    },
    kuaidi100: {
        key: 'your_key',
        customer: 'your_customer',
        baseUrl: 'https://poll.kuaidi100.com/poll/query.do'
    },
    companies: [
        { code: 'SF', name: '顺丰速运' },
        { code: 'YTO', name: '圆通速递' },
        { code: 'ZTO', name: '中通快递' },
        { code: 'STO', name: '申通快递' },
        { code: 'YD', name: '韵达快递' },
        { code: 'EMS', name: 'EMS' },
        { code: 'HTKY', name: '百世快递' },
        { code: 'JD', name: '京东快递' },
        { code: 'JTSD', name: '极兔速递' },
        { code: 'DBKD', name: '德邦快递' },
        { code: 'YZPY', name: '邮政快递包裹' },
        { code: 'HHTT', name: '天天快递' }
    ]
};

const getCompanyByCode = (code) => {
    return logisticsConfig.companies.find(c => c.code === code);
};

const getCompanyName = (code) => {
    const company = getCompanyByCode(code);
    return company ? company.name : code;
};

module.exports = {
    logisticsConfig,
    getCompanyByCode,
    getCompanyName
};
