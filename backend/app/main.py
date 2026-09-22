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
    <title>__APP_NAME__ — API Reference & Developer Portal</title>
    <link rel="icon" type="image/png" href="/avatar/AI_support.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
      :root {
        --scalar-font: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        --scalar-font-code: 'JetBrains Mono', monospace;
        --scalar-color-1: #0f172a;
        --scalar-color-2: #334155;
        --scalar-color-3: #64748b;
        --scalar-color-accent: #6366f1;
        --scalar-background-1: #ffffff;
        --scalar-background-2: #f8fafc;
        --scalar-background-3: #f1f5f9;
        --scalar-border-color: #e2e8f0;
      }
      * {
        box-sizing: border-box;
      }
      body {
        margin: 0;
        padding: 0;
        font-family: var(--scalar-font);
        background: #ffffff;
        color: #0f172a;
        -webkit-font-smoothing: antialiased;
        overflow-x: hidden;
      }

      /* Ultra-Polished Light Navbar */
      .api-navbar {
        position: sticky;
        top: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 60px;
        padding: 0 18px;
        background: rgba(255, 255, 255, 0.96);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-bottom: 1px solid rgba(226, 232, 240, 0.9);
        box-shadow: 0 1px 6px rgba(15, 23, 42, 0.03);
      }
      @media (min-width: 768px) {
        .api-navbar {
          padding: 0 32px;
          height: 64px;
        }
      }

      .nav-brand-group {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .nav-brand-link {
        display: flex;
        align-items: center;
        gap: 12px;
        text-decoration: none;
      }
      .nav-logo-wrap {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 3px 12px rgba(99, 102, 241, 0.28);
        flex-shrink: 0;
        transition: transform 0.2s ease;
      }
      .nav-brand-link:hover .nav-logo-wrap {
        transform: scale(1.05);
      }
      .nav-logo-wrap img {
        width: 22px;
        height: 22px;
        object-fit: contain;
      }
      .nav-brand-text {
        display: flex;
        flex-direction: column;
      }
      .nav-title {
        font-size: 15px;
        font-weight: 800;
        letter-spacing: -0.3px;
        color: #0f172a;
        line-height: 1.2;
      }
      .nav-subtitle {
        font-size: 11px;
        font-weight: 500;
        color: #64748b;
        display: none;
      }
      @media (min-width: 640px) {
        .nav-subtitle {
          display: block;
        }
      }

      .nav-version-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px;
        border-radius: 9999px;
        background: #ecfdf5;
        border: 1px solid #a7f3d0;
        color: #047857;
        font-size: 11px;
        font-weight: 700;
      }
      .version-pulse {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #10b981;
        box-shadow: 0 0 6px #10b981;
        animation: pulseDot 2s infinite ease-in-out;
      }
      @keyframes pulseDot {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.35; transform: scale(0.85); }
      }

      /* Nav Right Links */
      .nav-links-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .nav-action-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 14px;
        border-radius: 9px;
        font-size: 12px;
        font-weight: 600;
        text-decoration: none;
        transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);
        white-space: nowrap;
      }
      .btn-outline-link {
        background: #ffffff;
        color: #475569;
        border: 1px solid #cbd5e1;
        box-shadow: 0 1px 2px rgba(0,0,0,0.02);
      }
      .btn-outline-link:hover {
        background: #f8fafc;
        color: #0f172a;
        border-color: #94a3b8;
        transform: translateY(-1px);
      }
      .btn-primary-home {
        background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
        color: #ffffff;
        border: none;
        box-shadow: 0 2px 8px rgba(79, 70, 229, 0.28);
      }
      .btn-primary-home:hover {
        background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%);
        box-shadow: 0 4px 14px rgba(79, 70, 229, 0.4);
        transform: translateY(-1px);
      }

      /* Hide on small mobile */
      @media (max-width: 520px) {
        .hide-on-mobile {
          display: none !important;
        }
      }

      /* Smooth Anchor Scroll */
      html {
        scroll-behavior: smooth;
      }
    </style>
  </head>
  <body class="light-mode">
    <!-- Clean Beautiful Top Bar -->
    <header class="api-navbar">
      <div class="nav-brand-group">
        <a href="/" class="nav-brand-link" title="Trang chủ">
          <div class="nav-logo-wrap">
            <img src="/avatar/AI_support.png" alt="Logo" onerror="this.src='/avatar/AI_support.svg'" />
          </div>
          <div class="nav-brand-text">
            <span class="nav-title">__APP_NAME__ API Portal</span>
            <span class="nav-subtitle">Enterprise IT Service Desk Documentation</span>
          </div>
        </a>
        <span class="nav-version-badge">
          <span class="version-pulse"></span> v__APP_VERSION__
        </span>
      </div>

      <div class="nav-links-wrap">
        <a href="__API_PREFIX__/docs" class="nav-action-btn btn-outline-link hide-on-mobile" title="Giao diện Swagger UI">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
          <span>Swagger UI</span>
        </a>
        <a href="__API_PREFIX__/openapi.json" target="_blank" class="nav-action-btn btn-outline-link" title="Xem OpenAPI Spec">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
          <span>OpenAPI Spec</span>
        </a>
        <a href="/" class="nav-action-btn btn-primary-home">
          <span>Về Trang Chủ</span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </a>
      </div>
    </header>

    <!-- High-End Beautiful Interactive Scalar Reference with Purple/Indigo Accent -->
    <script
      id="api-reference"
      data-url="__API_PREFIX__/openapi.json"
      data-configuration='{
        "darkMode": false,
        "forceDarkModeState": "light",
        "hideDarkModeToggle": true,
        "theme": "purple",
        "hideDownloadButton": false,
        "showSidebar": true,
        "searchHotKey": "k",
        "defaultHttpClient": {
          "targetKey": "shell",
          "clientKey": "curl"
        }
      }'></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>

    <!-- Deep-linking script for #tag/users etc. -->
    <script>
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
