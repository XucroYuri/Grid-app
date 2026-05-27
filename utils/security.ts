/**
 * GCDir Security Engine v1.0
 * 采用设备特征指纹作为动态盐值的轻量级混淆算法
 */

const getDeviceFingerprint = (): string => {
    const hardware = `${navigator.userAgent}${screen.width}${screen.colorDepth}`;
    let hash = 0;
    for (let i = 0; i < hardware.length; i++) {
        hash = ((hash << 5) - hash) + hardware.charCodeAt(i);
        hash |= 0; 
    }
    return Math.abs(hash).toString(16);
};

/**
 * 混淆：明文 -> 混淆后的 Base64
 */
export const obfuscate = (text: string): string => {
    if (!text) return '';
    const salt = getDeviceFingerprint();
    let result = '';
    for (let i = 0; i < text.length; i++) {
        const charCode = text.charCodeAt(i) ^ salt.charCodeAt(i % salt.length);
        result += String.fromCharCode(charCode);
    }
    return btoa(result);
};

/**
 * 还原：混淆 Base64 -> 明文
 */
export const deobfuscate = (encoded: string): string => {
    if (!encoded) return '';
    try {
        const text = atob(encoded);
        const salt = getDeviceFingerprint();
        let result = '';
        for (let i = 0; i < text.length; i++) {
            const charCode = text.charCodeAt(i) ^ salt.charCodeAt(i % salt.length);
            result += String.fromCharCode(charCode);
        }
        return result;
    } catch (e) {
        console.error("[Security] 密钥还原失败，可能是跨设备同步导致。");
        return '';
    }
};
