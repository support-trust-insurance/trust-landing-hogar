"""Servidor local con URLs limpias, igual que en producción.
Uso: python3 tools/serve.py [puerto]   (por defecto 5190)"""
import http.server, os, sys, urllib.parse

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        qs = "?" + u.query if u.query else ""
        if u.path in ("/cotiza-seguro-hogar", "/cotiza-seguro-hogar.html"):
            self.send_response(301)
            self.send_header("Location", "/" + qs)
            return self.end_headers()
        if "." not in os.path.basename(u.path) and os.path.isfile(os.path.join(ROOT, u.path.lstrip("/") + ".html")):
            self.path = u.path + ".html" + qs
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5190
    http.server.ThreadingHTTPServer(("", port), Handler).serve_forever()
