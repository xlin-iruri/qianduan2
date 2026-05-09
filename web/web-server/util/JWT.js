const jsonwebtoken = require("jsonwebtoken")
const secret = "lam"
const JWT = {
    
    generate(value,exprires){
        return jsonwebtoken.sign(value,secret,{expiresIn:exprires})
    },
    
    verify(token){
        try{
            // 检查token是否带有Bearer前缀，如果有则移除
            const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
            const result = jsonwebtoken.verify(cleanToken,secret)
            console.log('JWT验证成功:', result)
            return result
        }catch(e){
            console.log('JWT验证失败:', e.message)
            return false
        }
    }
}

module.exports = JWT