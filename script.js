// 初始化Three.js场景、相机和渲染器
let scene, camera, renderer;
let geometry, material, mesh;

// 莫兰迪色系颜色数组 - 更柔和的色调
const morandiColors = [
    new THREE.Color(0xe6d7cd), // 莫兰迪浅粉
    new THREE.Color(0xd1d9ce), // 莫兰迪浅绿
    new THREE.Color(0xdbd0c7), // 莫兰迪浅棕
    new THREE.Color(0xd3ccc7), // 莫兰迪浅灰
    new THREE.Color(0xe2d5c3), // 莫兰迪浅黄
    new THREE.Color(0xd5d0d6)  // 莫兰迪浅紫
];

// 当前颜色索引
let currentColorIndex = 0;
let targetColorIndex = 1;
let colorTransitionProgress = 0;
let isHovering = false;
let autoColorChange = true; // 自动颜色变换标志

// 初始化函数
function init() {
    // 创建场景
    scene = new THREE.Scene();
    
    // 创建透视相机
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;
    
    // 创建WebGL渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0); // 透明背景
    
    // 将渲染器的DOM元素添加到页面
    document.getElementById('animation-container').appendChild(renderer.domElement);
    
    // 创建一个圆盘几何体
    geometry = new THREE.CircleGeometry(2, 64);
    
    // 创建材质 - 莫兰迪色系渐变
    material = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 },
            color1: { value: morandiColors[currentColorIndex] },
            color2: { value: morandiColors[targetColorIndex] },
            mixFactor: { value: 0.0 } // 颜色混合因子
        },
        vertexShader: `
            uniform float time;
            varying vec2 vUv;
            
            void main() {
                vUv = uv;
                
                // 创建波浪效果
                vec3 pos = position;
                float amplitude = 0.4;
                float frequency = 2.0;
                float z = amplitude * sin(pos.x * frequency + time) * sin(pos.y * frequency + time);
                
                gl_Position = projectionMatrix * modelViewMatrix * vec4(pos.x, pos.y, z, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 color1;
            uniform vec3 color2;
            uniform float mixFactor;
            uniform float time;
            varying vec2 vUv;
            
            void main() {
                // 创建更柔和的径向渐变
                float dist = length(vUv - vec2(0.5));
                
                // 添加轻微的波纹效果
                float ripple = sin(dist * 10.0 - time * 0.5) * 0.05;
                dist = clamp(dist + ripple, 0.0, 1.0);
                
                // 混合两种颜色，使用平滑过渡
                vec3 baseColor = mix(color1, color2, smoothstep(0.0, 1.0, dist));
                vec3 targetColor = mix(color2, color1, smoothstep(0.0, 1.0, dist));
                vec3 finalColor = mix(baseColor, targetColor, smoothstep(0.0, 1.0, mixFactor));
                
                gl_FragColor = vec4(finalColor, 1.0);
            }
        `,
        side: THREE.DoubleSide
    });
    
    // 创建网格
    mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    
    // 添加窗口大小调整事件监听器
    window.addEventListener('resize', onWindowResize, false);
    
    // 添加鼠标悬停事件监听器
    const animationContainer = document.getElementById('animation-container');
    animationContainer.addEventListener('mouseenter', onMouseEnter, false);
    animationContainer.addEventListener('mouseleave', onMouseLeave, false);
    animationContainer.addEventListener('mousemove', onMouseMove, false);
    
    // 开始动画循环
    animate();
}

// 窗口大小调整函数
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// 鼠标进入事件处理函数
function onMouseEnter() {
    isHovering = true;
    // 选择下一个颜色，跳过当前正在过渡到的颜色
    targetColorIndex = (currentColorIndex + 2) % morandiColors.length;
    colorTransitionProgress = 0;
}

// 鼠标离开事件处理函数
function onMouseLeave() {
    isHovering = false;
}

// 鼠标移动事件处理函数
function onMouseMove(event) {
    if (isHovering) {
        // 计算鼠标位置相对于动画容器的归一化坐标
        const rect = event.target.getBoundingClientRect();
        const mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const mouseY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        // 根据鼠标位置轻微调整网格位置
        mesh.position.x = mouseX * 0.2;
        mesh.position.y = mouseY * 0.2;
    }
}

// 动画循环函数
function animate() {
    requestAnimationFrame(animate);
    
    // 更新时间uniform变量
    material.uniforms.time.value += 0.05;
    
    // 旋转网格
    mesh.rotation.z += 0.005;
    
    // 处理颜色过渡
    if (isHovering) {
        // 鼠标悬停时，加速颜色过渡
        colorTransitionProgress += 0.03;
        material.uniforms.mixFactor.value = Math.sin(colorTransitionProgress * Math.PI * 0.5);
        
        // 当过渡完成时，更新当前颜色并选择下一个目标颜色
        if (colorTransitionProgress >= 1.0) {
            currentColorIndex = targetColorIndex;
            targetColorIndex = (targetColorIndex + 1) % morandiColors.length;
            colorTransitionProgress = 0;
            
            // 更新着色器中的颜色
            material.uniforms.color1.value = morandiColors[currentColorIndex];
            material.uniforms.color2.value = morandiColors[targetColorIndex];
        }
    } else if (autoColorChange) {
        // 自动缓慢颜色过渡
        colorTransitionProgress += 0.005;
        material.uniforms.mixFactor.value = Math.sin(colorTransitionProgress * Math.PI * 0.5);
        
        // 当过渡完成时，更新当前颜色
        if (colorTransitionProgress >= 1.0) {
            currentColorIndex = targetColorIndex;
            targetColorIndex = (targetColorIndex + 1) % morandiColors.length;
            colorTransitionProgress = 0;
            
            // 更新着色器中的颜色
            material.uniforms.color1.value = morandiColors[currentColorIndex];
            material.uniforms.color2.value = morandiColors[targetColorIndex];
        }
    }
    
    // 如果鼠标不在上方，逐渐恢复网格位置
    if (!isHovering) {
        mesh.position.x *= 0.95;
        mesh.position.y *= 0.95;
    }
    
    // 渲染场景
    renderer.render(scene, camera);
}

// 动画已被禁用
// window.addEventListener('load', init);

// 自定义圆形光标功能
document.addEventListener('DOMContentLoaded', function() {
    console.log('初始化自定义光标');
    
    // 创建自定义光标元素
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.style.opacity = '1'; // 设置初始透明度
    document.body.appendChild(cursor);
    
    console.log('光标元素已创建:', cursor);
    
    // 跟踪鼠标移动
    document.addEventListener('mousemove', function(e) {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });
    
    // 为可交互元素添加悬停效果
    function updateInteractiveElements() {
        const interactiveElements = document.querySelectorAll('a, button, .hamburger-btn, .project-card, .gallery-back-link, .mobile-menu-link, .nav-links a, .logo a, [onclick], [role="button"], .clickable');
        
        console.log('找到交互元素数量:', interactiveElements.length);
        
        interactiveElements.forEach(element => {
            element.addEventListener('mouseenter', function() {
                cursor.classList.add('hover');
            });
            
            element.addEventListener('mouseleave', function() {
                cursor.classList.remove('hover');
            });
            
            element.addEventListener('mousedown', function() {
                cursor.classList.add('click');
            });
            
            element.addEventListener('mouseup', function() {
                cursor.classList.remove('click');
            });
        });
    }
    
    // 初始化交互元素
    updateInteractiveElements();
    
    // 延迟再次检查，确保动态生成的元素也被覆盖
    setTimeout(updateInteractiveElements, 1000);
    
    // 全局点击效果
    document.addEventListener('mousedown', function() {
        cursor.classList.add('click');
    });
    
    document.addEventListener('mouseup', function() {
        cursor.classList.remove('click');
    });
    
    // 鼠标进入页面时确保光标可见
    document.addEventListener('mouseenter', function() {
        cursor.style.opacity = '1';
    });
    
    // 鼠标离开页面时隐藏光标
    document.addEventListener('mouseleave', function() {
        cursor.style.opacity = '0';
    });
});

// 备用光标实现
setTimeout(function() {
    console.log('备用光标初始化');
    
    // 检查是否已经有光标
    let existingCursor = document.querySelector('.custom-cursor');
    if (!existingCursor) {
        console.log('创建备用光标');
        const backupCursor = document.createElement('div');
        backupCursor.className = 'custom-cursor';
        backupCursor.style.cssText = `
            position: fixed;
            width: 24px;
            height: 24px;
            background: rgba(255, 255, 255, 0.9);
            border: 2px solid rgba(215, 66, 245, 0.8);
            border-radius: 50%;
            pointer-events: none;
            z-index: 10000;
            opacity: 1;
            transform: translate(-50%, -50%);
            transition: all 0.15s ease;
            box-shadow: 0 0 10px rgba(215, 66, 245, 0.3);
        `;
        document.body.appendChild(backupCursor);
        
        // 跟踪鼠标
        document.addEventListener('mousemove', function(e) {
            backupCursor.style.left = e.clientX + 'px';
            backupCursor.style.top = e.clientY + 'px';
        });
        
        console.log('备用光标创建完成');
    } else {
        console.log('主光标已存在');
    }
}, 500);

// 汉堡菜单功能
document.addEventListener('DOMContentLoaded', function() {
    const hamburgerBtn = document.querySelector('.hamburger-btn');
    const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
    const mobileMenuLinks = document.querySelectorAll('.mobile-menu-link');
    
    // 调试信息
    console.log('汉堡按钮元素:', hamburgerBtn);
    console.log('移动菜单覆盖层:', mobileMenuOverlay);
    console.log('菜单链接数量:', mobileMenuLinks.length);
    
    // 检查元素是否存在
    if (!hamburgerBtn) {
        console.error('找不到汉堡按钮元素！');
        return;
    }
    if (!mobileMenuOverlay) {
        console.error('找不到移动菜单覆盖层！');
        return;
    }
    
    // 切换菜单状态
    function toggleMenu() {
        const isActive = hamburgerBtn.classList.contains('active');
        console.log('切换菜单状态，当前状态:', isActive ? '激活' : '未激活');
        
        if (isActive) {
            // 关闭菜单
            console.log('关闭菜单');
            hamburgerBtn.classList.remove('active');
            mobileMenuOverlay.classList.remove('active');
            hamburgerBtn.setAttribute('aria-expanded', 'false');
            
            // 恢复页面滚动
            document.body.style.overflow = '';
        } else {
            // 打开菜单
            console.log('打开菜单');
            hamburgerBtn.classList.add('active');
            mobileMenuOverlay.classList.add('active');
            hamburgerBtn.setAttribute('aria-expanded', 'true');
            
            // 禁止页面滚动
            document.body.style.overflow = 'hidden';
        }
    }
    
    // 汉堡按钮点击事件
    hamburgerBtn.addEventListener('click', function(e) {
        console.log('汉堡按钮被点击了！');
        e.preventDefault();
        e.stopPropagation();
        toggleMenu();
    });
    
    // 菜单链接点击事件 - 点击后关闭菜单
    mobileMenuLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburgerBtn.classList.remove('active');
            mobileMenuOverlay.classList.remove('active');
            hamburgerBtn.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        });
    });
    
    // 点击覆盖层关闭菜单
    mobileMenuOverlay.addEventListener('click', function(e) {
        if (e.target === mobileMenuOverlay) {
            toggleMenu();
        }
    });
    
    // ESC键关闭菜单
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && hamburgerBtn.classList.contains('active')) {
            toggleMenu();
        }
    });
    
    // 窗口大小改变时，如果切换到桌面视图，关闭移动菜单
    window.addEventListener('resize', function() {
        if (window.innerWidth > 1200 && hamburgerBtn.classList.contains('active')) {
            toggleMenu();
        }
    });
});

// 备用汉堡菜单实现
setTimeout(function() {
    console.log('备用汉堡菜单初始化开始');
    const hamburger = document.querySelector('.hamburger-btn');
    const overlay = document.querySelector('.mobile-menu-overlay');
    
    if (hamburger && overlay) {
        console.log('备用实现：找到了汉堡按钮和覆盖层');
        
        hamburger.onclick = function() {
            console.log('备用实现：汉堡按钮被点击');
            hamburger.classList.toggle('active');
            overlay.classList.toggle('active');
        };
        
        // 测试动画
        hamburger.addEventListener('mouseenter', function() {
            console.log('鼠标悬停在汉堡按钮上');
        });
        
    } else {
        console.error('备用实现：找不到必要的元素', {hamburger, overlay});
    }
}, 1000);