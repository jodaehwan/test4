# 🎨 Premium Multi-Instance Drawing App

웹 브라우저 상에서 구동되는 고품질 멀티 인스턴스 캔버스 드로잉 도구입니다. 유리 모피즘(Glassmorphism) 기반의 세련된 다크 네온 테마와 터치 인터랙션, 스무디 베지에 보간 기능 등을 지원하여 교육(e-learning) 판서 및 드로잉 필기에 최적화되어 있습니다.

---

## 🚀 주요 기능 (Features)

* **👥 멀티 인스턴스 지원 (Multi-Instance)**
  * 한 화면에 서로 독립적으로 작동하는 드로잉 영역을 무제한으로 배치할 수 있습니다.
  * 인스턴스별로 서로 다른 초기 테마 컬러, 브러시 기본 굵기, 활성화 도구 셋을 커스텀하게 설정할 수 있습니다.

* **🖌️ 매끄러운 펜 드로잉 & 형광펜**
  * **일반 펜 (Brush)**: 실시간 마우스/터치 좌표 이동 시 Bezier Curve 보간 알고리즘을 적용하여 부드럽고 매끄러운 드로잉을 연출합니다.
  * **형광펜 (Highlighter)**: 투명도 및 합성 모드(`multiply`)를 활용하여 뒤의 필기나 이미지를 가리지 않는 형광 필기가 가능합니다.

* **🧽 스마트 지우개 시스템**
  * **획 지우개 (Stroke Eraser)**: 터치/마우스 충돌 감지를 통해 그린 선이나 도형, 스티커 이미지를 획 단위로 깔끔하게 원클릭 제거합니다.
  * **부분 지우개 (Eraser)**: `destination-out` 컴포지트 방식을 사용하여 실제 드로잉 레이어의 픽셀을 정밀하게 지워냅니다.

* **📐 도형 그리기 (Shapes)**
  * 사각형(Rectangle) 및 원(Circle) 드로잉을 지원하여 판서 및 설명 시 유용합니다.

* **🖼️ 이미지 스티커 추가 & 제어 (Sticker & Select Tool)**
  * 로컬 이미지를 불러와 캔버스 내에 스티커로 추가할 수 있습니다.
  * **선택 도구(Select)**를 활성화하여 스티커 이미지의 이동(Drag), 크기 조절(Resize), 회전(Rotate)이 가능합니다.

* **🗒️ 배경 템플릿 변경**
  * Plain(기본 흰색), Grid(방안지 그리드), Ruled(가로 노트선) 등 3가지 배경 모드를 실시간으로 변경할 수 있습니다.

* **💾 합성 이미지 저장 & 실행 취소**
  * **Undo / Redo**: 그리기 동작에 대한 무제한 되돌리기 및 다시 실행을 지원합니다.
  * **Save**: 캔버스에 그려진 드로잉과 현재 선택된 배경 템플릿을 한 장의 고해상도 PNG 이미지로 합성하여 자동 다운로드합니다.

---

## 🛠️ 기술 스택 (Tech Stack)

* **HTML5 Canvas API**: 투명 레이어 드로잉 및 다중 컴포지트 연산 제어
* **CSS3 (Vanilla CSS)**: Glassmorphism 디자인 토큰, CSS 변수 테마 믹스인, Neon Dark Glow 효과
* **JavaScript (jQuery 3.7.1)**: 멀티 인스턴스 팩토리 패턴 구조 및 브러시 스무딩 연산

---

## 💻 사용 방법 (How to Use)

1. 리포지토리를 클론하거나 파일을 다운로드합니다.
2. `index.html` 파일을 웹 브라우저(Chrome, Safari, Edge 등)로 더블 클릭하여 즉시 실행합니다.
3. 별도의 빌드 및 서버 구성 없이 로컬에서 바로 구동됩니다.

---

## ⚙️ 커스터마이징 설정 (Customization)

`index.html` 내 스크립트 영역에서 인스턴스 생성 시 아래와 같이 옵션을 넘겨 제어할 수 있습니다.

```javascript
createDrawingApp('#app_left', {
    title: 'DESIGN STUDIO',
    width: 1920,
    height: 1080,
    color: '#6366f1', // 기본 활성 테마 색상
    lineWidth: 6,     // 기본 선 굵기
    activeTools: ['select', 'brush', 'highlighter', 'rect', 'circle', 'strokeEraser', 'eraser', 'sticker'] // 활성화할 툴바 버튼 목록
});
```
