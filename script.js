document.addEventListener("DOMContentLoaded", () => {
    const videoElement = document.getElementById('input_video');
    const cursor = document.getElementById('magic-cursor');
    const instructionBox = document.getElementById('global-instruction'); 
    
    // CÁC CỜ TRẠNG THÁI
    let isWaitingForTransition = false; 
    let openHandFrames = 0; 
    let isCakePageActive = false;
    let litCandlesCount = 0;
    const totalCandles = 5; 
    let isCandlesBlown = false;
    let puckerFrames = 0; 
    let hasStarted = false; 

    // --- MỚI: CỜ CHỜ ĐẾM NGƯỢC THỔI NẾN ---
    let isReadyToBlow = false;

    // --- HÀM CẬP NHẬT TEXT HƯỚNG DẪN ---
    const updateInstruction = (text, highlight = false) => {
        instructionBox.innerText = text;
        if (highlight) {
            instructionBox.classList.add('highlight');
        } else {
            instructionBox.classList.remove('highlight');
        }
    };

    // --- 1. CÁC HÀM XỬ LÝ GIAO DIỆN ---
    const goToCakePage = () => {
        isWaitingForTransition = false;
        openHandFrames = 0;
        
        const page1 = document.getElementById('page-1');
        const page2 = document.getElementById('page-2');
        
        page1.style.opacity = '0';
        updateInstruction("✨ Đang chuyển đến không gian sinh nhật...");

        setTimeout(() => {
            page1.classList.remove('active');
            page1.style.display = 'none'; 
            page2.classList.add('active');
            page2.style.opacity = '1';
            
            isCakePageActive = true; 
            updateInstruction("🎂 Dùng ngón trỏ lướt qua để thắp sáng 5 ngọn nến!");
        }, 1000);
    };

    const checkOpenHand = (landmarks) => {
        const thumbIsOpen = Math.hypot(landmarks[4].x - landmarks[0].x, landmarks[4].y - landmarks[0].y) > 
                            Math.hypot(landmarks[3].x - landmarks[0].x, landmarks[3].y - landmarks[0].y);
        const indexIsOpen = landmarks[8].y < landmarks[6].y;
        const middleIsOpen = landmarks[12].y < landmarks[10].y;
        const ringIsOpen = landmarks[16].y < landmarks[14].y;
        const pinkyIsOpen = landmarks[20].y < landmarks[18].y;
        return thumbIsOpen && indexIsOpen && middleIsOpen && ringIsOpen && pinkyIsOpen;
    };

    const blowOutCandles = () => {
        isCandlesBlown = true;
        document.querySelectorAll('.candle').forEach(c => c.classList.remove('lit'));
        
        updateInstruction("🎉 CHÚC MỪNG SINH NHẬT MẸ! 🎉", true);
        
        // Cài đặt thời gian bắn pháo hoa
        const duration = 3500; 
        const end = Date.now() + duration;

        (function frame() {
            confetti({
                particleCount: 5, angle: 60, spread: 55, origin: { x: 0 },
                colors: ['#f1c40f', '#e74c3c', '#3498db', '#2ecc71']
            });
            confetti({
                particleCount: 5, angle: 120, spread: 55, origin: { x: 1 },
                colors: ['#f1c40f', '#e74c3c', '#3498db', '#2ecc71']
            });
            if (Date.now() < end) requestAnimationFrame(frame);
        }());

        // --- MỚI: TỰ ĐỘNG CHUYỂN SANG TRANG THIỆP SAU KHI PHÁO HOA XONG ---
        setTimeout(() => {
            const page2 = document.getElementById('page-2');
            const page3 = document.getElementById('page-3');
            
            // Phai màu trang bánh
            page2.style.opacity = '0';
            
            setTimeout(() => {
                page2.classList.remove('active');
                page2.style.display = 'none'; 
                
                // Hiện trang thiệp chúc mừng
                page3.classList.add('active');
                page3.style.opacity = '1';
                
                updateInstruction("💖 Món quà công nghệ nhỏ con dành tặng mẹ!", false);
            }, 1000); // Đợi 1s cho phai màu xong
            
        }, duration); // Chờ 3.5s pháo hoa bắn xong mới bắt đầu chuyển
    };

    // --- 2. LOGIC VÒNG TRÒN THẺ BÀI ---
    const wrapper = document.getElementById('carousel-wrapper');
    const carousel = document.getElementById('carousel');
    const anglePerCard = 360 / 20;
    const radius = Math.round((140 / 2) / Math.tan(Math.PI / 20)) + 60; 

    let currentAngle = 0;
    let isSpinning = true;
    let spinInterval;
    const idleTransform = `rotateX(-20deg) scale(0.7)`;
    wrapper.style.transform = idleTransform;

    for (let i = 0; i < 20; i++) {
        const card = document.createElement('div');
        card.classList.add('card');
        card.innerHTML = `
            <div class="card-inner">
                <div class="card-front"></div>
                <div class="card-back" style="background-image: url('assets/anh (${i + 1}).jpg'); background-size: cover; background-position: center; border: 4px solid #fff;">
                </div>
            </div>
        `;
        const rotateY = i * anglePerCard;
        card.style.transform = `rotateY(${rotateY}deg) translateZ(${radius}px)`;
        
        card.addEventListener('click', (e) => {
            e.stopPropagation(); 
            if (card.classList.contains('active')) return; 

            isSpinning = false;
            clearInterval(spinInterval);
            document.querySelectorAll('.card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            wrapper.style.transform = `rotateX(0deg) scale(1.2)`;
            carousel.style.transform = `rotateY(${-rotateY}deg)`;

            isWaitingForTransition = true;
            openHandFrames = 0; 
            if(cursor) cursor.classList.add('waiting'); 
            
            updateInstruction("🃏 Thẻ đã mở! Giơ bàn tay (xòe 5 ngón) để sang trang!", true);
        });
        carousel.appendChild(card);
    }

    const startSpin = () => {
        clearInterval(spinInterval); 
        spinInterval = setInterval(() => {
            if(isSpinning) {
                currentAngle -= 0.3; 
                carousel.style.transform = `rotateY(${currentAngle}deg)`;
            }
        }, 16);
    }
    startSpin();

    document.querySelector('.scene').addEventListener('click', () => {
        if (!isSpinning) {
            document.querySelectorAll('.card').forEach(c => c.classList.remove('active'));
            wrapper.style.transform = idleTransform;
            isSpinning = true;
            isWaitingForTransition = false; 
            startSpin();
            updateInstruction("✨ Dùng tay lướt để xoay. Chụm 2 ngón tay để lật bài!");
        }
    });

    // --- 3. KHỞI TẠO AI MEDIAPIPE ---
    let lastPinch = false;

    // A. BÀN TAY
    const hands = new Hands({locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`});
    hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.7, minTrackingConfidence: 0.7 });

    hands.onResults((results) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            if (!hasStarted && !isCakePageActive) {
                hasStarted = true;
                updateInstruction("✨ Dùng tay lướt để xoay. Chụm 2 ngón tay để lật bài!");
            }

            cursor.style.display = 'block';
            const landmarks = results.multiHandLandmarks[0];
            const indexTip = landmarks[8]; 
            const thumbTip = landmarks[4]; 

            const x = (1 - indexTip.x) * window.innerWidth;
            const y = indexTip.y * window.innerHeight;

            cursor.style.left = `${x}px`;
            cursor.style.top = `${y}px`;

            if (isCakePageActive && !isCandlesBlown && !isReadyToBlow) {
                const elementUnderCursor = document.elementFromPoint(x, y);
                if (elementUnderCursor && elementUnderCursor.classList.contains('candle')) {
                    if (!elementUnderCursor.classList.contains('lit')) {
                        elementUnderCursor.classList.add('lit');
                        litCandlesCount++;
                        
                        // KHI THẮP XONG NGỌN NẾN CUỐI CÙNG
                        if (litCandlesCount === totalCandles) {
                            // Cài đặt đếm ngược (Bạn có thể đổi số 6 thành 10 nếu muốn đợi lâu hơn)
                            let countdown = 6; 
                            updateInstruction(`⏳ Chuẩn bị thổi nến trong ${countdown} giây...`, true);
                            
                            const timer = setInterval(() => {
                                countdown--;
                                if (countdown > 0) {
                                    updateInstruction(`⏳ Chuẩn bị thổi nến trong ${countdown} giây...`, true);
                                } else {
                                    clearInterval(timer);
                                    isReadyToBlow = true; // MỞ KHÓA CHO AI QUÉT MẶT
                                    updateInstruction("🌬️ BÂY GIỜ hãy ghé sát mặt và CHU MÔI để thổi nến!", true);
                                }
                            }, 1000);
                        }
                    }
                }
            } else if (!isCakePageActive) {
                if (isWaitingForTransition) {
                    if (checkOpenHand(landmarks)) {
                        openHandFrames++;
                        if (openHandFrames > 15) goToCakePage();
                    } else openHandFrames = 0;
                }

                const dist = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
                const isPinching = dist < 0.05; 
                if (isPinching) {
                    cursor.classList.add('pinching');
                    if (!lastPinch) {
                        const el = document.elementFromPoint(x, y);
                        if (el) el.click(); 
                    }
                } else cursor.classList.remove('pinching');
                lastPinch = isPinching;
            }
        } else {
            cursor.style.display = 'none';
        }
    });

    // B. KHUÔN MẶT
    const faceMesh = new FaceMesh({locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`});
    faceMesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });

    faceMesh.onResults((results) => {
        // --- CHẶN KHÔNG CHO THỔI NẾN NẾU CHƯA HẾT ĐẾM NGƯỢC ---
        if (!isCakePageActive || litCandlesCount < totalCandles || isCandlesBlown || !isReadyToBlow) return;

        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
            const landmarks = results.multiFaceLandmarks[0];
            const leftLip = landmarks[61], rightLip = landmarks[291];
            const topLip = landmarks[0], bottomLip = landmarks[17];

            const lipWidth = Math.hypot(rightLip.x - leftLip.x, rightLip.y - leftLip.y);
            const lipHeight = Math.hypot(topLip.x - bottomLip.x, topLip.y - bottomLip.y);
            
            const ratio = lipHeight / lipWidth;
            
            if (ratio > 0.45) {
                puckerFrames++;
                // Tăng độ trễ lên 10 frame (phải giữ chu môi rõ ràng thì nến mới tắt)
                if (puckerFrames > 10) blowOutCandles();
            } else {
                puckerFrames = 0; 
            }
        }
    });

    // C. PHÂN LUỒNG CAMERA
    const camera = new Camera(videoElement, {
        onFrame: async () => {
            if (!isCakePageActive || litCandlesCount < totalCandles) {
                await hands.send({image: videoElement});
            } 
            else if (isCakePageActive && litCandlesCount === totalCandles && !isCandlesBlown) {
                if (cursor) cursor.style.display = 'none'; // Tắt con trỏ tay ngay lập tức
                
                // Chỉ gửi hình ảnh cho AI khuôn mặt nếu đã đếm ngược xong
                if (isReadyToBlow) {
                    await faceMesh.send({image: videoElement});
                }
            }
        },
        width: 640,
        height: 480
    });
    
    camera.start();
});