<!-- 添加产品组件 -->
<template>
    <div>
        <el-page-header
            content="添加商品"
            icon=""
            title="航模商品"
        />
        <el-form
            ref="productFormRef"
            :model="productForm"
            :rules="productFormRules"
            label-width="80px"
            class="demo-ruleForm"
        >
            <el-form-item
                label="商品名称"
                prop="title"
            >
                <el-input v-model="productForm.title" />
            </el-form-item>

            <el-form-item
                label="产品介绍"
                prop="introduction"
            >
                <el-input
                    v-model="productForm.introduction"
                    type="textarea"
                    rows="8"
                    placeholder="请输入产品介绍"
                />
            </el-form-item>

            <el-form-item
                label="商品价格"
                prop="price"
            >
                <el-input-number
                    v-model="productForm.price"
                    :min="0"
                    :precision="2"
                    style="width: 100%"
                />
            </el-form-item>

            <el-form-item
                label="现有库存"
                prop="stock"
            >
                <el-input-number
                    v-model="productForm.stock"
                    :min="0"
                    :precision="0"
                    style="width: 100%"
                />
            </el-form-item>

            <el-form-item
                label="商品分类"
                prop="category"
            >
                <el-select v-model="productForm.category" style="width: 100%">
                    <el-option label="运载火箭" value="rocket" />
                    <el-option label="卫星模型" value="satellite" />
                    <el-option label="飞船模型" value="spaceship" />
                    <el-option label="空间站模型" value="space_station" />
                    <el-option label="探测器模型" value="probe" />
                </el-select>
            </el-form-item>

            <!-- 图片上传 -->
            <el-form-item
                label="产品图片"
                prop="cover"
            >
                <Upload
                    :avatar="productForm.cover"
                    @lamchange="handleChange"
                />
            </el-form-item>

            <el-form-item>
                <el-button
                    type="primary"
                    @click="submitForm()"
                >添加产品</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import Upload from "@/components/upload/Upload";
import upload from '../../../util/upload'
import {useRouter} from 'vue-router'
const router = useRouter()// 调用全局路由
const productFormRef = ref();
const productForm = reactive({
  title: "",
  introduction: "",
  cover: "",
  category: "rocket",
  price: 0,
  stock: 0,
  file: null,
});

// 表单验证规则
const productFormRules = reactive({
  title: [{ required: true, message: "请输入产品标题", trigger: "blur" }, { min: 3, max: 50, message: "长度在 3 到 50 个字符", trigger: "blur" }],
  introduction: [{ required: true, message: "请输入产品介绍", trigger: "blur" }, { min: 10, max: 2000, message: "长度在 10 到 2000 个字符", trigger: "blur" }],
  price: [{ required: true, message: "请输入商品价格", trigger: "blur" }],
  stock: [{ required: true, message: "请输入现有库存", trigger: "blur" }],
  category: [{ required: true, message: "请选择商品分类", trigger: "blur" }],
  cover: [{ required: true, message: "请上传产品图片", trigger: "blur" }]
});


//每次选择完图片之后的回调
const handleChange = file => {
  productForm.cover = URL.createObjectURL(file);
  productForm.file = file;
};
const submitForm = ()=>{
    productFormRef.value.validate(async (valid)=>{
        if(valid){
            //提交数据到后端
            // console.log('添加的产品数据',productForm)
            await upload("/adminapi/product/add",productForm)
            router.push(`/mainbox/product-manage/productlist`)// 跳转到产品列表页面
        }
    })
}
</script>

<style lang="scss" scoped>
.demo-ruleForm {
  margin-top: 50px;
}
</style>
