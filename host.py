from http.server import HTTPServer, SimpleHTTPRequestHandler

class RUKOTHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.appcache': 'text/cache-manifest'}
from ssl import SSLContext, PROTOCOL_TLS_SERVER

context = SSLContext(PROTOCOL_TLS_SERVER)
context.load_cert_chain('localhost.pem')
httpd = HTTPServer(('0.0.0.0', 443), RUKOTHandler)
httpd.socket = context.wrap_socket(httpd.socket,server_side=True)
print('running server !!')
httpd.serve_forever()