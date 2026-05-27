# SPEC-ARCH-01: 视频生成模块与火山端点重构 (Modular Video & Volcengine Doubao-Seedance Architecture)

## 1. 原理与背景目标
原有系统中，视频模块的定义较为松散，与测试性/极早期的外部单镜头轮询接口强绑定，在批量合成与影视段落生产中极易触发死锁、队列卡顿和分镜时序倒灌等生产力瓶颈。

为了构建满足工业动画、短剧和宣发批量渲染需求的视频适配器底座，本次全面重构核心目标为：**废弃旧有演示性轮询，构建支持多卡插槽、高流量多线程批量下发、和以火山引擎 Doubao-Seedance 2.0 模型为主力的 `IVideoProvider` 系统**。

---

## 2. 核心接口与数据契约 (`IVideoProvider`)

所有视频生成模型必须遵循统一接口。接口升级支持批处理状态标识。

```typescript
export interface VideoGenerationParams {
    shot_id: string;
    prompt: string; // 视觉、运镜及对齐文本描述
    negativePrompt?: string;
    sourceImage?: string; // 支持 Base64 对齐，用于高级图生视频 (Img2Video)
    aspectRatio: '16:9' | '9:16';
    duration?: number; // 默认 5、10 秒
    fps?: 24 | 30 | 60;
    modelParams?: Record<string, any>; // 底层模型特定的控制（如 Seed、CFG 等）
}

export interface IVideoProvider {
    readonly providerId: string; // 例如 'volcengine-doubao-seedance', 'google-veo'
    readonly name: string; // 例如 'Doubao-Seedance-2.0 (Volcengine)', 'Veo 3.1'
    
    capabilities: {
        img2video: boolean;
        text2video: boolean;
        maxDuration: number;
        batchSupport: boolean; // 是否支持单批次发送进行后端并发编译
    };
    
    // 发起作业并返回批量或单个 Job ID
    generate(params: VideoGenerationParams): Promise<string>;
    
    // 作业查询
    checkStatus(jobId: string): Promise<{
        status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
        progress?: number;
        resultUrl?: string;
        error?: string;
    }>;
}
```

---

## 3. 多提供商及服务工厂适配器 (`services/video/`)

```
services/video/
  ├── VideoServiceFactory.ts  <-- 提供商静态路由与加载器
  └── providers/
        ├── VolcengineProvider.ts  <-- 🎯 [主引擎] 接入字节跳动 Volcano Engine API (Doubao-Seedance-2.0)
        ├── VeoProvider.ts         <-- 接入 Google GenAI Veo
        └── MockProvider.ts        <-- 用于研发高频低消耗本地调试
```

### 3.1 核心主引擎: Volcengine Doubao-Seedance 2.0
*   **接入模型系列**: 
    -   `Doubao-Seedance-2.0` (模型 ID: `doubao-seedance-2-0-260128`): 用于工业画质、精确动作与高度视觉一致性连续生成。
    -   `Doubao-Seedance-2.0-fast` (模型 ID: `doubao-seedance-2-0-fast-260128`): 用于敏捷预览、低延迟流式反馈。
*   **流式与批量编译 (Batch Compilation)**: 全量合并镜头时使用，由 `VolcengineProvider` 拼接批量输入数据（Batch List），打包请求批量生成。
*   **物理离线包装**: 本地客户端环境直接发起端点调用（通过在前端引入火山 Node/Client 兼容库，利用本地存储自带密钥），避免敏感渲染原片经过中心代理服务器造成泄离。

---

## 4. 实施阶段与闭环方案
1.  **废弃冗余逻辑**: 全面替代原先散落在多个 UI 层级中的单机单镜查询。
2.  **核心 API 实现**: 在 `services/video/providers/VolcengineProvider.ts` 内实现 `IVideoProvider` 的生成与解析逻辑。
3.  **UI 降级与渲染指示板**: `VideoStudio` 模块界面增加“批量编译 (Batch Compile)”按钮和作业卡监控器，取代“逐个镜头焦灼刷新”体验，显著减轻单线程轮询压力。
