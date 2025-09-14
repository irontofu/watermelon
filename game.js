const Engine = Matter.Engine;
const World = Matter.World;
const Bodies = Matter.Bodies;
const Body = Matter.Body;
const Events = Matter.Events;
const Render = Matter.Render;

const FRUITS = [
    { name: 'さくらんぼ', radius: 15, color: '#ff6b6b', lightColor: '#ff9999', score: 1, face: 'happy' },
    { name: 'いちご', radius: 20, color: '#ff4757', lightColor: '#ff6b9d', score: 3, face: 'cute' },
    { name: 'ぶどう', radius: 28, color: '#5f27cd', lightColor: '#a29bfe', score: 6, face: 'cool' },
    { name: 'みかん', radius: 35, color: '#ff9f43', lightColor: '#feca57', score: 10, face: 'wink' },
    { name: 'かき', radius: 42, color: '#ff6348', lightColor: '#ff9ff3', score: 15, face: 'sleepy' },
    { name: 'りんご', radius: 50, color: '#ee5a24', lightColor: '#ff6b6b', score: 21, face: 'happy' },
    { name: 'なし', radius: 58, color: '#f9ca24', lightColor: '#f6e58d', score: 28, face: 'surprised' },
    { name: 'もも', radius: 68, color: '#ffb8b8', lightColor: '#ffd4e5', score: 36, face: 'love' },
    { name: 'パイナップル', radius: 78, color: '#f39c12', lightColor: '#ffd700', score: 45, face: 'cool', hasCrown: true },
    { name: 'メロン', radius: 90, color: '#26de81', lightColor: '#90ee90', score: 55, face: 'rich' },
    { name: 'スイカ', radius: 105, color: '#27ae60', lightColor: '#52c41a', score: 66, face: 'big', hasStripes: true }
];

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById('nextFruitCanvas');
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        this.engine = Engine.create();
        this.world = this.engine.world;
        this.world.gravity.y = 1;
        
        this.fruits = [];
        this.score = 0;
        this.currentFruitIndex = 0;
        this.nextFruitIndex = 0;
        this.gameOver = false;
        this.canDrop = true;
        this.mergeAnimations = [];
        this.mouseX = null;
        
        this.init();
    }
    
    init() {
        this.createWalls();
        this.generateNextFruit();
        this.setupEventListeners();
        this.setupCollisionDetection();
        this.gameLoop();
    }
    
    createWalls() {
        const wallThickness = 50;
        const ground = Bodies.rectangle(
            this.canvas.width / 2,
            this.canvas.height + wallThickness / 2,
            this.canvas.width,
            wallThickness,
            { isStatic: true, label: 'ground' }
        );
        
        const leftWall = Bodies.rectangle(
            -wallThickness / 2,
            this.canvas.height / 2,
            wallThickness,
            this.canvas.height,
            { isStatic: true, label: 'wall' }
        );
        
        const rightWall = Bodies.rectangle(
            this.canvas.width + wallThickness / 2,
            this.canvas.height / 2,
            wallThickness,
            this.canvas.height,
            { isStatic: true, label: 'wall' }
        );
        
        World.add(this.world, [ground, leftWall, rightWall]);
    }
    
    generateNextFruit() {
        this.currentFruitIndex = this.nextFruitIndex;
        this.nextFruitIndex = Math.floor(Math.random() * 5);
        this.drawNextFruit();
    }
    
    drawNextFruit() {
        const fruit = FRUITS[this.nextFruitIndex];
        this.nextCtx.clearRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        const x = 30;
        const y = 30;
        const radius = fruit.radius * 0.5;
        
        this.drawFruit(this.nextCtx, x, y, radius, fruit, 0);
    }
    
    setupEventListeners() {
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('touchstart', (e) => this.handleTouch(e));
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        
        document.getElementById('restartBtn').addEventListener('click', () => this.restart());
    }
    
    handleClick(e) {
        if (this.gameOver || !this.canDrop) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        this.dropFruit(x);
    }
    
    handleTouch(e) {
        if (this.gameOver || !this.canDrop) return;
        
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const x = e.touches[0].clientX - rect.left;
        this.dropFruit(x);
    }
    
    handleMouseMove(e) {
        if (this.gameOver || !this.canDrop) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        this.mouseX = x;
    }
    
    handleTouchMove(e) {
        if (this.gameOver || !this.canDrop) return;
        
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const x = e.touches[0].clientX - rect.left;
        this.mouseX = x;
    }
    
    dropFruit(x) {
        const fruit = FRUITS[this.currentFruitIndex];
        // フルーツを画面内に制限
        const clampedX = Math.max(fruit.radius, Math.min(x, this.canvas.width - fruit.radius));
        
        const fruitBody = Bodies.circle(clampedX, 30, fruit.radius, {
            restitution: 0.2,
            friction: 0.6,
            label: 'fruit',
            fruitIndex: this.currentFruitIndex,
            dropTime: Date.now() // ドロップ時刻を記録
        });
        
        World.add(this.world, fruitBody);
        this.fruits.push(fruitBody);
        
        this.canDrop = false;
        setTimeout(() => {
            if (!this.gameOver) {
                this.canDrop = true;
                this.generateNextFruit();
            }
        }, 500);
    }
    
    setupCollisionDetection() {
        Events.on(this.engine, 'collisionStart', (event) => {
            const pairs = event.pairs;
            
            pairs.forEach(pair => {
                const bodyA = pair.bodyA;
                const bodyB = pair.bodyB;
                
                if (bodyA.label === 'fruit' && bodyB.label === 'fruit') {
                    if (bodyA.fruitIndex === bodyB.fruitIndex && bodyA.fruitIndex < FRUITS.length - 1) {
                        this.mergeFruits(bodyA, bodyB);
                    }
                }
            });
        });
    }
    
    mergeFruits(bodyA, bodyB) {
        const nextIndex = bodyA.fruitIndex + 1;
        const nextFruit = FRUITS[nextIndex];
        const midX = (bodyA.position.x + bodyB.position.x) / 2;
        const midY = (bodyA.position.y + bodyB.position.y) / 2;
        
        this.mergeAnimations.push({
            x: midX,
            y: midY,
            radius: 0,
            targetRadius: nextFruit.radius,
            color: nextFruit.color,
            time: 0
        });
        
        World.remove(this.world, bodyA);
        World.remove(this.world, bodyB);
        
        this.fruits = this.fruits.filter(f => f !== bodyA && f !== bodyB);
        
        const newFruit = Bodies.circle(midX, midY, nextFruit.radius, {
            restitution: 0.2,
            friction: 0.6,
            label: 'fruit',
            fruitIndex: nextIndex,
            dropTime: Date.now() // マージ後のフルーツにも猶予時間を設定
        });
        
        World.add(this.world, newFruit);
        this.fruits.push(newFruit);
        
        this.score += nextFruit.score;
        this.updateScore();
        
        if (nextIndex === FRUITS.length - 1) {
            this.showVictoryEffect(midX, midY);
        }
    }
    
    checkGameOver() {
        const dangerLine = 80;
        const currentTime = Date.now();
        const gracePeriod = 1500; // 1.5秒の猶予時間
        
        for (let fruit of this.fruits) {
            // 新しく落としたフルーツには猶予時間を与える
            const fruitAge = currentTime - (fruit.dropTime || 0);
            if (fruitAge < gracePeriod) continue;
            
            // フルーツが危険ラインを超えて、かつ安定している（速度が小さい）場合
            if (fruit.position.y < dangerLine && Math.abs(fruit.velocity.y) < 0.5) {
                this.endGame();
                return;
            }
        }
    }
    
    endGame() {
        this.gameOver = true;
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOverModal').classList.remove('hidden');
    }
    
    restart() {
        this.fruits.forEach(fruit => World.remove(this.world, fruit));
        this.fruits = [];
        this.score = 0;
        this.gameOver = false;
        this.canDrop = true;
        this.mergeAnimations = [];
        this.mouseX = null; // マウス位置をリセット
        this.currentFruitIndex = 0;
        this.nextFruitIndex = 0;
        this.updateScore();
        this.generateNextFruit();
        document.getElementById('gameOverModal').classList.add('hidden');
    }
    
    updateScore() {
        document.getElementById('score').textContent = this.score;
    }
    
    showVictoryEffect(x, y) {
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                this.mergeAnimations.push({
                    x: x + (Math.random() - 0.5) * 100,
                    y: y + (Math.random() - 0.5) * 100,
                    radius: Math.random() * 10 + 5,
                    targetRadius: 0,
                    color: `hsl(${Math.random() * 360}, 70%, 60%)`,
                    time: 0
                });
            }, i * 50);
        }
    }
    
    drawFace(ctx, radius, faceType) {
        const eyeSize = radius * 0.08;
        const eyeY = -radius * 0.15;
        const eyeSpacing = radius * 0.3;
        
        // 目
        ctx.fillStyle = '#000';
        
        switch(faceType) {
            case 'happy':
                // 笑顔の目（弧）
                ctx.strokeStyle = '#000';
                ctx.lineWidth = eyeSize;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.arc(-eyeSpacing, eyeY, eyeSize * 1.5, 0.2 * Math.PI, 0.8 * Math.PI);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(eyeSpacing, eyeY, eyeSize * 1.5, 0.2 * Math.PI, 0.8 * Math.PI);
                ctx.stroke();
                break;
                
            case 'cute':
                // かわいい目（ハート型）
                ctx.fillStyle = '#ff69b4';
                this.drawHeart(ctx, -eyeSpacing, eyeY, eyeSize * 1.5);
                this.drawHeart(ctx, eyeSpacing, eyeY, eyeSize * 1.5);
                break;
                
            case 'wink':
                // ウィンク
                ctx.beginPath();
                ctx.arc(-eyeSpacing, eyeY, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#000';
                ctx.lineWidth = eyeSize;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.arc(eyeSpacing, eyeY, eyeSize * 1.5, 0.2 * Math.PI, 0.8 * Math.PI);
                ctx.stroke();
                break;
                
            case 'sleepy':
                // 眠い目（線）
                ctx.strokeStyle = '#000';
                ctx.lineWidth = eyeSize * 0.8;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(-eyeSpacing - eyeSize * 1.5, eyeY);
                ctx.lineTo(-eyeSpacing + eyeSize * 1.5, eyeY);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(eyeSpacing - eyeSize * 1.5, eyeY);
                ctx.lineTo(eyeSpacing + eyeSize * 1.5, eyeY);
                ctx.stroke();
                break;
                
            case 'cool':
                // クールな目（サングラス風）
                ctx.fillStyle = '#000';
                ctx.fillRect(-eyeSpacing - eyeSize * 2, eyeY - eyeSize, eyeSize * 4, eyeSize * 2);
                ctx.fillRect(eyeSpacing - eyeSize * 2, eyeY - eyeSize, eyeSize * 4, eyeSize * 2);
                ctx.fillRect(-eyeSize, eyeY - eyeSize * 0.5, eyeSize * 2, eyeSize);
                break;
                
            case 'surprised':
                // 驚いた目（大きい丸）
                ctx.beginPath();
                ctx.arc(-eyeSpacing, eyeY, eyeSize * 1.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(eyeSpacing, eyeY, eyeSize * 1.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(-eyeSpacing - eyeSize * 0.5, eyeY - eyeSize * 0.5, eyeSize * 0.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(eyeSpacing - eyeSize * 0.5, eyeY - eyeSize * 0.5, eyeSize * 0.5, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            case 'love':
                // ラブラブな目（ハート大）
                ctx.fillStyle = '#ff1493';
                this.drawHeart(ctx, -eyeSpacing, eyeY, eyeSize * 2);
                this.drawHeart(ctx, eyeSpacing, eyeY, eyeSize * 2);
                break;
                
            case 'rich':
                // お金持ち（¥マーク）
                ctx.fillStyle = '#ffd700';
                ctx.font = `bold ${eyeSize * 3}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('¥', -eyeSpacing, eyeY);
                ctx.fillText('¥', eyeSpacing, eyeY);
                break;
                
            case 'big':
                // 大きい目（スイカ用）
                ctx.beginPath();
                ctx.arc(-eyeSpacing, eyeY, eyeSize * 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(eyeSpacing, eyeY, eyeSize * 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(-eyeSpacing, eyeY, eyeSize * 0.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(eyeSpacing, eyeY, eyeSize * 0.8, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            default:
                // 通常の目
                ctx.beginPath();
                ctx.arc(-eyeSpacing, eyeY, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(eyeSpacing, eyeY, eyeSize, 0, Math.PI * 2);
                ctx.fill();
        }
        
        // 口
        const mouthY = radius * 0.2;
        const mouthWidth = radius * 0.4;
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = eyeSize * 0.8;
        ctx.lineCap = 'round';
        
        switch(faceType) {
            case 'happy':
            case 'cute':
            case 'wink':
            case 'love':
            case 'big':
                // 笑顔
                ctx.beginPath();
                ctx.arc(0, mouthY * 0.5, mouthWidth, 0.2 * Math.PI, 0.8 * Math.PI);
                ctx.stroke();
                break;
                
            case 'surprised':
                // 驚きの口（O型）
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.ellipse(0, mouthY, mouthWidth * 0.5, mouthWidth * 0.7, 0, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            case 'sleepy':
                // 眠い口（小さい）
                ctx.beginPath();
                ctx.arc(0, mouthY, mouthWidth * 0.3, 0.3 * Math.PI, 0.7 * Math.PI);
                ctx.stroke();
                break;
                
            case 'cool':
                // クールな口（一文字）
                ctx.beginPath();
                ctx.moveTo(-mouthWidth * 0.5, mouthY);
                ctx.lineTo(mouthWidth * 0.5, mouthY);
                ctx.stroke();
                break;
                
            case 'rich':
                // お金持ちの口（ニヤリ）
                ctx.beginPath();
                ctx.moveTo(-mouthWidth, mouthY);
                ctx.quadraticCurveTo(0, mouthY + radius * 0.15, mouthWidth, mouthY);
                ctx.stroke();
                break;
        }
        
        // ほっぺた（一部の表情のみ）
        if (faceType === 'cute' || faceType === 'love') {
            ctx.fillStyle = 'rgba(255, 182, 193, 0.5)';
            ctx.beginPath();
            ctx.ellipse(-eyeSpacing * 1.5, radius * 0.1, radius * 0.15, radius * 0.1, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(eyeSpacing * 1.5, radius * 0.1, radius * 0.15, radius * 0.1, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    drawHeart(ctx, x, y, size) {
        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        ctx.moveTo(0, size * 0.3);
        ctx.bezierCurveTo(-size * 0.5, -size * 0.3, -size, -size * 0.3, -size, -size * 0.1);
        ctx.bezierCurveTo(-size, -size * 0.5, -size * 0.5, -size * 0.7, 0, -size * 0.3);
        ctx.bezierCurveTo(size * 0.5, -size * 0.7, size, -size * 0.5, size, -size * 0.1);
        ctx.bezierCurveTo(size, -size * 0.3, size * 0.5, -size * 0.3, 0, size * 0.3);
        ctx.fill();
        ctx.restore();
    }
    
    drawFruit(ctx, x, y, radius, fruit, angle) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        
        // グラデーション作成
        const gradient = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, 0, 0, 0, radius);
        gradient.addColorStop(0, fruit.lightColor);
        gradient.addColorStop(1, fruit.color);
        
        // フルーツ本体
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // スイカの縞模様
        if (fruit.hasStripes) {
            ctx.strokeStyle = '#0a3d1f';
            ctx.lineWidth = radius * 0.12;
            for (let i = 0; i < 6; i++) {
                ctx.beginPath();
                ctx.arc(0, 0, radius, Math.PI * 2 * i / 6, Math.PI * 2 * (i + 0.5) / 6);
                ctx.stroke();
            }
        }
        
        // パイナップルの冠
        if (fruit.hasCrown) {
            ctx.fillStyle = '#228b22';
            for (let i = -3; i <= 3; i++) {
                ctx.save();
                ctx.rotate(i * 0.1);
                ctx.beginPath();
                ctx.moveTo(0, -radius);
                ctx.lineTo(-radius * 0.05, -radius * 1.3);
                ctx.lineTo(radius * 0.05, -radius * 1.3);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
        }
        
        // 顔を描画
        this.drawFace(ctx, radius, fruit.face);
        
        // 光沢効果
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.ellipse(-radius * 0.3, -radius * 0.3, radius * 0.4, radius * 0.3, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        
        // 輪郭
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.restore();
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.mouseX && this.canDrop && !this.gameOver) {
            const fruit = FRUITS[this.currentFruitIndex];
            this.ctx.globalAlpha = 0.5;
            this.drawFruit(this.ctx, this.mouseX, 30, fruit.radius, fruit, 0);
            this.ctx.globalAlpha = 1;
        }
        
        this.fruits.forEach(body => {
            const fruit = FRUITS[body.fruitIndex];
            this.drawFruit(this.ctx, body.position.x, body.position.y, fruit.radius, fruit, body.angle);
        });
        
        this.mergeAnimations = this.mergeAnimations.filter(anim => {
            anim.time += 0.05;
            const progress = Math.min(anim.time, 1);
            
            const currentRadius = anim.radius + (anim.targetRadius - anim.radius) * progress;
            
            this.ctx.globalAlpha = 1 - progress;
            this.ctx.fillStyle = anim.color;
            this.ctx.beginPath();
            this.ctx.arc(anim.x, anim.y, currentRadius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1;
            
            return anim.time < 1;
        });
    }
    
    gameLoop() {
        Engine.update(this.engine, 1000 / 60);
        this.draw();
        
        if (!this.gameOver) {
            this.checkGameOver();
        }
        
        requestAnimationFrame(() => this.gameLoop());
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new Game();
});