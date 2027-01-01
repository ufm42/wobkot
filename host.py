from http.server import HTTPServer, SimpleHTTPRequestHandler
from ssl import SSLContext, PROTOCOL_TLS_SERVER
from re import fullmatch

USER_GUIDE_PATTERN = r"/document/[a-z]{2}/ps[45]/"

class UserGuideRequestHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if fullmatch(USER_GUIDE_PATTERN, self.path):
            print(F"Redirecting {self.path} -> /")
            self.send_response(302)
            self.send_header('Location', '/')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        super().do_GET()

context = SSLContext(PROTOCOL_TLS_SERVER)
context.load_cert_chain('localhost.pem')
httpd = HTTPServer(('0.0.0.0', 443), UserGuideRequestHandler)
httpd.socket = context.wrap_socket(httpd.socket,server_side=True)
print('running server !!')
httpd.serve_forever()