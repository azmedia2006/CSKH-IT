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
    html_content = f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{settings.APP_NAME} - API Documentation (ReDoc)</title>
  <link rel="icon" type="image/png" href="/avatar/AI_support.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Fira+Code:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {{
      --primary-color: #4f46e5;
    }}
    * {{
      box-sizing: border-box;
    }}
    body {{
      margin: 0;
      padding: 0;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #fafafa;
      color: #0f172a;
    }}
    /* Top Header Bar */
    .custom-top-nav {{
      position: sticky;
      top: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 24px;
      background: #0f172a;
      border-bottom: 1px solid #1e293b;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }}
    .nav-brand {{
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
    }}
    .nav-brand img {{
      width: 32px;
      height: 32px;
      border-radius: 8px;
    }}
    .nav-brand-title {{
      color: #ffffff;
      font-weight: 700;
      font-size: 15px;
      letter-spacing: -0.2px;
    }}
    .nav-brand-badge {{
      background: #4f46e5;
      color: #ffffff;
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 9999px;
    }}
    .nav-links {{
      display: flex;
      align-items: center;
      gap: 12px;
    }}
    .nav-link-btn {{
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      padding: 6px 14px;
      border-radius: 6px;
      transition: all 0.15s ease;
    }}
    .btn-swagger {{
      background: #1e293b;
      color: #94a3b8;
      border: 1px solid #334155;
    }}
    .btn-swagger:hover {{
      background: #334155;
      color: #ffffff;
    }}
    .btn-app {{
      background: #4f46e5;
      color: #ffffff;
    }}
    .btn-app:hover {{
      background: #4338ca;
    }}
    /* ReDoc theme override */
    redoc {{
      display: block;
    }}
  </style>
</head>
<body>
  <header class="custom-top-nav">
    <a href="/" class="nav-brand">
      <img src="/avatar/AI_support.png" alt="Logo" onerror="this.style.display='none'">
      <span class="nav-brand-title">{settings.APP_NAME} API</span>
      <span class="nav-brand-badge">v{settings.APP_VERSION}</span>
    </a>
    <div class="nav-links">
      <a href="{settings.API_V1_PREFIX}/docs" class="nav-link-btn btn-swagger">Swagger UI</a>
      <a href="{settings.API_V1_PREFIX}/openapi.json" target="_blank" class="nav-link-btn btn-swagger">OpenAPI JSON</a>
      <a href="/" class="nav-link-btn btn-app">Vào Trang Chủ</a>
    </div>
  </header>

  <redoc 
    spec-url="{settings.API_V1_PREFIX}/openapi.json"
    expand-responses="200,201"
    required-props-first="true"
    sort-props-alphabetically="true"
    hide-download-button="false"
    theme='{{"typography": {{"fontFamily": "Plus Jakarta Sans, sans-serif", "headings": {{"fontFamily": "Plus Jakarta Sans, sans-serif", "fontWeight": "700"}}, "code": {{"fontFamily": "Fira Code, monospace", "fontSize": "13px"}}}}, "colors": {{"primary": {{"main": "#4f46e5"}}, "success": {{"main": "#10b981"}}, "http": {{"get": "#0284c7", "post": "#10b981", "put": "#f59e0b", "delete": "#ef4444"}}}}}}'
  ></redoc>

  <script src="https://cdn.jsdelivr.net/npm/redoc@2.1.5/bundles/redoc.standalone.js"></script>
</body>
</html>"""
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
