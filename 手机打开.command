#!/usr/bin/env python3
"""双击运行：在本机临时开一个网址，手机扫码就能玩。只提供 dist/ 里的文件，关掉窗口就停止。"""
import subprocess
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DIST = Path(__file__).resolve().parent / 'dist'
TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
}
# 用系统自带的功能生成二维码，不需要联网，也不用安装任何东西
QR = '''ObjC.import("CoreImage"); ObjC.import("AppKit");
function run(a) {
  const f = $.CIFilter.filterWithName("CIQRCodeGenerator");
  f.setValueForKey($(a[0]).dataUsingEncoding($.NSUTF8StringEncoding), "inputMessage");
  f.setValueForKey($("M"), "inputCorrectionLevel");
  const r = $.NSBitmapImageRep.alloc.initWithCIImage(f.outputImage), out = [];
  for (let y = 0; y < r.pixelsHigh; y++) { let s = ""; for (let x = 0; x < r.pixelsWide; x++) s += r.colorAtXY(x, y).colorUsingColorSpace($.NSColorSpace.genericGrayColorSpace).whiteComponent < 0.5 ? "1" : "0"; out.push(s); }
  return out.join("\\n");
}'''


def pages():
    """dist/ 里有哪些文件就提供哪些：先列成一张表，表里没有的一律不给，别的文件夹碰不到"""
    table = {'/' + f.relative_to(DIST).as_posix(): f for f in DIST.rglob('*') if f.is_file()}
    table['/'] = DIST / 'index.html'
    return table


def address():
    """本机在 Wi-Fi 或有线网里的地址"""
    for i in range(12):
        ip = subprocess.run(['ipconfig', 'getifaddr', f'en{i}'], capture_output=True, text=True).stdout.strip()
        if ip:
            return ip


def qrcode(url):
    """一个字符画上下两格，黑白都写死，深色终端里也能扫"""
    rows = subprocess.run(['osascript', '-l', 'JavaScript', '-e', QR, url], capture_output=True, text=True).stdout.split()
    if not rows:
        return ''
    blank = '0' * (len(rows[0]) + 4)
    rows = [blank] + ['00' + r + '00' for r in rows] + [blank]
    rows += [blank] * (len(rows) % 2)
    dot = lambda up, low: f'\033[{30 if up == "1" else 97};{40 if low == "1" else 107}m▀'
    return '\n'.join('  ' + ''.join(map(dot, a, b)) + '\033[0m' for a, b in zip(rows[::2], rows[1::2]))


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        file = PAGES.get(self.path.split('?')[0])
        if not file:
            return self.send_error(404)
        body = file.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', TYPES.get(file.suffix, 'application/octet-stream'))
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


def serve(ip):
    for port in range(8640, 8650):
        try:
            return ThreadingHTTPServer((ip, port), Handler)
        except OSError:
            continue
    sys.exit('8640 到 8649 号端口都被占用了，关掉其他窗口再试一次。')


if __name__ == '__main__':
    if not (DIST / 'index.html').is_file():
        sys.exit('还没有 dist/ 文件夹。先在这个文件夹里运行 pnpm run build，再双击一次。')
    PAGES = pages()
    ip = sys.argv[1] if len(sys.argv) > 1 else address()
    if not ip:
        sys.exit('没有找到网络地址。先连上 Wi-Fi，再双击一次。')
    server = serve(ip)
    url = f'http://{ip}:{server.server_port}/'
    print(f'\n{qrcode(url)}\n\n  手机和电脑连同一个 Wi-Fi，用相机扫上面的码，或在手机浏览器里输入：\n  {url}\n')
    print(f'  想一次把所有天都试玩一遍，网址后面加 ?all：{url}?all')
    print('  电脑弹窗问“是否允许接受传入网络连接”时，选“允许”。')
    print('  打不开？公司或酒店的 Wi-Fi 常常不让设备互相访问。改用手机开热点，电脑连上热点，再双击一次。')
    print('  玩的时候别关这个窗口。玩完按 Control + C，或直接关掉窗口。', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n  已停止。')
