# 个人网站项目

这是一个现代化的个人网站模板，具有黑色背景和紫色主题，以及3D动画效果。网站采用响应式设计，适配各种设备屏幕尺寸。

## 特点

- 现代化的UI设计，黑色背景搭配紫色主题
- 使用Three.js实现的3D动画效果
- 响应式设计，适配桌面和移动设备
- 简洁的导航栏和社交媒体链接
- 包含Home、About、Projects和Resume页面

## 文件结构

```
├── index.html          # 主页
├── about.html          # 关于页面
├── projects.html       # 项目展示页面
├── resume.html         # 简历页面
├── style.css           # 样式文件
├── script.js           # JavaScript文件，包含3D动画效果
└── logo.svg            # 网站logo
```

## 技术栈

- HTML5
- CSS3
- JavaScript
- Three.js (3D动画库)
- Font Awesome (图标库)

## 使用方法

1. 克隆或下载本项目到本地
2. 使用任意现代浏览器打开index.html文件
3. 根据需要修改内容：
   - 在HTML文件中修改文本内容
   - 在style.css中调整样式
   - 在script.js中调整3D动画效果

## 自定义

### 修改颜色主题

在style.css文件中，可以通过修改以下颜色代码来更改网站的主题色：

```css
.highlight {
    color: #d742f5; /* 紫色高亮，可以修改为其他颜色 */
}
```

### 修改3D动画

在script.js文件中，可以调整以下参数来修改3D动画效果：

```javascript
// 修改颜色
material = new THREE.ShaderMaterial({
    uniforms: {
        time: { value: 0 },
        color1: { value: new THREE.Color(0x9900ff) }, // 深紫色
        color2: { value: new THREE.Color(0xff66ff) }  // 浅紫色
    },
    // ...
});
```

## 许可

本项目采用MIT许可证。您可以自由使用、修改和分发本项目，但需保留原作者署名。