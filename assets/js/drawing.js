/**
     * Premium Canvas Drawing Tool Logic
     * Support Glassmorphism, Multi-Instance, Touch Interactivity, Grid templates, 
     * real transparent eraser, Quick Palettes, and Brush cursor preview.
     */

    let drawingAppInstanceCounter = 0;

    class DrawingApp {
        constructor(targetSelector, options = {}) {
            this.$target = $(targetSelector);
            if (this.$target.length === 0) return;

            // 멀티 인스턴스 충돌 방지를 위한 고유 ID
            this.instanceId = ++drawingAppInstanceCounter;
            
            // 타이틀 및 도구 구성
            this.title = options.title || `CANVAS #${this.instanceId}`;
            const defaultTools = ['select', 'brush', 'highlighter', 'rect', 'circle', 'strokeEraser', 'eraser', 'sticker'];
            this.activeTools = options.activeTools || defaultTools;

            // 크기 및 굵기 설정
            this.width = options.width || 1920;
            this.height = options.height || 1080;
            this.color = options.color || '#3b82f6';
            this.lineWidth = options.lineWidth || 6;
            this.tool = this.activeTools.includes('brush') ? 'brush' : this.activeTools[0];

            // 드로잉 데이터 저장소
            this.strokes = [];
            this.redoStack = [];
            this.currentStroke = null;
            this.isDrawing = false;
            this.selectedItem = null;
            this.isDragging = this.isResizing = this.isRotating = false;

            // 배경 템플릿 모드 ('plain', 'grid', 'ruled')
            this.bgMode = 'plain';

            this.renderAppStructure();
            this.initElements();
        }

        // 테마별 액티브 메인 컬러 및 글로우 쉐도우 생성
        getThemeVariables() {
            return `style="--active-theme: ${this.color}; --active-theme-glow: ${this.color}7f;"`;
        }

        // 툴바 버튼 HTML 생성
        getToolbarButtonsHtml() {
            const allButtons = {
                'select': `<button id="select" class="tool ${this.tool === 'select' ? 'active' : ''}" title="선택 도구"><i class="fas fa-mouse-pointer"></i></button>`,
                'brush': `<button id="brush" class="tool ${this.tool === 'brush' ? 'active' : ''}" title="브러쉬"><i class="fas fa-paint-brush"></i></button>`,
                'highlighter': `<button id="highlighter" class="tool ${this.tool === 'highlighter' ? 'active' : ''}" title="형광펜"><i class="fas fa-highlighter"></i></button>`,
                'rect': `<button id="rect" class="tool ${this.tool === 'rect' ? 'active' : ''}" title="사각형"><i class="far fa-square"></i></button>`,
                'circle': `<button id="circle" class="tool ${this.tool === 'circle' ? 'active' : ''}" title="원"><i class="far fa-circle"></i></button>`,
                'strokeEraser': `<button id="strokeEraser" class="tool ${this.tool === 'strokeEraser' ? 'active' : ''}" title="획 지우개"><i class="fas fa-magic"></i></button>`,
                'eraser': `<button id="eraser" class="tool ${this.tool === 'eraser' ? 'active' : ''}" title="부분 지우개"><i class="fas fa-eraser"></i></button>`,
                'sticker': `<button id="stickerBtn" class="tool" title="스티커 추가"><i class="fas fa-image"></i></button>`
            };
            return this.activeTools.map(id => allButtons[id] || '').join('');
        }

        // 템플릿 구조 렌더링
        renderAppStructure() {
            const structure = `
                <div id="drawing-root" ${this.getThemeVariables()}>
                    <div class="workspace-header">
                        <header id="toolbar">
                            <div class="logo-area">
                                <i class="fas fa-palette"></i> 
                                <span>Premium Draw</span>
                                <span class="instance-title">${this.title}</span>
                            </div>
                            
                            <!-- 그리리기 도구 그룹 -->
                            <div class="tool-group">
                                ${this.getToolbarButtonsHtml()}
                                <input type="file" id="stickerInput" accept="image/*" style="display: none;">
                            </div>

                            <!-- 퀵 컬러 칩 및 굵기 조절 그룹 -->
                            <div class="tool-group divider">
                                <div class="quick-palette">
                                    <div class="color-chip" style="background-color: #000000;" data-color="#000000"></div>
                                    <div class="color-chip" style="background-color: #ef4444;" data-color="#ef4444"></div>
                                    <div class="color-chip" style="background-color: #3b82f6;" data-color="#3b82f6"></div>
                                    <div class="color-chip" style="background-color: #10b981;" data-color="#10b981"></div>
                                    <div class="color-chip" style="background-color: #f59e0b;" data-color="#f59e0b"></div>
                                </div>
                                <div class="control-item">
                                    <input type="color" id="colorPicker" value="${this.color}" title="커스텀 색상 선택">
                                </div>
                                <div class="control-item">
                                    <input type="range" id="sizeRange" min="1" max="100" value="${this.lineWidth}">
                                    <span id="sizeLabel">${this.lineWidth}</span>
                                </div>
                            </div>

                            <!-- 템플릿 모드 선택 및 보조 기능 -->
                            <div class="tool-group divider">
                                <button id="bgToggle" class="tool success" title="배경 템플릿 변경 (Plain / Grid / Ruled)"><i class="fas fa-border-all"></i></button>
                            </div>

                            <!-- 실행 취소/저장 액션 그룹 -->
                            <div class="tool-group last">
                                <button id="undo" class="tool" title="되돌리기 (Ctrl+Z)"><i class="fas fa-undo"></i></button>
                                <button id="redo" class="tool" title="다시실행 (Ctrl+Y)"><i class="fas fa-redo"></i></button>
                                <button id="clear" class="tool danger" title="전체 삭제"><i class="fas fa-trash"></i></button>
                                <button id="save" class="tool success" title="배경 포함 이미지 저장"><i class="fas fa-download"></i></button>
                            </div>
                        </header>
                    </div>

                    <main id="canvasWrapper">
                        <canvas id="mainCanvas" class="bg-plain"></canvas>
                        <!-- 브러시 프리뷰 커서 -->
                        <div class="brush-preview-cursor"></div>
                    </main>
                </div>
            `;
            this.$target.html(structure);
        }

        // 엘리먼트 초기화 및 이벤트 연결
        initElements() {
            this.$canvas = this.$target.find('#mainCanvas');
            this.ctx = this.$canvas[0].getContext('2d', { willReadFrequently: true });
            
            // FHD 드로잉 영역 크기 설정
            this.$canvas.attr({ width: this.width, height: this.height });
            
            // 초기 캔버스 초기화 (완전 투명 상태로 시작)
            this.clearCanvas();
            this.fitToScreen();

            // 반응형 및 크기 조절 리스너
            $(window).on(`resize.drawingApp_${this.instanceId}`, () => this.fitToScreen());

            // 마우스 & 터치 하이브리드 이벤트 바인딩
            this.$canvas.on('mousedown touchstart', (e) => {
                this.handleStart(e);
            });
            
            $(window).on(`mousemove.drawingApp_${this.instanceId} touchmove.drawingApp_${this.instanceId}`, (e) => {
                this.handleMove(e);
            });

            $(window).on(`mouseup.drawingApp_${this.instanceId} touchend.drawingApp_${this.instanceId} touchcancel.drawingApp_${this.instanceId}`, () => {
                this.handleEnd();
            });

            // 캔버스 래퍼 내 마우스 오버 시 프리뷰 커서 처리
            const $wrapper = this.$target.find('#canvasWrapper');
            $wrapper.on('mousemove.preview touchmove.preview', (e) => this.updateCursorPreview(e));
            $wrapper.on('mouseleave.preview touchend.preview touchcancel.preview', () => {
                this.$target.find('.brush-preview-cursor').hide();
            });

            this.initToolbar();
            this.updateActiveColorChip();
        }

        // 캔버스 영역 픽셀 청소 (투명)
        clearCanvas() {
            this.ctx.clearRect(0, 0, this.width, this.height);
        }

        // 화면 크기에 맞추기 및 트랜스폼 최적화
        fitToScreen() {
            const $wrapper = this.$target.find('#canvasWrapper');
            if ($wrapper.length === 0) return;
            const padding = 60;
            const scale = Math.min(($wrapper.width() - padding) / this.width, ($wrapper.height() - padding) / this.height, 1);
            this.$canvas.css('transform', `scale(${scale})`);
        }

        // 터치 및 마우스 대응 통합 좌표 구하기
        getCoordinates(e) {
            const rect = this.$canvas[0].getBoundingClientRect();
            let clientX, clientY;

            if (e.touches && e.touches.length > 0) {
                clientX = e.touches[0].clientX;
                clientY = e.touches[0].clientY;
            } else if (e.originalEvent && e.originalEvent.touches && e.originalEvent.touches.length > 0) {
                clientX = e.originalEvent.touches[0].clientX;
                clientY = e.originalEvent.touches[0].clientY;
            } else {
                clientX = e.clientX;
                clientY = e.clientY;
            }

            const x = (clientX - rect.left) * (this.width / rect.width);
            const y = (clientY - rect.top) * (this.height / rect.height);
            return { x, y, clientX, clientY };
        }

        // 브러시 실시간 프리뷰 원(Circle) 위치 & 크기 갱신
        updateCursorPreview(e) {
            const $cursor = this.$target.find('.brush-preview-cursor');
            if (this.tool === 'select' || this.tool === 'sticker') {
                $cursor.hide();
                return;
            }

            const $wrapper = this.$target.find('#canvasWrapper');
            const wrapperOffset = $wrapper.offset();
            const { clientX, clientY } = this.getCoordinates(e);

            const left = clientX - wrapperOffset.left;
            const top = clientY - wrapperOffset.top;

            // 캔버스 안 영역인지 실시간 체크
            const rect = this.$canvas[0].getBoundingClientRect();
            const inCanvas = (
                clientX >= rect.left && 
                clientX <= rect.right && 
                clientY >= rect.top && 
                clientY <= rect.bottom
            );

            if (inCanvas) {
                const scale = rect.width / this.width;
                const size = this.lineWidth * scale;

                $cursor.css({
                    width: size + 'px',
                    height: size + 'px',
                    left: left + 'px',
                    top: top + 'px'
                }).show();

                $cursor.removeClass('type-brush type-highlighter type-eraser');
                if (this.tool === 'eraser') {
                    $cursor.addClass('type-eraser');
                } else if (this.tool === 'highlighter') {
                    $cursor.addClass('type-highlighter');
                } else {
                    $cursor.addClass('type-brush');
                }
            } else {
                $cursor.hide();
            }
        }

        // 그리기/드래그 동작 시작
        handleStart(e) {
            // 터치 액션일 때 오동작(화면 드래그/스크롤) 방지
            if (e.type === 'touchstart') {
                e.preventDefault();
            }

            const { x, y } = this.getCoordinates(e);
            this.startX = x; 
            this.startY = y;

            if (this.tool === 'select') {
                if (this.selectedItem && this.selectedItem.type === 'image') {
                    const item = this.selectedItem;
                    const centerX = item.x + item.width / 2;
                    const centerY = item.y + item.height / 2;
                    
                    // 회전 핸들 충돌 감지
                    const rotX = centerX + Math.sin(item.angle || 0) * (item.height / 2 + 40);
                    const rotY = centerY - Math.cos(item.angle || 0) * (item.height / 2 + 40);
                    if (Math.sqrt((x - rotX)**2 + (y - rotY)**2) < 25) { 
                        this.isRotating = true; 
                        return; 
                    }

                    // 크기 조절 핸들 충돌 감지 (우측 하단)
                    const hx = item.x + item.width;
                    const hy = item.y + item.height;
                    if (x >= hx - 20 && x <= hx + 20 && y >= hy - 20 && y <= hy + 20) { 
                        this.isResizing = true; 
                        return; 
                    }
                }

                // 이미지 드래그 선택 테스트
                const clickedItem = [...this.strokes].reverse().find(s => 
                    s.type === 'image' && x >= s.x && x <= s.x + s.width && y >= s.y && y <= s.y + s.height
                );
                if (clickedItem) { 
                    this.selectedItem = clickedItem; 
                    this.isDragging = true; 
                    this.dragOffset = { x: x - clickedItem.x, y: y - clickedItem.y }; 
                } else { 
                    this.selectedItem = null; 
                }
                this.render(); 
                return;
            }

            if (this.tool === 'strokeEraser') { 
                this.isDrawing = true; 
                this.eraseStroke(x, y); 
                return; 
            }

            // 그리기 시작
            this.isDrawing = true; 
            this.redoStack = []; 
            this.lastX = x; 
            this.lastY = y;

            if (this.tool === 'rect' || this.tool === 'circle') {
                this.currentStroke = { 
                    type: 'shape', 
                    shape: this.tool, 
                    x, y, 
                    width: 0, height: 0, 
                    color: this.color, 
                    lineWidth: this.lineWidth 
                };
                this.strokes.push(this.currentStroke);
            } else {
                this.currentStroke = { 
                    type: 'stroke', 
                    points: [{ x, y }], 
                    color: this.color, 
                    width: this.lineWidth, 
                    tool: this.tool 
                };
                this.strokes.push(this.currentStroke);
            }
            this.render();
        }

        // 그리기/드래그 동작 중
        handleMove(e) {
            const { x, y } = this.getCoordinates(e);

            if (this.tool === 'select' && this.selectedItem) {
                const item = this.selectedItem;
                if (this.isRotating) { 
                    item.angle = Math.atan2(y - (item.y + item.height/2), x - (item.x + item.width/2)) + Math.PI / 2; 
                } else if (this.isResizing) { 
                    item.width = Math.max(50, x - item.x); 
                    item.height = Math.max(50, y - item.y); 
                } else if (this.isDragging) { 
                    item.x = x - this.dragOffset.x; 
                    item.y = y - this.dragOffset.y; 
                }
                this.render(); 
                return;
            }

            if (!this.isDrawing) return;

            if (this.tool === 'strokeEraser') { 
                this.eraseStroke(x, y); 
                return; 
            }

            if (this.currentStroke) {
                if (this.currentStroke.type === 'shape') { 
                    this.currentStroke.width = x - this.startX; 
                    this.currentStroke.height = y - this.startY; 
                } else {
                    const dist = Math.sqrt((x - this.lastX)**2 + (y - this.lastY)**2);
                    if (dist < 2) return;
                    
                    // Bezier Curve 스무딩 보간 계산
                    const smoothX = this.lastX + (x - this.lastX) * 0.35;
                    const smoothY = this.lastY + (y - this.lastY) * 0.35;
                    this.currentStroke.points.push({ x: smoothX, y: smoothY });
                    this.lastX = smoothX; 
                    this.lastY = smoothY;
                }
                this.render();
            }
        }

        // 그리기/드래그 종료
        handleEnd() { 
            this.isDrawing = this.isDragging = this.isResizing = this.isRotating = false; 
            this.currentStroke = null; 
        }

        // 획 삭제 판정 (스티커 이미지 및 일반 획 통합 대응)
        eraseStroke(x, y) {
            const threshold = this.lineWidth * 2 + 15;
            const hitIndex = this.strokes.findLastIndex(item => {
                if (item.type === 'image') {
                    // 스티커 영역 터치 판정
                    return x >= item.x && x <= item.x + item.width && y >= item.y && y <= item.y + item.height;
                }
                if (item.type === 'shape') { 
                    return x >= item.x - threshold && x <= item.x + item.width + threshold && y >= item.y - threshold && y <= item.y + item.height + threshold; 
                }
                return item.points && item.points.some(p => Math.sqrt((p.x - x)**2 + (p.y - y)**2) < threshold);
            });
            
            if (hitIndex > -1) { 
                this.strokes.splice(hitIndex, 1); 
                this.render(); 
            }
        }

        // 캔버스 렌더러 (투명 캔버스 드로잉 후 CSS 테두리가 깎이는 효과 연출)
        render() {
            requestAnimationFrame(() => {
                this.clearCanvas();
                this.strokes.forEach(item => {
                    this.ctx.save();
                    
                    // 컴포지트 연산 초기화
                    this.ctx.globalAlpha = 1.0; 
                    this.ctx.globalCompositeOperation = 'source-over';

                    if (item.type === 'image') {
                        // 이미지 스티커 그리기
                        this.ctx.translate(item.x + item.width/2, item.y + item.height/2);
                        this.ctx.rotate(item.angle || 0);
                        this.ctx.drawImage(item.image, -item.width/2, -item.height/2, item.width, item.height);
                        
                        // 편집 핸들 렌더링
                        if (this.selectedItem === item && this.tool === 'select') {
                            this.ctx.strokeStyle = '#3b82f6'; 
                            this.ctx.lineWidth = 2; 
                            this.ctx.setLineDash([6, 6]);
                            this.ctx.strokeRect(-item.width/2, -item.height/2, item.width, item.height);
                            this.ctx.setLineDash([]);
                            
                            // 회전 핀 핸들
                            this.ctx.fillStyle = '#ffffff'; 
                            this.ctx.beginPath();
                            this.ctx.arc(0, -item.height/2 - 40, 10, 0, Math.PI * 2); 
                            this.ctx.fill(); 
                            this.ctx.stroke();
                            
                            // 크기 변형 사각 핸들
                            this.ctx.fillStyle = '#3b82f6'; 
                            this.ctx.fillRect(item.width/2 - 8, item.height/2 - 8, 16, 16);
                        }
                    } else if (item.type === 'shape') {
                        // 사각형 & 원 도형 그리기
                        this.ctx.strokeStyle = item.color; 
                        this.ctx.lineWidth = item.lineWidth; 
                        this.ctx.beginPath();
                        if (item.shape === 'rect') {
                            this.ctx.strokeRect(item.x, item.y, item.width, item.height);
                        } else { 
                            const radius = Math.sqrt(item.width**2 + item.height**2)/2; 
                            this.ctx.arc(item.x + item.width/2, item.y + item.height/2, radius, 0, Math.PI*2); 
                            this.ctx.stroke(); 
                        }
                    } else {
                        // 브러시 / 형광펜 / 지우개 그리기
                        if (!item.points || item.points.length < 1) { 
                            this.ctx.restore(); 
                            return; 
                        }
                        
                        this.ctx.lineWidth = item.width; 
                        this.ctx.lineCap = 'round'; 
                        this.ctx.lineJoin = 'round';

                        if (item.tool === 'highlighter') { 
                            this.ctx.globalAlpha = 0.35; 
                            this.ctx.globalCompositeOperation = 'multiply'; 
                        } else if (item.tool === 'eraser') {
                            // 리얼 투명 부분 지우개 적용 (destination-out)
                            this.ctx.globalCompositeOperation = 'destination-out';
                            this.ctx.strokeStyle = 'rgba(0,0,0,1.0)';
                        }
                        
                        if (item.tool !== 'eraser') {
                            this.ctx.strokeStyle = item.color;
                        }

                        this.ctx.beginPath(); 
                        this.ctx.moveTo(item.points[0].x, item.points[0].y);
                        
                        if (item.points.length < 3) {
                            this.ctx.lineTo(item.points[item.points.length-1].x, item.points[item.points.length-1].y);
                        } else {
                            for (let i = 1; i < item.points.length - 2; i++) {
                                const xc = (item.points[i].x + item.points[i+1].x)/2;
                                const yc = (item.points[i].y + item.points[i+1].y)/2;
                                this.ctx.quadraticCurveTo(item.points[i].x, item.points[i].y, xc, yc);
                            }
                            this.ctx.quadraticCurveTo(
                                item.points[item.points.length-2].x, 
                                item.points[item.points.length-2].y, 
                                item.points[item.points.length-1].x, 
                                item.points[item.points.length-1].y
                            );
                        }
                        this.ctx.stroke();
                    }
                    this.ctx.restore();
                });
            });
        }

        // 스티커 이미지 데이터 불러오기 및 추가
        addSticker(file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const maxSide = 400; 
                    let w = img.width, h = img.height;
                    if (w > h) { 
                        if (w > maxSide) { h *= maxSide / w; w = maxSide; } 
                    } else { 
                        if (h > maxSide) { w *= maxSide / h; h = maxSide; } 
                    }
                    const newItem = { 
                        type: 'image', 
                        image: img, 
                        x: (this.width - w) / 2, 
                        y: (this.height - h) / 2, 
                        width: w, 
                        height: h, 
                        angle: 0 
                    };
                    this.strokes.push(newItem);
                    this.tool = 'select'; 
                    this.selectedItem = newItem; 
                    this.render();
                    
                    this.$target.find('.tool').removeClass('active'); 
                    this.$target.find('#select').addClass('active');
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        // 활성화된 선 테마 색상칩 보더 표시 및 테마 스타일 변수 동적 수정
        updateActiveColorChip() {
            this.$target.find('.color-chip').removeClass('selected');
            this.$target.find(`.color-chip[data-color="${this.color}"]`).addClass('selected');
            
            // 툴바 테마 적용
            this.$target.find('#drawing-root').css({
                '--active-theme': this.color,
                '--active-theme-glow': this.color + '7f'
            });
        }

        // 툴바 이벤트 초기 바인딩
        initToolbar() {
            // 도구 전환 액션
            const tools = ['select', 'brush', 'highlighter', 'rect', 'circle', 'strokeEraser', 'eraser'];
            tools.forEach(id => this.$target.find(`#${id}`).on('click', (e) => {
                this.tool = id; 
                this.$target.find('.tool').removeClass('active'); 
                $(e.currentTarget).addClass('active');
                if (id !== 'select') this.selectedItem = null; 
                this.render();
            }));

            // 스티커 불러오기
            const $stickerInput = this.$target.find('#stickerInput');
            this.$target.find('#stickerBtn').on('click', () => $stickerInput.trigger('click'));
            $stickerInput.on('change', (e) => { 
                if (e.target.files && e.target.files[0]) { 
                    this.addSticker(e.target.files[0]); 
                    e.target.value = ''; 
                } 
            });

            // 퀵 컬러칩 선택
            this.$target.find('.color-chip').on('click', (e) => {
                this.color = $(e.target).data('color');
                this.$target.find('#colorPicker').val(this.color);
                this.updateActiveColorChip();
                
                // 컬러 클릭 시 도구가 형광펜/지우개/선택이 아니라면 펜(brush)으로 자동 활성화 지원
                if (['eraser', 'strokeEraser', 'select'].includes(this.tool)) {
                    this.tool = 'brush';
                    this.$target.find('.tool').removeClass('active');
                    this.$target.find('#brush').addClass('active');
                }
            });

            // 컬러피커 수동 변경
            this.$target.find('#colorPicker').on('input', (e) => {
                this.color = $(e.target).val();
                this.updateActiveColorChip();
            });

            // 브러시 크기 조절
            this.$target.find('#sizeRange').on('input', (e) => {
                this.lineWidth = parseInt($(e.target).val());
                this.$target.find('#sizeLabel').text(this.lineWidth);
            });

            // 배경 템플릿 변경 토글
            this.$target.find('#bgToggle').on('click', () => {
                const modes = ['plain', 'grid', 'ruled'];
                let idx = modes.indexOf(this.bgMode);
                this.bgMode = modes[(idx + 1) % modes.length];
                
                // 클래스 초기화 후 신규 적용
                this.$canvas.removeClass('bg-plain bg-grid bg-ruled').addClass(`bg-${this.bgMode}`);
            });

            // Undo / Redo
            this.$target.find('#undo').on('click', () => { 
                if (this.strokes.length) {
                    this.redoStack.push(this.strokes.pop()); 
                }
                this.selectedItem = null; 
                this.render(); 
            });
            this.$target.find('#redo').on('click', () => { 
                if (this.redoStack.length) {
                    this.strokes.push(this.redoStack.pop()); 
                }
                this.render(); 
            });

            // 전체 삭제
            this.$target.find('#clear').on('click', () => { 
                if (confirm('캔버스의 모든 드로잉 데이터를 전체 삭제하시겠습니까?')) { 
                    this.strokes = []; 
                    this.redoStack = []; 
                    this.selectedItem = null; 
                    this.render(); 
                } 
            });

            // 이미지 합성 저장 (PNG)
            this.$target.find('#save').on('click', () => {
                this.selectedItem = null; 
                this.render(); 
                
                // 드로잉 비동기 렌더링 동기화 후 임시 캔버스 합성
                setTimeout(() => {
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = this.width;
                    tempCanvas.height = this.height;
                    const tempCtx = tempCanvas.getContext('2d');

                    // 1. 임시 캔버스에 배경 그리기 (템플릿 반영)
                    if (this.bgMode === 'plain') {
                        tempCtx.fillStyle = '#ffffff';
                        tempCtx.fillRect(0, 0, this.width, this.height);
                    } else if (this.bgMode === 'grid') {
                        tempCtx.fillStyle = '#f8fafc';
                        tempCtx.fillRect(0, 0, this.width, this.height);
                        
                        // 그리드 선 그리기
                        tempCtx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
                        tempCtx.lineWidth = 1;
                        for (let x = 0; x < this.width; x += 30) {
                            tempCtx.beginPath(); tempCtx.moveTo(x, 0); tempCtx.lineTo(x, this.height); tempCtx.stroke();
                        }
                        for (let y = 0; y < this.height; y += 30) {
                            tempCtx.beginPath(); tempCtx.moveTo(0, y); tempCtx.lineTo(this.width, y); tempCtx.stroke();
                        }
                    } else if (this.bgMode === 'ruled') {
                        tempCtx.fillStyle = '#fcfcf9';
                        tempCtx.fillRect(0, 0, this.width, this.height);
                        
                        // 노트 가로선 그리기
                        tempCtx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
                        tempCtx.lineWidth = 1;
                        for (let y = 31; y < this.height; y += 32) {
                            tempCtx.beginPath(); tempCtx.moveTo(0, y); tempCtx.lineTo(this.width, y); tempCtx.stroke();
                        }
                    }

                    // 2. 투명 캔버스에 그려진 필기 레이어 위에 얹기
                    tempCtx.drawImage(this.$canvas[0], 0, 0);

                    // 3. 브라우저 다운로드 실행
                    const link = document.createElement('a');
                    link.download = `PremiumDraw_${Date.now()}.png`;
                    link.href = tempCanvas.toDataURL('image/png');
                    link.click();
                }, 80); 
            });
        }
    }

    // 전역 윈도우 인스턴스 팩토리 등록
    window.createDrawingApp = (containerId, options) => new DrawingApp(containerId, options);
