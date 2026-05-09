import service from './axios.config'
// 自己封装一个upload方法,用于提交文件数据(图片)
function upload(path,userForm){
    // 将表单数据分成多份依次传递
    const params = new FormData()
    for(let i in userForm){
        // 跳过不需要提交的字段
        if(i === 'avatar') continue; // 跳过本地预览URL，只提交file字段
        params.append(i,userForm[i])
    }
    // console.log(params)
    return service.post(path,params,{
        // 使用FormData时，浏览器会自动设置正确的Content-Type，包括boundary
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
    .then(res=>res)
    .catch(error=>{
        console.error('上传错误:', error)
        throw error
    })
}

export default upload