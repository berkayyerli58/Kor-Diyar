package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"time"
	"unsafe"

	webview2 "kordiyar/webview2"
	"kordiyar/webview2/webviewloader"
)

// Oyunun kendi penceresi: adres çubuğu ve tarayıcı çerçevesi yoktur.
type winCfg struct {
	Mode string `json:"mode"` // tam | cerceve
	W    int    `json:"w"`
	H    int    `json:"h"`
}

func cfgPath() string { return filepath.Join(base, "pencere.json") }
func readCfg() winCfg {
	c := winCfg{"tam", 1920, 1080}
	if b, e := os.ReadFile(cfgPath()); e == nil {
		json.Unmarshal(b, &c)
	}
	if c.Mode != "cerceve" {
		c.Mode = "tam"
	}
	if c.W < 1024 || c.W > 7680 || c.H < 576 || c.H > 4320 {
		c.W, c.H = 1920, 1080
	}
	return c
}

var (
	view   webview2.WebView
	hwnd   uintptr
	inGame bool
)

func u32(n string, a ...uintptr) uintptr { r, _, _ := user32.NewProc(n).Call(a...); return r }

type rect struct{ L, T, R, B int32 }
type monInfo struct {
	Size          uint32
	Monitor, Work rect
	Flags         uint32
}

func monitor() (rect, rect) {
	m := monInfo{}
	m.Size = uint32(unsafe.Sizeof(m))
	u32("GetMonitorInfoW", u32("MonitorFromWindow", hwnd, 2), uintptr(unsafe.Pointer(&m)))
	return m.Monitor, m.Work
}

const (
	stylePopup = 0x80000000 | 0x10000000 | 0x02000000 | 0x00020000 | 0x00080000 // POPUP VISIBLE CLIPCHILDREN MINIMIZEBOX SYSMENU
	styleFrame = 0x00C00000 | 0x10000000 | 0x02000000 | 0x00020000 | 0x00080000 // CAPTION ...
)

func place(style uintptr, r rect) {
	i := -16
	user32.NewProc("SetWindowLongPtrW").Call(hwnd, uintptr(i), style)
	u32("SetWindowPos", hwnd, 0, uintptr(r.L), uintptr(r.T), uintptr(r.R-r.L), uintptr(r.B-r.T), 0x0020|0x0040) // FRAMECHANGED SHOWWINDOW
}
func center(w, h int32, a rect) rect {
	x, y := a.L+(a.R-a.L-w)/2, a.T+(a.B-a.T-h)/2
	return rect{x, y, x + w, y + h}
}
func scale(v int32) int32 {
	d := u32("GetDpiForWindow", hwnd)
	if d < 96 || d > 480 {
		d = 96
	}
	return v * int32(d) / 96
}

// Başlatıcı boyu: içerikle aynı, çevresinde boşluk yok.
func launcherSize() {
	inGame = false
	_, w := monitor()
	a, b := scale(1120), scale(740)
	if a > w.R-w.L {
		a = w.R - w.L
	}
	if b > w.B-w.T {
		b = w.B - w.T
	}
	place(stylePopup, center(a, b, w))
}
func gameSize() {
	inGame = true
	c := readCfg()
	m, wk := monitor()
	w, h := int32(c.W), int32(c.H)
	if c.Mode == "tam" || w >= m.R-m.L && h >= m.B-m.T {
		place(stylePopup, m)
		return
	}
	r := rect{0, 0, w, h}
	u32("AdjustWindowRect", uintptr(unsafe.Pointer(&r)), styleFrame, 0)
	o := center(r.R-r.L, r.B-r.T, wk)
	if o.T < wk.T {
		o.B += wk.T - o.T
		o.T = wk.T
	}
	place(styleFrame, o)
}

// Sayfadan gelen istekler. Yalnız kendi sayfalarımız açılır; başka adrese gidilmez.
func command(op string, arg string) string {
	switch op {
	case "oyna":
		gameSize()
	case "baslatici":
		launcherSize()
	case "kucult":
		u32("ShowWindow", hwnd, 6)
	case "kapat":
		view.Terminate()
	case "tasi":
		if !inGame {
			u32("ReleaseCapture")
			u32("PostMessageW", hwnd, 0xA1, 2, 0)
		}
	case "yaz":
		c := readCfg()
		if json.Unmarshal([]byte(arg), &c) == nil {
			b, _ := json.Marshal(c)
			os.WriteFile(cfgPath(), b, 0o644)
			if inGame {
				gameSize()
			}
		}
	case "disari":
		// yalnız resmî sayfa bağlantıları varsayılan tarayıcıda açılır
		if strings.HasPrefix(arg, "https://github.com/"+repo) {
			shell32.NewProc("ShellExecuteW").Call(0, w16("open"), w16(arg), 0, 0, 1)
		}
	}
	m, _ := monitor()
	b, _ := json.Marshal(map[string]any{"cfg": readCfg(), "ekran": []int32{m.R - m.L, m.B - m.T}})
	return string(b)
}

// Kendi penceresi açılamazsa false döner; çağıran tarayıcı penceresine düşer.
func ownWindow() bool {
	mark := filepath.Join(base, "pencere.deneme")
	if i, e := os.Stat(mark); e == nil && time.Since(i.ModTime()) < 24*time.Hour {
		os.Remove(mark)
		logf("Önceki pencere denemesi tamamlanmadı, tarayıcı penceresi kullanılıyor")
		return false
	}
	webviewloader.Dir = base
	v, e := webviewloader.GetInstalledVersion()
	if e != nil || v == "" {
		logf("WebView2 bulunamadı: %v", e)
		return false
	}
	os.WriteFile(mark, nil, 0o644)
	if user32.NewProc("SetProcessDpiAwarenessContext").Find() == nil {
		four := -4
		user32.NewProc("SetProcessDpiAwarenessContext").Call(uintptr(four))
	}
	moveSaves()
	runtime.LockOSThread()
	webviewloader.Fail = func(f string, a ...interface{}) {
		logf("Pencere: "+f, a...)
		if hwnd != 0 {
			u32("ShowWindow", hwnd, 0)
		}
		browse(home + "baslatici.html")
		select {}
	}
	os.Setenv("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--autoplay-policy=no-user-gesture-required --force_high_performance_gpu --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows --disable-features=msSmartScreenProtection,CalculateNativeWinOcclusion")
	view = webview2.NewWithOptions(webview2.WebViewOptions{DataPath: filepath.Join(base, "pencere"), AutoFocus: true, WindowOptions: webview2.WindowOptions{Title: "Kor Diyar", Width: 1120, Height: 740, IconId: 1, Center: true}})
	if view == nil {
		logf("Pencere açılamadı")
		return false
	}
	hwnd = uintptr(view.Window())
	if s, e := webview2.SettingsOf(view); e == nil {
		s.PutAreBrowserAcceleratorKeysEnabled(false)
		s.PutIsZoomControlEnabled(false)
		s.PutIsStatusBarEnabled(false)
		s.PutIsSwipeNavigationEnabled(false)
		s.PutIsPinchZoomEnabled(false)
	}
	view.Bind("korPencere", func(op, arg string) string { return command(op, arg) })
	launcherSize()
	view.Navigate(home + "baslatici.html")
	go func() { // sayfa gerçekten açıldıysa deneme işareti silinir
		for i := 0; i < 240; i++ {
			time.Sleep(250 * time.Millisecond)
			if pageSeen.Load() {
				os.Remove(mark)
				return
			}
		}
		logf("Pencere sayfayı açmadı")
	}()
	view.Run()
	return true
}
func focusWindow() {
	if view != nil {
		view.Dispatch(func() { u32("ShowWindow", hwnd, 9); u32("SetForegroundWindow", hwnd) })
	}
}

// Eski sürümler tarayıcıda oynanıyordu: karakterler bir kez o tarayıcıdan alınır.
func moveSaves() {
	p := filepath.Join(base, "kayit.json")
	if _, e := os.Stat(p); e == nil {
		return
	}
	if _, e := os.Stat(filepath.Join(base, "pencere")); e == nil {
		return
	}
	browse(home + "aktar.html")
	for i := 0; i < 100; i++ {
		time.Sleep(250 * time.Millisecond)
		if _, e := os.Stat(p); e == nil {
			logf("Karakterler yeni pencereye taşındı")
			return
		}
	}
	logf("Karakter aktarımı yanıt vermedi")
}
