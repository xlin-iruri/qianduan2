<!-- 编辑产品 -->
<template>
    <div>
        <el-page-header
            content="编辑产品"
            @back="handleBack()"
            title="产品管理"
        />

        <el-form
            ref="productFormRef"
            :model="productForm"
            :rules="productFormRules"
            label-width="80px"
            class="demo-ruleForm"
        >
            <el-form-item
                label="产品名称"
                prop="title"
            >
                <el-input v-model="productForm.title" />
            </el-form-item>

            <el-form-item label="产品介绍" prop="introduction">
          <el-input
            v-model="productForm.introduction"
            type="textarea"
            :rows="8"
            placeholder="请输入产品介绍"
          ></el-input>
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
                >更新产品</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import Upload from "@/components/upload/Upload";
import { useRouter, useRoute } from "vue-router";
import axios from "../../util/axios.config";
import { ElMessage } from "element-plus";
const productFormRef = ref();
const productForm = reactive({
    title: "",
    introduction: "",
    category: "",
    price: 0,
    stock: 0,
    cover: "",
    file: null
  });

// 表单校验规则
  const productFormRules = reactive({
   title: [
     { required: true, message: '请输入产品标题', trigger: 'blur' },
     { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' }
   ],
   introduction: [
     { required: true, message: '请输入产品介绍', trigger: 'blur' },
     { min: 10, max: 2000, message: '长度在 10 到 2000 个字符', trigger: 'blur' }
   ],
  price: [{ required: true, message: "请输入商品价格", trigger: "blur" }],
  stock: [{ required: true, message: "请输入现有库存", trigger: "blur" }],
  category: [{ required: true, message: "请选择商品分类", trigger: "blur" }]
});

// 每次选择完图片之后的回调
const handleChange = file => {
  productForm.cover = URL.createObjectURL(file);
  productForm.file = file;
};
const router = useRouter();
const route = useRoute();
const submitForm = async () => {
  productFormRef.value.validate(async valid => {
    if (valid) {
      //提交数据到后端
      try {
        // 获取产品ID
        const productId = route.params.id;
        
        // 创建FormData对象
        const formData = new FormData();
        
        // 添加基本字段
        formData.append('_id', productId);
        formData.append('title', productForm.title);
        formData.append('introduction', productForm.introduction);
        formData.append('category', productForm.category);
        formData.append('price', productForm.price);
        formData.append('stock', productForm.stock);
        
        // 如果有新文件，添加到FormData
        if (productForm.file) {
          formData.append('file', productForm.file);
        }
        
        // 调用更新产品的API
        console.log('开始调用更新产品API，产品ID:', productId);
        const res = await axios.post("/adminapi/product/list", formData, {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        });
        console.log('更新产品API返回结果:', res);
        if (res.ActionType === 'OK') {
          // 更新成功，返回产品列表
          router.push(`/mainbox/product-manage/productlist`);
          // 显示成功提示
          ElMessage.success('产品更新成功');
        } else {
          // 更新失败，显示错误提示
          ElMessage.error(res.error || '产品更新失败');
        }
      } catch (error) {
        console.error('产品更新失败:', error);
        // 打印详细错误信息，便于调试
        if (error.response) {
          console.error('错误响应状态:', error.response.status);
          console.error('错误响应数据:', error.response.data);
        } else if (error.request) {
          console.error('请求超时或未收到响应:', error.request);
        } else {
          console.error('请求配置错误:', error.message);
        }
        ElMessage.error('产品更新失败，请稍后重试');
      }
    }
  });
};

// 路由回退(history模式)
const handleBack = () => {
  router.back();
};

// 生命周期挂载获取对应的产品id数据
onMounted(() => {
  getData();
});

// 获取对应id的产品数据
const getData = async () => {
  try {
    const res = await axios.get(`/adminapi/product/list/${route.params.id}`);
    console.log('获取产品详情数据:', res);
    if (res.ActionType === 'OK' && res.data && res.data.length > 0) {
      const product = res.data[0];
      productForm.title = product.title;
      productForm.introduction = product.introduction;
      productForm.category = product.category;
      productForm.price = product.price;
      productForm.stock = product.stock || 0; // 如果产品没有stock字段，设置为默认值0
      productForm.cover = product.cover;
    } else {
      ElMessage.error('获取产品数据失败');
      router.push('/mainbox/product-manage/productlist');
    }
  } catch (error) {
    console.error('获取产品数据失败:', error);
    ElMessage.error('获取产品数据失败，请稍后重试');
    router.push('/mainbox/product-manage/productlist');
  }
};
</script>

<style lang="scss" scoped>
.demo-ruleForm {
  margin-top: 50px;
}
</style>
