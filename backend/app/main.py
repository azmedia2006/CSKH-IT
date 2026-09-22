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
    <title>__APP_NAME__ — API Documentation</title>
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
        margin: 0;
        padding: 0;
      }
      html, body {
        width: 100%;
        height: 100%;
        margin: 0 !important;
        padding: 0 !important;
        font-family: var(--scalar-font);
        background: #ffffff !important;
        color: #0f172a;
        -webkit-font-smoothing: antialiased;
      }

      /* Integrated Seamless Navbar - Zero gap with Scalar */
      .api-navbar {
        position: sticky;
        top: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 52px;
        padding: 0 16px;
        background: #ffffff;
        border-bottom: 1px solid #e2e8f0;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
      }
      @media (min-width: 768px) {
        .api-navbar {
          padding: 0 24px;
          height: 54px;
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
      }
      .nav-logo-wrap {
        width: 30px;
        height: 30px;
        border-radius: 8px;
        background: #4f46e5;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(79, 70, 229, 0.25);
        flex-shrink: 0;
      }
      .nav-logo-wrap img {
        width: 18px;
        height: 18px;
        object-fit: contain;
      }
      .nav-title {
        font-size: 14.5px;
        font-weight: 700;
        letter-spacing: -0.2px;
        color: #0f172a;
        white-space: nowrap;
      }

      .nav-version-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 8px;
        border-radius: 9999px;
        background: #ecfdf5;
        border: 1px solid #a7f3d0;
        color: #059669;
        font-size: 11px;
        font-weight: 600;
      }
      .version-pulse {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #10b981;
        animation: pulseDot 2s infinite ease-in-out;
      }
      @keyframes pulseDot {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.35; transform: scale(0.85); }
      }

      .nav-links-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .nav-action-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 12px;
        border-radius: 7px;
        font-size: 12px;
        font-weight: 600;
        text-decoration: none;
        transition: all 0.15s ease;
        white-space: nowrap;
      }
      .btn-outline-link {
        background: #f8fafc;
        color: #475569;
        border: 1px solid #e2e8f0;
      }
      .btn-outline-link:hover {
        background: #f1f5f9;
        color: #0f172a;
      }
      .btn-primary-home {
        background: #4f46e5;
        color: #ffffff;
        border: 1px solid #4338ca;
      }
      .btn-primary-home:hover {
        background: #4338ca;
      }

      @media (max-width: 480px) {
        .hide-on-mobile {
          display: none !important;
        }
      }

      /* Seamless Scalar container fixes - Eliminate any gaps, margins, or padding shifts */
      .scalar-api-reference,
      .scalar-app,
      #api-reference,
      main {
        margin: 0 !important;
        padding-top: 0 !important;
      }
      .scalar-api-reference header,
      .scalar-api-reference .header {
        margin-top: 0 !important;
      }
      /* Remove double scroll and white gaps */
      body > div:first-of-type {
        margin-top: 0 !important;
      }
    </style>
  </head>
  <body>
    <!-- Top Nav -->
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
        <a href="__API_PREFIX__/openapi.json" target="_blank" class="nav-action-btn btn-outline-link" title="OpenAPI Spec">
          <span>OpenAPI Spec</span>
        </a>
        <a href="/" class="nav-action-btn btn-primary-home">
          <span>Về Trang Chủ</span>
        </a>
      </div>
    </header>

    <!-- Scalar API Reference without top spacing gaps -->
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

    <script>
      // Clean smooth scroll to hash
      window.addEventListener("DOMContentLoaded", () => {
        if (window.location.hash) {
          const targetHash = window.location.hash;
          setTimeout(() => {
            const el = document.querySelector(targetHash) || document.querySelector(`[data-section="${targetHash.replace('#', '')}"]`);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 600);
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
