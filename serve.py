#!/usr/bin/env python3
"""SPA fallback static server for the personal site.

Serves real files (html/css/js/images) as-is; any other path falls back to
index.html so a mistyped or extra URL never shows a 404 page.
"""
import http.server
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5177
ROOT = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        try:
            path = self.translate_path(self.path)
        except Exception:
            path = os.path.join(ROOT, "index.html")
        if not os.path.isfile(path):
            # Unknown route -> serve the site instead of 404
            self.path = "/index.html"
        super().do_GET()


if __name__ == "__main__":
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler) as httpd:
        print(f"Serving SPA-fallback on http://127.0.0.1:{PORT}/")
        httpd.serve_forever()
