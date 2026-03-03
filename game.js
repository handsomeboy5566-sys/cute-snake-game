// 可爱贪吃蛇游戏
document.addEventListener('DOMContentLoaded', function() {
    // 游戏常量
    const GRID_SIZE = 20; // 网格大小（像素）
    const GRID_WIDTH = 30; // 网格宽度（格子数）
    const GRID_HEIGHT = 30; // 网格高度（格子数）
    const INITIAL_SPEED = 150; // 初始速度（毫秒）
    const MIN_SPEED = 50; // 最低速度（毫秒）
    const SPEED_INCREMENT = 0.5; // 每得100分速度增加的比例
    
    // 游戏变量
    let canvas = document.getElementById('gameCanvas');
    let ctx = canvas.getContext('2d');
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    let snakeLength = 3;
    let gameInterval;
    let gameSpeed = INITIAL_SPEED;
    let isPaused = false;
    let gameStarted = false;
    let gameOver = false;
    
    // 蛇的初始位置和方向
    let snake = [
        {x: 10, y: 15}, // 蛇头
        {x: 9, y: 15},
        {x: 8, y: 15}  // 蛇尾
    ];
    
    let direction = 'right'; // 当前方向
    let nextDirection = 'right'; // 下一帧方向（防止连续按键导致反向移动）
    
    // 食物的位置
    let food = {x: 15, y: 15};
    
    // 食物类型和颜色
    const foodTypes = [
        {emoji: '🍓', color: '#FF6B8B', name: '草莓'},
        {emoji: '🍌', color: '#FFD166', name: '香蕉'},
        {emoji: '🍏', color: '#06D6A0', name: '青苹果'},
        {emoji: '🍇', color: '#118AB2', name: '葡萄'},
        {emoji: '🍎', color: '#EF476F', name: '苹果'},
        {emoji: '🍉', color: '#FF9EBC', name: '西瓜'},
        {emoji: '🍑', color: '#FFB347', name: '桃子'},
        {emoji: '🍒', color: '#E63946', name: '樱桃'}
    ];
    
    let currentFoodType = 0;
    
    // DOM元素
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('high-score');
    const lengthElement = document.getElementById('length');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const helpBtn = document.getElementById('helpBtn');
    const helpModal = document.getElementById('helpModal');
    const closeModal = document.querySelector('.close');
    
    // 初始化显示
    scoreElement.textContent = score;
    highScoreElement.textContent = highScore;
    lengthElement.textContent = snakeLength;
    
    // 绘制圆角矩形函数
    function roundedRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }
    
    // 绘制蛇
    function drawSnake() {
        // 绘制蛇身
        for (let i = 0; i < snake.length; i++) {
            const segment = snake[i];
            const x = segment.x * GRID_SIZE;
            const y = segment.y * GRID_SIZE;
            
            // 蛇头与蛇身颜色不同
            if (i === 0) {
                // 蛇头 - 粉色
                ctx.fillStyle = '#FF9EBC';
                roundedRect(ctx, x, y, GRID_SIZE, GRID_SIZE, 8);
                ctx.fill();
                
                // 蛇头眼睛
                ctx.fillStyle = '#2A2D43';
                ctx.beginPath();
                
                // 根据方向调整眼睛位置
                let eyeOffsetX = 0, eyeOffsetY = 0;
                if (direction === 'right') {
                    eyeOffsetX = GRID_SIZE - 6;
                    eyeOffsetY = GRID_SIZE / 2 - 2;
                } else if (direction === 'left') {
                    eyeOffsetX = 6;
                    eyeOffsetY = GRID_SIZE / 2 - 2;
                } else if (direction === 'up') {
                    eyeOffsetX = GRID_SIZE / 2 - 2;
                    eyeOffsetY = 6;
                } else if (direction === 'down') {
                    eyeOffsetX = GRID_SIZE / 2 - 2;
                    eyeOffsetY = GRID_SIZE - 6;
                }
                
                ctx.arc(x + eyeOffsetX, y + eyeOffsetY, 3, 0, Math.PI * 2);
                ctx.fill();
                
                // 蛇头腮红
                ctx.fillStyle = 'rgba(255, 107, 139, 0.6)';
                ctx.beginPath();
                if (direction === 'right' || direction === 'left') {
                    ctx.arc(x + GRID_SIZE / 3, y + GRID_SIZE / 3, 4, 0, Math.PI * 2);
                    ctx.arc(x + 2 * GRID_SIZE / 3, y + GRID_SIZE / 3, 4, 0, Math.PI * 2);
                } else {
                    ctx.arc(x + GRID_SIZE / 3, y + GRID_SIZE / 3, 4, 0, Math.PI * 2);
                    ctx.arc(x + 2 * GRID_SIZE / 3, y + GRID_SIZE / 3, 4, 0, Math.PI * 2);
                }
                ctx.fill();
            } else {
                // 蛇身 - 渐变色
                const colorValue = 200 - (i % 5) * 20;
                ctx.fillStyle = `rgb(255, ${colorValue}, ${colorValue + 50})`;
                roundedRect(ctx, x, y, GRID_SIZE, GRID_SIZE, 6);
                ctx.fill();
                
                // 蛇身花纹（圆点）
                ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
                ctx.beginPath();
                ctx.arc(x + GRID_SIZE / 2, y + GRID_SIZE / 2, 3, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // 蛇身边框
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.lineWidth = 2;
            roundedRect(ctx, x, y, GRID_SIZE, GRID_SIZE, i === 0 ? 8 : 6);
            ctx.stroke();
        }
    }
    
    // 绘制食物
    function drawFood() {
        const x = food.x * GRID_SIZE;
        const y = food.y * GRID_SIZE;
        const foodType = foodTypes[currentFoodType];
        
        // 食物背景（圆形）
        ctx.fillStyle = foodType.color;
        ctx.beginPath();
        ctx.arc(x + GRID_SIZE / 2, y + GRID_SIZE / 2, GRID_SIZE / 2 - 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 食物边框
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x + GRID_SIZE / 2, y + GRID_SIZE / 2, GRID_SIZE / 2 - 2, 0, Math.PI * 2);
        ctx.stroke();
        
        // 食物表情（使用emoji）
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'white';
        ctx.fillText(foodType.emoji, x + GRID_SIZE / 2, y + GRID_SIZE / 2);
        
        // 食物光泽效果
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(x + GRID_SIZE / 3, y + GRID_SIZE / 3, 4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制网格背景
    function drawGrid() {
        ctx.fillStyle = '#F9F7F7';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制网格线
        ctx.strokeStyle = 'rgba(255, 158, 188, 0.2)';
        ctx.lineWidth = 1;
        
        // 垂直线
        for (let x = 0; x <= canvas.width; x += GRID_SIZE) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        // 水平线
        for (let y = 0; y <= canvas.height; y += GRID_SIZE) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    }
    
    // 更新蛇的位置
    function updateSnake() {
        // 更新方向
        direction = nextDirection;
        
        // 根据方向计算新的蛇头位置
        let newHead = {x: snake[0].x, y: snake[0].y};
        
        switch(direction) {
            case 'up':
                newHead.y -= 1;
                break;
            case 'down':
                newHead.y += 1;
                break;
            case 'left':
                newHead.x -= 1;
                break;
            case 'right':
                newHead.x += 1;
                break;
        }
        
        // 检查是否撞墙（碰撞检测）
        if (newHead.x < 0 || newHead.x >= GRID_WIDTH || 
            newHead.y < 0 || newHead.y >= GRID_HEIGHT) {
            gameOver = true;
            return;
        }
        
        // 检查是否撞到自己
        for (let i = 0; i < snake.length; i++) {
            if (snake[i].x === newHead.x && snake[i].y === newHead.y) {
                gameOver = true;
                return;
            }
        }
        
        // 添加新的蛇头
        snake.unshift(newHead);
        
        // 检查是否吃到食物
        if (newHead.x === food.x && newHead.y === food.y) {
            // 增加分数
            score += 10;
            snakeLength++;
            
            // 更新最高分
            if (score > highScore) {
                highScore = score;
                localStorage.setItem('snakeHighScore', highScore);
            }
            
            // 更新显示
            scoreElement.textContent = score;
            highScoreElement.textContent = highScore;
            lengthElement.textContent = snakeLength;
            
            // 生成新食物
            generateFood();
            
            // 根据分数调整游戏速度
            if (score > 0 && score % 100 === 0) {
                gameSpeed = Math.max(MIN_SPEED, INITIAL_SPEED - Math.floor(score / 100) * SPEED_INCREMENT);
                if (gameInterval) {
                    clearInterval(gameInterval);
                    gameInterval = setInterval(gameLoop, gameSpeed);
                }
            }
        } else {
            // 如果没有吃到食物，移除蛇尾
            snake.pop();
        }
    }
    
    // 生成食物
    function generateFood() {
        let newFood;
        let foodOnSnake;
        
        do {
            newFood = {
                x: Math.floor(Math.random() * GRID_WIDTH),
                y: Math.floor(Math.random() * GRID_HEIGHT)
            };
            
            // 检查食物是否在蛇身上
            foodOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
        } while (foodOnSnake);
        
        food = newFood;
        
        // 随机选择食物类型
        currentFoodType = Math.floor(Math.random() * foodTypes.length);
    }
    
    // 绘制游戏结束画面
    function drawGameOver() {
        // 半透明覆盖层
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 游戏结束文本
        ctx.font = 'bold 48px "Comic Neue", cursive';
        ctx.fillStyle = '#FF6B8B';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 50);
        
        ctx.font = '28px Nunito, sans-serif';
        ctx.fillStyle = 'white';
        ctx.fillText(`得分: ${score}`, canvas.width / 2, canvas.height / 2);
        
        if (score === highScore) {
            ctx.fillStyle = '#FFD166';
            ctx.fillText('🎉 新纪录! 🎉', canvas.width / 2, canvas.height / 2 + 40);
        } else {
            ctx.fillStyle = '#A0E7E5';
            ctx.fillText(`最高分: ${highScore}`, canvas.width / 2, canvas.height / 2 + 40);
        }
        
        ctx.font = '22px Nunito, sans-serif';
        ctx.fillStyle = '#FF9EBC';
        ctx.fillText('点击"重新开始"按钮再玩一次', canvas.width / 2, canvas.height / 2 + 90);
    }
    
    // 游戏主循环
    function gameLoop() {
        if (isPaused || gameOver) return;
        
        updateSnake();
        drawGrid();
        drawSnake();
        drawFood();
        
        if (gameOver) {
            drawGameOver();
        }
    }
    
    // 初始化游戏
    function initGame() {
        // 重置游戏状态
        score = 0;
        snakeLength = 3;
        gameSpeed = INITIAL_SPEED;
        isPaused = false;
        gameStarted = true;
        gameOver = false;
        
        // 重置蛇
        snake = [
            {x: 10, y: 15},
            {x: 9, y: 15},
            {x: 8, y: 15}
        ];
        
        direction = 'right';
        nextDirection = 'right';
        
        // 生成食物
        generateFood();
        
        // 更新显示
        scoreElement.textContent = score;
        lengthElement.textContent = snakeLength;
        
        // 启用/禁用按钮
        startBtn.disabled = true;
        startBtn.innerHTML = '<i class="fas fa-play"></i> 游戏中...';
        pauseBtn.disabled = false;
        
        // 清除现有游戏循环
        if (gameInterval) {
            clearInterval(gameInterval);
        }
        
        // 开始游戏循环
        gameInterval = setInterval(gameLoop, gameSpeed);
        
        // 绘制初始状态
        drawGrid();
        drawSnake();
        drawFood();
    }
    
    // 暂停/继续游戏
    function togglePause() {
        if (!gameStarted || gameOver) return;
        
        isPaused = !isPaused;
        
        if (isPaused) {
            pauseBtn.innerHTML = '<i class="fas fa-play"></i> 继续';
            pauseBtn.classList.remove('btn-secondary');
            pauseBtn.classList.add('btn-primary');
        } else {
            pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
            pauseBtn.classList.remove('btn-primary');
            pauseBtn.classList.add('btn-secondary');
        }
    }
    
    // 重置游戏
    function resetGame() {
        // 清除游戏循环
        if (gameInterval) {
            clearInterval(gameInterval);
            gameInterval = null;
        }
        
        // 重置按钮状态
        startBtn.disabled = false;
        startBtn.innerHTML = '<i class="fas fa-play"></i> 开始游戏';
        pauseBtn.disabled = true;
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
        pauseBtn.classList.remove('btn-primary');
        pauseBtn.classList.add('btn-secondary');
        
        // 重置游戏状态
        gameStarted = false;
        isPaused = false;
        gameOver = false;
        
        // 重新绘制初始网格
        drawGrid();
    }
    
    // 键盘控制
    document.addEventListener('keydown', function(event) {
        if (!gameStarted || gameOver) return;
        
        switch(event.key) {
            case 'ArrowUp':
                if (direction !== 'down') nextDirection = 'up';
                break;
            case 'ArrowDown':
                if (direction !== 'up') nextDirection = 'down';
                break;
            case 'ArrowLeft':
                if (direction !== 'right') nextDirection = 'left';
                break;
            case 'ArrowRight':
                if (direction !== 'left') nextDirection = 'right';
                break;
            case ' ':
                // 空格键暂停/继续
                event.preventDefault();
                togglePause();
                break;
        }
    });
    
    // 按钮事件监听
    startBtn.addEventListener('click', initGame);
    
    pauseBtn.addEventListener('click', togglePause);
    
    resetBtn.addEventListener('click', function() {
        resetGame();
        initGame();
    });
    
    helpBtn.addEventListener('click', function() {
        helpModal.style.display = 'flex';
    });
    
    closeModal.addEventListener('click', function() {
        helpModal.style.display = 'none';
    });
    
    window.addEventListener('click', function(event) {
        if (event.target === helpModal) {
            helpModal.style.display = 'none';
        }
    });
    
    // 触摸控制（移动设备）
    let touchStartX = 0;
    let touchStartY = 0;
    
    canvas.addEventListener('touchstart', function(event) {
        event.preventDefault();
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
    }, { passive: false });
    
    canvas.addEventListener('touchmove', function(event) {
        event.preventDefault();
    }, { passive: false });
    
    canvas.addEventListener('touchend', function(event) {
        event.preventDefault();
        if (!gameStarted || gameOver || isPaused) return;
        
        const touchEndX = event.changedTouches[0].clientX;
        const touchEndY = event.changedTouches[0].clientY;
        
        const dx = touchEndX - touchStartX;
        const dy = touchEndY - touchStartY;
        
        // 确定滑动方向
        if (Math.abs(dx) > Math.abs(dy)) {
            // 水平滑动
            if (dx > 0 && direction !== 'left') {
                nextDirection = 'right';
            } else if (dx < 0 && direction !== 'right') {
                nextDirection = 'left';
            }
        } else {
            // 垂直滑动
            if (dy > 0 && direction !== 'up') {
                nextDirection = 'down';
            } else if (dy < 0 && direction !== 'down') {
                nextDirection = 'up';
            }
        }
    }, { passive: false });
    
    // 初始化绘制
    drawGrid();
    
    // 绘制初始蛇和食物（但游戏未开始）
    snake = [
        {x: 10, y: 15},
        {x: 9, y: 15},
        {x: 8, y: 15}
    ];
    direction = 'right';
    nextDirection = 'right';
    generateFood();
    drawSnake();
    drawFood();
    
    console.log('可爱贪吃蛇游戏已加载！使用方向键控制，空格键暂停。');
});