# SPEC-UI-01: 线性时间轴视图 (Timeline / Animatic View)

> **原 ID**: SPEC-001 / SPEC-006
> **优先级**: P0

## 1. 功能目标
为导演提供一个**线性、时间连续**的视图，用于检视故事的节奏（Pacing）和流畅度。不仅仅是静态列表，而是具备播放能力的动态分镜（Animatic）。

## 2. 交互设计

### 2.1 入口与布局
*   **位置**: 底部可折叠面板 (Bottom Drawer)。默认折叠，点击 "Timeline" 展开。
*   **UI 元素**:
    *   **轨道 (Track)**: 水平滚动的轨道，显示所有分镜的缩略图。
    *   **游标 (Playhead)**: 指示当前播放位置。
    *   **控制栏**: 播放/暂停、循环、倍速 (0.5x, 1x, 2x)、全屏。

### 2.2 核心交互
1.  **双向同步**: 
    *   点击 Timeline 上的镜头 -> 主视图跳转到该镜头。
    *   主视图切换镜头 -> Timeline 自动滚动并将游标对准该镜头。
2.  **拖拽排序**: 允许在时间轴上直接拖拽调整镜头顺序。
    *   *技术难点*: 拖拽后需同步更新 `scenes[i].beats[j].shots` 的数据结构。
3.  **动态播放**: 
    *   点击播放后，按设定的 `duration` 自动切换显示的图片/视频。
    *   如果在 Veo 模块生成了视频，播放时**优先播放视频片段**，无视频则播放静态图。

## 3. 技术实现方案

### 3.1 数据结构扩展
在 `Shot` 类型中增加 `duration` 和 `timelineId`。

```typescript
// types/script.ts
export interface Shot {
    // ... existing
    duration?: number; // ms, default 2000
    timelineId?: string; // transient ID for dnd-kit
}
```

### 3.2 组件架构
新增 `components/Timeline/`：
*   `TimelinePanel.tsx`: 主容器，处理展开/折叠。
*   `TimelineTrack.tsx`: 负责渲染水平滚动条和分镜块 (使用 `dnd-kit` 处理拖拽)。
*   `PlaybackEngine.ts`: 一个轻量级的 Hook (`usePlayback`)，负责计时器逻辑。

### 3.3 播放逻辑 (usePlayback)
不使用 HTML5 Video 拼接，而是使用 **React State 切换**。
*   维护 `isPlaying` 和 `currentShotId`。
*   `useEffect` 中使用 `setTimeout`，根据当前 Shot 的 `duration` 决定何时切换到下一个 Shot。
*   **预加载优化**: 在播放 Shot N 时，静默预加载 Shot N+1 的 Blob URL，防止白屏闪烁。

## 4. 验收标准
1.  点击“播放”，能流畅地按顺序轮播图片。
2.  遇到已生成 Veo 视频的镜头，自动播放视频。
3.  拖拽改变顺序后，`AnalysisTree` 中的顺序也同步改变。
