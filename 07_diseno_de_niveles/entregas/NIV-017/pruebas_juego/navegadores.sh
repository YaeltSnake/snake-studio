# Abre cuatro Chrome sin ventana para las pruebas (puertos 9445 a 9448). Se cierran con Ctrl+C.
C="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"; T="${TMPDIR:-/tmp}"; command -v cygpath >/dev/null && T="$(cygpath -m "$T")"
for n in 5 6 7 8; do "$C" --headless=new --remote-debugging-port=944$n --user-data-dir="$T/niv017_$n" --no-first-run --use-angle=d3d11 --enable-gpu --disable-renderer-backgrounding --disable-background-timer-throttling --disable-backgrounding-occluded-windows about:blank & done; wait
