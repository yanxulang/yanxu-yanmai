#!/usr/bin/env bash
set -euo pipefail

# 在 Apple Silicon macOS 上重新构建无 LC_RPATH、已 ad-hoc 签名的 libYanmaiHost.dylib，并同步更新 言序.toml 摘要与大小。
root="$(cd "$(dirname "$0")/.." && pwd)"
scratch="${RUNNER_TEMP:-/tmp}/yanmai-swift-release"

swift build --package-path "$root/native" -c release --product YanxuMacUIHost --scratch-path "$scratch"
built="$scratch/release/libYanxuMacUIHost.dylib"
test -s "$built"

out="$root/native/aarch64-apple-darwin/libYanmaiHost.dylib"
cp "$built" "$out"
chmod 755 "$out"
install_name_tool -id "@rpath/libYanmaiHost.dylib" "$out"
for rp in $(otool -l "$out" | awk '/cmd LC_RPATH/{f=1; next} f && /path /{print $2; f=0}'); do
  install_name_tool -delete_rpath "$rp" "$out"
done
codesign --force --sign - --identifier dev.yanxu.yanmai.native --timestamp=none "$out"

if otool -l "$out" | grep -q 'cmd LC_RPATH'; then
  echo "错误：libYanmaiHost.dylib 仍包含 LC_RPATH" >&2
  exit 1
fi
nm -gU "$out" | grep -F yanxu_native_module_v2 >/dev/null
codesign --verify --verbose=4 "$out"

size="$(wc -c < "$out" | tr -d ' ')"
checksum="$(shasum -a 256 "$out" | awk '{print $1}')"
python3 - "$root/言序.toml" "$checksum" "$size" <<'PY'
import re, sys
from pathlib import Path
manifest, checksum, size = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
text = manifest.read_text(encoding="utf-8")
text = re.sub(r'校验和 = "[0-9a-f]+"', f'校验和 = "{checksum}"', text, count=1)
text = re.sub(r'大小 = \d+', f'大小 = {size}', text, count=1)
manifest.write_text(text, encoding="utf-8")
PY
echo "已更新 $out（大小=$size，SHA-256=$checksum）"
