// Kor Diyar uyarlaması: gömülü WebView2Loader.dll belleğe değil, oyun klasörüne yazılıp oradan yüklenir.
package webviewloader

import (
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"unsafe"

	"golang.org/x/sys/windows"
)

// Dir: yükleyici DLL'nin yazılacağı klasör (tam yol).
var Dir string

var (
	once    sync.Once
	loadErr error
	create  *windows.LazyProc
	version *windows.LazyProc
)

func load() error {
	once.Do(func() {
		p := filepath.Join(Dir, "WebView2Loader.dll")
		if i, e := os.Stat(p); e != nil || i.Size() != int64(len(WebView2Loader)) {
			if e := os.WriteFile(p, WebView2Loader, 0o644); e != nil {
				loadErr = e
				return
			}
		}
		m := windows.NewLazyDLL(p)
		if loadErr = m.Load(); loadErr != nil {
			return
		}
		create = m.NewProc("CreateCoreWebView2EnvironmentWithOptions")
		version = m.NewProc("GetAvailableCoreWebView2BrowserVersionString")
		if loadErr = create.Find(); loadErr == nil {
			loadErr = version.Find()
		}
	})
	return loadErr
}

// GetInstalledVersion boş dönerse WebView2 kurulu değildir.
func GetInstalledVersion() (string, error) {
	if e := load(); e != nil {
		return "", e
	}
	var r *uint16
	hr, _, _ := version.Call(0, uintptr(unsafe.Pointer(&r)))
	defer windows.CoTaskMemFree(unsafe.Pointer(r))
	if hr != 0 {
		return "", fmt.Errorf("HRESULT 0x%X", hr)
	}
	return windows.UTF16PtrToString(r), nil
}

func CreateCoreWebView2EnvironmentWithOptions(exe, data *uint16, opt uintptr, done uintptr) (uintptr, error) {
	if e := load(); e != nil {
		return 0, e
	}
	r, _, _ := create.Call(uintptr(unsafe.Pointer(exe)), uintptr(unsafe.Pointer(data)), opt, done)
	return r, nil
}
