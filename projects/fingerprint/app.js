'use strict';

const byId = id => document.getElementById(id);
const start = byId('start');
const download = byId('export');
const details = byId('details');
const components = byId('components');
const statusText = byId('status');
const copyButtons = document.querySelectorAll('[data-copy]');
let reportJSON;
let toastTimer;

const labels = {
    fonts: '字体', domBlockers: '内容拦截', fontPreferences: '字体偏好', audio: '音频',
    screenFrame: '屏幕边距', osCpu: '系统与处理器', languages: '语言', colorDepth: '色深',
    deviceMemory: '设备内存', screenResolution: '屏幕分辨率', hardwareConcurrency: '逻辑处理器数',
    timezone: '时区', sessionStorage: '会话存储', localStorage: '本地存储', indexedDB: 'IndexedDB',
    openDatabase: 'Web SQL', cpuClass: '处理器类别', platform: '系统平台', plugins: '浏览器插件',
    canvas: 'Canvas', touchSupport: '触控支持', vendor: '浏览器厂商', vendorFlavors: '厂商特征',
    cookiesEnabled: 'Cookie', colorGamut: '色域', invertedColors: '反转颜色', forcedColors: '强制颜色',
    monochrome: '单色色深', contrast: '对比度偏好', reducedMotion: '减少动态效果', hdr: 'HDR',
    math: '数学运算', videoCard: '显卡', pdfViewerEnabled: 'PDF 查看器', architecture: '架构特征'
};

function preview(key, component) {
    const { value } = component;
    if ('error' in component) return '读取失败';
    if (value == null || value === '') return '未提供';
    if (key === 'screenResolution') return value.join(' × ');
    if (key === 'languages') return value.flat().join('、');
    if (key === 'deviceMemory') return value + ' GB';
    if (typeof value === 'boolean') return value ? '是' : '否';
    if (typeof value === 'object') return Object.keys(value).length + ' 项';
    return String(value);
}

function formatJSON(value) {
    return JSON.stringify(value, (_, item) => item instanceof Error
        ? { name: item.name, message: item.message } : item, 2);
}

function addComponent(key, component) {
    const group = document.createElement('details');
    const summary = document.createElement('summary');
    const name = document.createElement('span');
    const value = document.createElement('small');
    name.textContent = labels[key] || key;
    value.textContent = preview(key, component);
    summary.append(name, value);
    const raw = document.createElement('pre');
    raw.tabIndex = 0;
    raw.textContent = formatJSON({ [key]: component });
    group.append(summary, raw);
    components.append(group);
}

function expand(open) {
    details.setAttribute('aria-expanded', String(open));
    components.hidden = !open;
}

function render(report) {
    expand(false);
    components.replaceChildren();
    const entries = Object.entries(report?.components || {});
    for (const [key, component] of entries) addComponent(key, component);
    reportJSON = formatJSON(report);
    byId('visitorId').textContent = report?.visitorId || '—';
    byId('confidence').textContent = report ? Math.round(report.confidence.score * 100) + '%' : '—';
    byId('ua').textContent = report?.ua || '—';
    byId('count').textContent = report ? entries.length + ' 项特征' : '—';
    document.body.classList.toggle('ready', !!report);
    download.disabled = details.disabled = !report;
    copyButtons.forEach(button => button.disabled = !report);
}

start.disabled = false;
start.onclick = async () => {
    start.disabled = true;
    document.body.classList.add('busy');
    start.querySelector('span').textContent = '检测中…';
    statusText.textContent = '检测中';
    statusText.className = '';
    byId('error').hidden = true;
    render(null);
    try {
        const agent = await FingerprintJS.load({ monitoring: false });
        const { visitorId, components, confidence, version } = await agent.get();
        render({
            timestamp: new Date().toISOString(),
            visitorId, version, confidence, ua: navigator.userAgent, components
        });
        statusText.textContent = '已完成';
    } catch {
        statusText.textContent = '检测失败';
        statusText.className = 'failed';
        byId('error').textContent = window.FingerprintJS
            ? '无法读取浏览器特征，请重试。'
            : '未能加载本地检测脚本 fp.min.js，请检查文件或浏览器拦截设置后刷新页面。';
        byId('error').hidden = false;
    } finally {
        document.body.classList.remove('busy');
        start.disabled = false;
        start.querySelector('span').textContent = '重新检测';
    }
};

details.onclick = () => expand(components.hidden);
download.onclick = () => {
    const file = new Blob([reportJSON + '\n'], { type: 'application/json' });
    const link = document.createElement('a');
    link.download = 'fingerprint-' + Date.now() + '.json';
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};

for (const button of copyButtons) {
    button.onclick = async () => {
        const value = byId(button.dataset.copy);
        const toast = byId('toast');
        try {
            await navigator.clipboard.writeText(value.textContent);
            toast.textContent = '已复制';
        } catch {
            const range = document.createRange();
            range.selectNodeContents(value);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            toast.textContent = '已选中，请手动复制';
        }
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.hidden = true, 1800);
    };
}
