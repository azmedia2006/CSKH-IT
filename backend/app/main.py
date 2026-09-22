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
    template = """<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>__APP_NAME__ — Developer API Docs</title>
  <link rel="icon" type="image/png" href="/avatar/AI_support.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: #6366f1;
      --primary-hover: #4f46e5;
      --bg-dark: #090d16;
      --border-dark: rgba(255, 255, 255, 0.08);
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #090d16;
      color: #e2e8f0;
      -webkit-font-smoothing: antialiased;
    }
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: #090d16;
    }
    ::-webkit-scrollbar-thumb {
      background: #1e293b;
      border-radius: 9999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #334155;
    }
    .top-navbar {
      position: sticky;
      top: 0;
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 64px;
      padding: 0 28px;
      background: rgba(9, 13, 22, 0.85);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border-dark);
    }
    .nav-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .brand-link {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: inherit;
    }
    .brand-logo-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(168, 85, 247, 0.25));
      border: 1px solid rgba(99, 102, 241, 0.4);
      border-radius: 10px;
      box-shadow: 0 0 20px rgba(99, 102, 241, 0.25);
    }
    .brand-logo-wrap img {
      width: 24px;
      height: 24px;
      object-fit: contain;
    }
    .brand-title-group {
      display: flex;
      flex-direction: column;
    }
    .brand-title {
      font-size: 15px;
      font-weight: 800;
      letter-spacing: -0.3px;
      background: linear-gradient(135deg, #ffffff 30%, #94a3b8 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .brand-subtitle {
      font-size: 11px;
      font-weight: 500;
      color: #64748b;
      letter-spacing: 0.2px;
    }
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 9999px;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.25);
      font-size: 11px;
      font-weight: 600;
      color: #10b981;
    }
    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.8); }
    }
    .nav-right {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      padding: 7px 15px;
      border-radius: 8px;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .pill-btn-outline {
      background: rgba(255, 255, 255, 0.04);
      color: #94a3b8;
      border: 1px solid var(--border-dark);
    }
    .pill-btn-outline:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.2);
      transform: translateY(-1px);
    }
    .pill-btn-primary {
      background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.15);
      box-shadow: 0 4px 14px rgba(79, 70, 229, 0.35);
    }
    .pill-btn-primary:hover {
      background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%);
      box-shadow: 0 6px 20px rgba(79, 70, 229, 0.5);
      transform: translateY(-1px);
    }
    redoc {
      display: block;
      background: #ffffff;
    }
  </style>
</head>
<body>
  <header class="top-navbar">
    <div class="nav-left">
      <a href="/" class="brand-link">
        <div class="brand-logo-wrap">
          <img src="/avatar/AI_support.png" alt="AI Engine Logo" onerror="this.src='/avatar/AI_support.svg'">
        </div>
        <div class="brand-title-group">
          <div class="brand-title">__APP_NAME__ Developer API</div>
          <div class="brand-subtitle">AI-Powered IT Service Desk Engine • v__APP_VERSION__</div>
        </div>
      </a>
      <span class="status-badge">
        <span class="status-dot"></span> API v1 Active
      </span>
    </div>

    <div class="nav-right">
      <a href="__API_PREFIX__/docs" class="pill-btn pill-btn-outline" title="Giao diện tương tác Swagger UI">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
        <span>Swagger UI</span>
      </a>
      <a href="__API_PREFIX__/openapi.json" target="_blank" class="pill-btn pill-btn-outline" title="Tải OpenAPI Schema JSON">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
        <span>OpenAPI Spec</span>
      </a>
      <a href="/" class="pill-btn pill-btn-primary">
        <span>Về Portal Quản Trị</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
      </a>
    </div>
  </header>

  <redoc 
    spec-url="__API_PREFIX__/openapi.json"
    expand-responses="200,201"
    required-props-first="true"
    sort-props-alphabetically="true"
    hide-download-button="false"
    path-in-middle-panel="true"
    theme='{"spacing": {"unit": 5, "sectionHorizontal": 35, "sectionVertical": 35}, "typography": {"fontFamily": "Plus Jakarta Sans, sans-serif", "fontSize": "14px", "lineHeight": "1.6", "headings": {"fontFamily": "Plus Jakarta Sans, sans-serif", "fontWeight": "700", "lineHeight": "1.4"}, "code": {"fontFamily": "JetBrains Mono, monospace", "fontSize": "13px"}, "links": {"color": "#6366f1"}}, "sidebar": {"width": "280px", "backgroundColor": "#0c1322", "textColor": "#cbd5e1", "activeTextColor": "#ffffff"}, "rightPanel": {"backgroundColor": "#090d16", "width": "42%", "textColor": "#ffffff"}, "colors": {"primary": {"main": "#6366f1", "light": "#818cf8", "dark": "#4f46e5"}, "success": {"main": "#10b981", "light": "#34d399", "dark": "#059669"}, "warning": {"main": "#f59e0b"}, "error": {"main": "#ef4444"}, "text": {"primary": "#0f172a", "secondary": "#475569"}, "http": {"get": "#0284c7", "post": "#10b981", "put": "#f59e0b", "delete": "#ef4444", "patch": "#8b5cf6"}}}'
  ></redoc>

  <script src="https://cdn.jsdelivr.net/npm/redoc@2.1.5/bundles/redoc.standalone.js"></script>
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
