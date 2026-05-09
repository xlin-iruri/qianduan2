<template>
  <div>
    <el-page-header content="控制台" icon="" title="航模交易平台后台管理" />
    <!-- 卡片 -->
    <el-card class="box-card">
      <el-row>
        <!-- 头像 -->
        <el-col :span="4">
          <el-avatar :size="100" :src="avatarUrl" />
        </el-col>
        <!-- 欢迎语 -->
        <el-col :span="20">
          <h3 style="line-height: 100px">
            欢迎 {{ adminStore.userInfo.username }} 回来, {{ welcomeText }}
          </h3>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <h4>热门航模</h4>
        </div>
      </template>
      <!-- 轮播图(走马灯) -->
      <el-carousel :interval="4000" type="card" height="250px" v-if="loopList.length">
        <!-- 获取产品数据 -->
        <el-carousel-item v-for="item in loopList" :key="item._id">
          <!-- 轮播图背景为cover封面 -->
          <div
            :style="{
              backgroundImage: `url(http://localhost:3005${item.cover})`,
              backgroundSize: 'contain',//完整显示图片
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center center',
              height: '250px',
              backgroundColor: '#f5f5f5'
            }"
          >
            <h3>{{ item.title }}</h3>
          </div>
        </el-carousel-item>
      </el-carousel>
    </el-card>
  </div>
</template>

<script setup>
import { useAdminStore } from "../../store";
import { computed, onMounted, ref } from "vue";
import axios from "../../util/axios.config";
const adminStore = useAdminStore();
const loopList = ref([]); // 将图片数据变成响应式

// 头像
const avatarUrl = computed(() =>
  adminStore.userInfo.avatar // 判断当前Pinia中的用户数据是否存在头像数据
    ? "http://localhost:3005" + adminStore.userInfo.avatar //域名+数据库保存的图片地址
    : `https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png`
);
// 通过判断当前的时间来实现对应的欢迎语
const welcomeText = computed(() =>
  new Date().getHours() < 12 ? "要开心每一天." : "喝杯咖啡提提神吧."
);

// 页面一挂载旧获取产品数据(轮播图)
onMounted(() => {
  getData();
});

// 获取产品数据
const getData = async () => {
  const res = await axios.get(`/adminapi/product/list`);
  //    console.log('产品数据',res.data)
  loopList.value = res.data; //轮播图的图片
  // console.log(loopList.value)
};
</script>


<style lang="scss" scoped>
.box-card {
  margin-top: 50px;
}

.el-carousel__item h3 {
  color: #475669;
  font-size: 14px;
  opacity: 0.75;
  line-height: 250px;
  margin: 0;
  text-align: center;
}

.el-carousel__item:nth-child(2n) {
  background-color: #99a9bf;
}

.el-carousel__item:nth-child(2n + 1) {
  background-color: #d3dce6;
}
</style>

