# SPEC-ARCH-04: 绘图能力抽象层 (Image Provider Abstraction)

## 1. 目标
目前的 `visualService.ts` 深度绑定了 Gemini 的 `generateContent` 接口（用于 Nano Banana / Imagen）。为了支持未来的 **Imagen 3**, **Midjourney**, **Stable Diffusion**，需要构建统一的绘图适配器。

## 2. 核心接口 `IImageProvider`

```typescript
export interface ImageGenerationParams {
    prompt: string;
    negativePrompt?: string;
    aspectRatio: AspectRatio; // Enum: "16:9", "1:1", etc.
    width?: number;
    height?: number;
    referenceImages?: string[]; // Base64，用于图生图或结构参考
    styleReference?: string; // Base64，用于风格参考
    count?: number; // Default 1
}

export interface IImageProvider {
    readonly id: string; // e.g., 'gemini-nano', 'midjourney-v6'
    readonly name: string;
    
    // 核心生成方法
    // 返回 Base64 字符串或 URL
    generate(params: ImageGenerationParams): Promise<string[]>;
    
    // 能力检测
    capabilities: {
        img2img: boolean;
        controlNet: boolean; // 是否支持结构参考
    };
}
```

## 3. 适配器实现规划

### 3.1 `GeminiImageProvider` (当前)
*   迁移并升级现有的 `visualService.ts` 逻辑。
*   支持并迁移至 **Gemini 3.1 Flash Image 预览版模型 (`gemini-3.1-flash-image-preview`)**（研发代号 `Nano Banana 2`），完美处理其参数契约。

### 3.2 `OpenAIImageProvider` & `RemoteProxyProvider` (多源切换)
*   新增 **OpenAI GPT Image 2 模型 (`gpt-image-2-2026-04-21`)** 支持。
*   支持通过用户的配置（即 `UserConfig` 中的 BYOK 设置）直接与各大官方或代理渠道（如 DALL-E 3、Midjourney 等模型代理端点）建立直接或中转连接。

## 4. 工厂模式 (`ImageFactory`)
UI 层通过 `ImageFactory` 获取实例。工厂会根据用户的 `UserConfig` (见 SPEC-ARCH-03) 决定实例化哪个 Provider，并注入对应的 API Key。

```typescript
// 伪代码
const provider = ImageFactory.getProvider(
    userConfig.preferredImageModel, // e.g. 'gemini'
    userConfig.apiKeys.google // Injected Key
);
const urls = await provider.generate({...});
```

## 5. 实施步骤
1.  定义 `IImageProvider` 接口。
2.  重构 `visualService.ts`，将其拆分为 `GeminiImageProvider`。
3.  更新 `useShotGenerator` 和 `useAssetGenerator` 使用 Factory 获取实例。
4.  在 UI 中增加模型选择器（暂仅显示 Gemini，未来扩展）。
