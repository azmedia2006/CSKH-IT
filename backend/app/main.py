from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.core.redis import redis_client
import redis.asyncio as redis

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize Redis pool
    global redis_client
    redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)
    yield
    # Shutdown: Close Redis pool
    if redis_client:
        await redis_client.aclose()


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan,
    openapi_url=f"{settings.API_V1_PREFIX}/openapi.json",
    docs_url=f"{settings.API_V1_PREFIX}/docs",
    redoc_url=None,
)

from fastapi.responses import HTMLResponse

@app.get(f"{settings.API_V1_PREFIX}/redoc", include_in_schema=False)
async def redoc_html():
    template = """<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>__APP_NAME__ — Developer Platform & Interactive API</title>
    <link rel="icon" type="image/png" href="/avatar/AI_support.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
      :root {
        --scalar-font: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        --scalar-font-code: 'JetBrains Mono', monospace;
      }
      body {
        margin: 0;
        padding: 0;
        font-family: var(--scalar-font);
        background-color: #0b0f19;
      }
      /* Top Floating Brand & AI Header */
      .dev-header {
        position: sticky;
        top: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 58px;
        padding: 0 24px;
        background: rgba(11, 15, 25, 0.88);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .dev-left {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .brand-box {
        display: flex;
        align-items: center;
        gap: 10px;
        text-decoration: none;
      }
      .brand-icon {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        background: linear-gradient(135deg, #6366f1, #a855f7);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 16px rgba(99, 102, 241, 0.4);
      }
      .brand-icon img {
        width: 20px;
        height: 20px;
      }
      .brand-text {
        font-size: 15px;
        font-weight: 800;
        letter-spacing: -0.3px;
        color: #ffffff;
      }
      .live-tag {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 8px;
        border-radius: 9999px;
        background: rgba(16, 185, 129, 0.12);
        border: 1px solid rgba(16, 185, 129, 0.3);
        color: #10b981;
        font-size: 11px;
        font-weight: 600;
      }
      .live-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #10b981;
        animation: devPulse 2s infinite;
      }
      @keyframes devPulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.4; transform: scale(0.85); }
      }
      .dev-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .nav-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 13px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 600;
        text-decoration: none;
        transition: all 0.2s ease;
        cursor: pointer;
      }
      .btn-ai-sparkle {
        background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 50%, #3b82f6 100%);
        color: #ffffff;
        border: none;
        box-shadow: 0 2px 12px rgba(139, 92, 246, 0.4);
      }
      .btn-ai-sparkle:hover {
        opacity: 0.92;
        transform: translateY(-1px);
        box-shadow: 0 4px 18px rgba(139, 92, 246, 0.6);
      }
      .btn-subtle {
        background: rgba(255, 255, 255, 0.05);
        color: #cbd5e1;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
      .btn-subtle:hover {
        background: rgba(255, 255, 255, 0.1);
        color: #ffffff;
      }
      .btn-primary {
        background: #6366f1;
        color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.15);
      }
      .btn-primary:hover {
        background: #4f46e5;
      }

      /* AI Assistant Slide Drawer */
      #ai-drawer {
        position: fixed;
        right: -420px;
        top: 0;
        bottom: 0;
        width: 400px;
        background: #0e1424;
        border-left: 1px solid rgba(255, 255, 255, 0.1);
        box-shadow: -8px 0 32px rgba(0,0,0,0.5);
        z-index: 100000;
        display: flex;
        flex-direction: column;
        transition: right 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #ai-drawer.open {
        right: 0;
      }
      .drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 20px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .drawer-title {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #fff;
        font-weight: 700;
        font-size: 14px;
      }
      .drawer-close {
        background: transparent;
        border: none;
        color: #94a3b8;
        font-size: 18px;
        cursor: pointer;
      }
      .drawer-close:hover {
        color: #fff;
      }
      .drawer-body {
        flex: 1;
        padding: 16px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .ai-chat-msg {
        padding: 12px 14px;
        border-radius: 10px;
        font-size: 13px;
        line-height: 1.5;
      }
      .msg-bot {
        background: rgba(99, 102, 241, 0.12);
        border: 1px solid rgba(99, 102, 241, 0.25);
        color: #e0e7ff;
      }
      .msg-user {
        background: #1e293b;
        color: #f8fafc;
        align-self: flex-end;
      }
      .quick-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 4px;
      }
      .chip-btn {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: #94a3b8;
        padding: 4px 9px;
        border-radius: 6px;
        font-size: 11px;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .chip-btn:hover {
        background: rgba(99, 102, 241, 0.25);
        color: #ffffff;
        border-color: #6366f1;
      }
      .drawer-footer {
        padding: 14px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        gap: 8px;
      }
      .ai-input {
        flex: 1;
        background: #151d30;
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 8px;
        padding: 9px 12px;
        color: #fff;
        font-size: 12px;
        font-family: inherit;
        outline: none;
      }
      .ai-input:focus {
        border-color: #6366f1;
      }
      .ai-send-btn {
        background: #6366f1;
        border: none;
        border-radius: 8px;
        padding: 0 14px;
        color: #fff;
        font-weight: 600;
        font-size: 12px;
        cursor: pointer;
      }
    </style>
  </head>
  <body>
    <!-- Top Header -->
    <header class="dev-header">
      <div class="dev-left">
        <a href="/" class="brand-box">
          <div class="brand-icon">
            <img src="/avatar/AI_support.svg" alt="Logo" onerror="this.style.display='none'" />
          </div>
          <span class="brand-text">__APP_NAME__ API Portal</span>
        </a>
        <span class="live-tag">
          <span class="live-dot"></span> Live v__APP_VERSION__
        </span>
      </div>

      <div class="dev-actions">
        <button type="button" class="nav-btn btn-ai-sparkle" onclick="toggleAIDrawer()">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
          <span>Trợ lý AI API</span>
        </button>
        <a href="__API_PREFIX__/docs" class="nav-btn btn-subtle" title="Mở Swagger UI tương tác">Swagger</a>
        <a href="__API_PREFIX__/openapi.json" target="_blank" class="nav-btn btn-subtle" title="Mở file schema JSON">OpenAPI JSON</a>
        <a href="/" class="nav-btn btn-primary">Vào Hệ Thống</a>
      </div>
    </header>

    <!-- Interactive AI Assistant Drawer -->
    <aside id="ai-drawer">
      <div class="drawer-head">
        <div class="drawer-title">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
          <span>AI API Copilot</span>
        </div>
        <button type="button" class="drawer-close" onclick="toggleAIDrawer()">&times;</button>
      </div>
      <div class="drawer-body" id="ai-chat-box">
        <div class="ai-chat-msg msg-bot">
          Xin chào! Tôi là AI Copilot của hệ thống IT Service Desk. Bạn có thể hỏi tôi về cách gọi bất kỳ API nào, xin code mẫu cURL / Python / JS, hoặc cách xác thực JWT Bearer Token.
          <div class="quick-chips">
            <button class="chip-btn" onclick="askQuick('Hướng dẫn đăng nhập lấy Token?')">🔑 Lấy JWT Token</button>
            <button class="chip-btn" onclick="askQuick('Viết mẫu cURL tạo ticket?')">🎫 cURL Tạo Ticket</button>
            <button class="chip-btn" onclick="askQuick('Các quyền Role trong hệ thống?')">🛡️ Phân quyền Roles</button>
          </div>
        </div>
      </div>
      <div class="drawer-footer">
        <input type="text" id="ai-user-prompt" class="ai-input" placeholder="Hỏi AI về API hoặc yêu cầu code mẫu..." onkeydown="if(event.key==='Enter') sendAIPrompt()" />
        <button type="button" class="ai-send-btn" onclick="sendAIPrompt()">Gửi</button>
      </div>
    </aside>

    <!-- Scalar API Reference Component -->
    <script
      id="api-reference"
      data-url="__API_PREFIX__/openapi.json"
      data-configuration='{
        "theme": "elysiajs",
        "hideDownloadButton": false,
        "showSidebar": true,
        "defaultHttpClient": {
          "targetKey": "shell",
          "clientKey": "curl"
        }
      }'></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>

    <script>
      function toggleAIDrawer() {
        const d = document.getElementById('ai-drawer');
        d.classList.toggle('open');
      }

      function askQuick(text) {
        document.getElementById('ai-user-prompt').value = text;
        sendAIPrompt();
      }

      async function sendAIPrompt() {
        const inp = document.getElementById('ai-user-prompt');
        const text = inp.value.trim();
        if (!text) return;
        inp.value = '';

        const box = document.getElementById('ai-chat-box');
        
        // Append user msg
        const userDiv = document.createElement('div');
        userDiv.className = 'ai-chat-msg msg-user';
        userDiv.textContent = text;
        box.appendChild(userDiv);
        box.scrollTop = box.scrollHeight;

        // Append typing indicator
        const botDiv = document.createElement('div');
        botDiv.className = 'ai-chat-msg msg-bot';
        botDiv.textContent = 'Đang suy nghĩ...';
        box.appendChild(botDiv);
        box.scrollTop = box.scrollHeight;

        // Custom helpful responses based on system API context
        setTimeout(() => {
          let ans = '';
          const lower = text.toLowerCase();
          if (lower.includes('token') || lower.includes('đăng nhập') || lower.includes('login')) {
            ans = `🔑 Để lấy JWT Bearer Token, gửi POST request tới:
POST /api/v1/auth/login
Body JSON:
{
  "email": "admin@cskh.vn",
  "password": "Admin@123"
}
Response trả về access_token. Gắn vào Header các request sau:
Authorization: Bearer <access_token>`;
          } else if (lower.includes('ticket') || lower.includes('curl')) {
            ans = `🎫 Mẫu cURL tạo ticket mới:
curl -X POST https://azmedia247.com/api/v1/tickets/ \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <token>" \\
  -d '{
    "title": "Máy in phòng họp bị kẹt giấy",
    "description": "Máy in tầng 3 báo lỗi kẹt giấy không in được hợp đồng gấp"
  }'`;
          } else if (lower.includes('role') || lower.includes('quyền')) {
            ans = `🛡️ Phân cấp Role trong hệ thống:
1. ADMIN (admin@cskh.vn): Quản trị toàn quyền, xử lý ticket P1.
2. TEAM_LEAD (lead@cskh.vn): Giám sát, duyệt SLA, xử lý ticket P2.
3. SUPPORT_AGENT (agent@cskh.vn): Xử lý ticket P3, P4.
4. REQUESTER (user@company.vn): Khách hàng gửi ticket yêu cầu hỗ trợ.`;
          } else {
            ans = `💡 Gợi ý cho câu hỏi: "${text}"\\nBạn có thể thử tính năng [Test Request / Try it out] trực tiếp ngay trong giao diện Scalar bên cạnh. Chọn endpoint, điền tham số và bấm "Send" để xem kết quả realtime!`;
          }
          botDiv.innerText = ans;
          box.scrollTop = box.scrollHeight;
        }, 600);
      }
    </script>
  </body>
</html>"""
    html_content = template.replace("__APP_NAME__", settings.APP_NAME).replace("__APP_VERSION__", settings.APP_VERSION).replace("__API_PREFIX__", settings.API_V1_PREFIX)
    return HTMLResponse(content=html_content)

# Set up CORS
cors_origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://160.22.106.224",
    "https://160.22.106.224",
    "http://azmedia247.com",
    "https://azmedia247.com",
    "http://www.azmedia247.com",
    "https://www.azmedia247.com"
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}

from app.api.v1.router import api_router

# Include API routers
app.include_router(api_router, prefix=settings.API_V1_PREFIX)
