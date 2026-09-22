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
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <title>__APP_NAME__ — API Reference & Developer Docs</title>
    <link rel="icon" type="image/png" href="/avatar/AI_support.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
      :root {
        --scalar-font: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        --scalar-font-code: 'JetBrains Mono', monospace;
      }
      * {
        box-sizing: border-box;
      }
      body {
        margin: 0;
        padding: 0;
        font-family: var(--scalar-font);
        background: #090d16;
        color: #f1f5f9;
        -webkit-font-smoothing: antialiased;
        overflow-x: hidden;
      }

      /* Sleek Top Navigation Bar - 100% Mobile & Desktop Ready */
      .api-navbar {
        position: sticky;
        top: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 56px;
        padding: 0 16px;
        background: rgba(9, 13, 22, 0.9);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      @media (min-width: 768px) {
        .api-navbar {
          padding: 0 28px;
          height: 60px;
        }
      }

      .nav-brand-group {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .nav-brand-link {
        display: flex;
        align-items: center;
        gap: 10px;
        text-decoration: none;
        color: #ffffff;
      }
      .nav-logo-wrap {
        width: 30px;
        height: 30px;
        border-radius: 8px;
        background: linear-gradient(135deg, #4f46e5, #7c3aed);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 10px rgba(79, 70, 229, 0.35);
        flex-shrink: 0;
      }
      .nav-logo-wrap img {
        width: 18px;
        height: 18px;
        object-fit: contain;
      }
      .nav-title {
        font-size: 14px;
        font-weight: 700;
        letter-spacing: -0.2px;
        white-space: nowrap;
      }
      @media (min-width: 768px) {
        .nav-title {
          font-size: 15px;
        }
      }

      .nav-version-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 7px;
        border-radius: 9999px;
        background: rgba(16, 185, 129, 0.12);
        border: 1px solid rgba(16, 185, 129, 0.25);
        color: #10b981;
        font-size: 10.5px;
        font-weight: 600;
      }
      .version-pulse {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: #10b981;
        animation: pulseDot 2s infinite ease-in-out;
      }
      @keyframes pulseDot {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.35; transform: scale(0.8); }
      }

      /* Nav Right Links */
      .nav-links-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .nav-action-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 11px;
        border-radius: 7px;
        font-size: 11.5px;
        font-weight: 600;
        text-decoration: none;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        white-space: nowrap;
      }
      .btn-outline-link {
        background: rgba(255, 255, 255, 0.05);
        color: #94a3b8;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
      .btn-outline-link:hover {
        background: rgba(255, 255, 255, 0.1);
        color: #ffffff;
      }
      .btn-primary-home {
        background: #4f46e5;
        color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.15);
      }
      .btn-primary-home:hover {
        background: #4338ca;
        box-shadow: 0 4px 14px rgba(79, 70, 229, 0.35);
      }

      /* Hide sub-links on very small mobile screens for clean fit */
      @media (max-width: 480px) {
        .hide-on-mobile {
          display: none !important;
        }
      }

      /* Custom Mobile & Desktop Tweaks for Scalar Reference */
      .scalar-api-reference {
        --scalar-color-1: #ffffff;
        --scalar-color-2: #94a3b8;
        --scalar-color-3: #64748b;
        --scalar-color-accent: #6366f1;
        --scalar-background-1: #090d16;
        --scalar-background-2: #0f1523;
        --scalar-background-3: #161e31;
        --scalar-border-color: rgba(255, 255, 255, 0.08);
      }
      /* Smooth scrolling for anchor tags like #tag/users */
      html {
        scroll-behavior: smooth;
      }
    </style>
  </head>
  <body>
    <!-- Top Modern Bar (No intrusive chat widgets, clean developer feel) -->
    <header class="api-navbar">
      <div class="nav-brand-group">
        <a href="/" class="nav-brand-link" title="Trang chủ">
          <div class="nav-logo-wrap">
            <img src="/avatar/AI_support.png" alt="Logo" onerror="this.src='/avatar/AI_support.svg'" />
          </div>
          <span class="nav-title">__APP_NAME__ API Docs</span>
        </a>
        <span class="nav-version-badge">
          <span class="version-pulse"></span> v__APP_VERSION__
        </span>
      </div>

      <div class="nav-links-wrap">
        <a href="__API_PREFIX__/docs" class="nav-action-btn btn-outline-link hide-on-mobile" title="Swagger UI">
          <span>Swagger UI</span>
        </a>
        <a href="__API_PREFIX__/openapi.json" target="_blank" class="nav-action-btn btn-outline-link" title="OpenAPI JSON">
          <span>OpenAPI Spec</span>
        </a>
        <a href="/" class="nav-action-btn btn-primary-home">
          <span>Về Trang Chủ</span>
        </a>
      </div>
    </header>

    <!-- High-Performance Interactive Scalar API Reference (Responsive on all Mobile & Desktop devices) -->
    <script
      id="api-reference"
      data-url="__API_PREFIX__/openapi.json"
      data-configuration='{
        "theme": "deepSpace",
        "hideDownloadButton": false,
        "showSidebar": true,
        "searchHotKey": "k",
        "defaultHttpClient": {
          "targetKey": "shell",
          "clientKey": "curl"
        }
      }'></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>

    <!-- Enhanced Hash Routing for #tag/users, #tag/tickets, etc. -->
    <script>
      // Auto-navigate to hash on load or on hashchange (e.g. #tag/users)
      window.addEventListener("DOMContentLoaded", () => {
        if (window.location.hash) {
          const targetHash = window.location.hash;
          setTimeout(() => {
            const el = document.querySelector(targetHash) || document.querySelector(`[data-section="${targetHash.replace('#', '')}"]`);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 800);
        }
      });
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
