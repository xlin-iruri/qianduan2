# 共享组件库

这是一个共享组件库，包含了多个项目中可以复用的组件和工具类，提高代码复用性和开发效率。

## 目录结构

```
shared-components/
├── components/          # 通用组件
│   ├── Loading.vue      # 加载骨架组件
│   ├── EmptyState.vue   # 空状态组件
│   ├── ProductCard.vue  # 商品卡片组件
│   ├── AddressItem.vue  # 地址项组件
│   ├── Upload.vue       # 文件上传组件
│   └── Editor.vue       # 富文本编辑器组件
├── util/               # 工具类
│   ├── axios.config.js  # Axios配置
│   ├── formatTime.js    # 时间格式化工具
│   └── upload.js        # 文件上传工具
├── index.js            # 组件库入口
└── package.json        # 组件库配置
```

## 组件说明

### Loading.vue
通用加载骨架组件，用于页面或数据加载时的占位显示。

**Props:**
- `rows`: 骨架行数，默认6
- `throttle`: 节流时间，默认0

### EmptyState.vue
通用空状态组件，用于数据为空时的提示显示。

**Props:**
- `description`: 空状态描述，默认"暂无数据"
- `showButton`: 是否显示按钮，默认false
- `buttonText`: 按钮文字，默认"去看看"

**Events:**
- `button-click`: 按钮点击事件

### ProductCard.vue
商品卡片组件，用于显示商品信息和操作。

**Props:**
- `product`: 商品信息，必填

### AddressItem.vue
地址项组件，用于显示地址信息和操作。

**Props:**
- `address`: 地址信息，必填

**Events:**
- `edit`: 编辑地址事件
- `delete`: 删除地址事件
- `set-default`: 设置默认地址事件

### Upload.vue
文件上传组件，支持图片上传和头像上传。

**Props:**
- `type`: 上传类型，可选值：'file' | 'avatar'，默认'file'
- `modelValue`: 绑定值，上传后的文件路径
- `uploadUrl`: 上传URL，默认'http://localhost:3000/webapi/upload'
- `autoUpload`: 是否自动上传，默认false
- `headers`: 请求头，默认{}

**Events:**
- `update:modelValue`: 上传成功后更新绑定值
- `success`: 上传成功事件
- `error`: 上传失败事件
- `change`: 文件选择变化事件

### Editor.vue
富文本编辑器组件，基于wangEditor实现。

**Props:**
- `modelValue`: 绑定值，编辑器内容
- `editorId`: 编辑器ID，用于多个编辑器实例，默认'myeditor'
- `height`: 编辑器高度，默认'300px'

**Events:**
- `update:modelValue`: 内容变化时更新绑定值

## 工具类说明

### axios.config.js
Axios配置，包含请求拦截器和响应拦截器。

### formatTime.js
时间格式化工具，包含：
- `formatTime(date, format)`: 格式化日期时间
- `formatRelativeTime(date)`: 格式化相对时间

### upload.js
文件上传工具，包含：
- `uploadFile(file, url, options)`: 上传单个文件
- `uploadFiles(files, url, options)`: 上传多个文件
- `previewImage(file)`: 预览图片
- `formatFileSize(bytes)`: 格式化文件大小

## 使用方法

### 安装

```bash
# 进入项目目录
cd web-company 或 cd web-admin

# 安装依赖
npm install
```

### 引入组件

```vue
<template>
  <div>
    <Loading :rows="5" />
    <EmptyState description="暂无数据" show-button button-text="去添加" @button-click="goAdd" />
    <ProductCard :product="product" />
    <AddressItem :address="address" @edit="editAddress" @delete="deleteAddress" />
    <Upload v-model="avatar" type="avatar" />
    <Editor v-model="content" :height="'400px'" />
  </div>
</template>

<script setup>
import { Loading, EmptyState, ProductCard, AddressItem, Upload, Editor } from '../shared-components'
// 或
import { Loading } from '../shared-components'
import { EmptyState } from '../shared-components'
// 工具类
import axios from '../shared-components/util/axios.config'
import formatTime from '../shared-components/util/formatTime'
import upload from '../shared-components/util/upload'
</script>
```

## 开发说明

### 组件开发规范

1. 组件命名使用 PascalCase
2. 组件应具有良好的可配置性，通过 props 控制组件行为
3. 组件应具有良好的事件机制，通过 emit 与父组件通信
4. 组件应具有良好的样式隔离，使用 scoped 样式
5. 组件应具有良好的文档，说明 props、events 和使用方法

### 工具类开发规范

1. 工具类应具有良好的封装性，只暴露必要的接口
2. 工具类应具有良好的文档，说明参数和返回值
3. 工具类应具有良好的错误处理

## 更新日志

### 1.0.0
- 初始化组件库
- 添加 Loading 组件
- 添加 EmptyState 组件
- 添加 ProductCard 组件
- 添加 AddressItem 组件
- 添加 Upload 组件
- 添加 Editor 组件
- 添加 axios.config 工具
- 添加 formatTime 工具
- 添加 upload 工具

## 注意事项

1. 组件库中的组件依赖 Element Plus，使用前请确保项目已安装 Element Plus
2. 组件库中的 Editor 组件依赖 wangEditor，使用前请确保项目已安装 wangEditor
3. 组件库中的工具类依赖 axios，使用前请确保项目已安装 axios
4. 组件库中的路径可能需要根据实际项目结构进行调整
5. 组件库中的配置可能需要根据实际项目需求进行调整
