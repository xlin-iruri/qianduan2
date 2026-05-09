import axios from "../src/util/axios.config";
// 自己封装一个upload方法,用于提交文件数据(图片)
function upload(path,userForm){
    // 将表单数据分成多份依次传递
    const params = new FormData()
    for(let i in userForm){
        // 跳过值为null或undefined的字段
        if(userForm[i] !== null && userForm[i] !== undefined){
            params.append(i,userForm[i])
        }
    }
    console.log('upload函数发送请求:', path);
    console.log('表单数据:', params);
    return axios.post(path,params,{
        // 将请求头设置成multipart/form-data格式传递文件数据
        headers:{
            "Content-Type":"multipart/form-data"
        }
    })
}

export default upload