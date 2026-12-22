package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"syscall"
	"unsafe"
)

var (
	user32  = syscall.NewLazyDLL("user32.dll")
	shell32 = syscall.NewLazyDLL("shell32.dll")
)

func w16(s string) uintptr { p, _ := syscall.UTF16PtrFromString(s); return uintptr(unsafe.Pointer(p)) }

// 4.x başlatıcısının kapanma adresi yoktu; kendi adındaki eski süreç kapatılır.
func closeOld() {
	c := exec.Command("taskkill", "/F", "/FI", "IMAGENAME eq KorDiyar*", "/FI", "PID ne "+strconv.Itoa(os.Getpid()))
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
	c.Run()
}
func message(s string) {
	user32.NewProc("MessageBoxW").Call(0, w16(s), w16("Kor Diyar"), 0x30)
}
func reg(root syscall.Handle, key, name string) string {
	var h syscall.Handle
	k, _ := syscall.UTF16PtrFromString(key)
	if syscall.RegOpenKeyEx(root, k, 0, syscall.KEY_READ, &h) != nil {
		return ""
	}
	defer syscall.RegCloseKey(h)
	var np *uint16
	if name != "" {
		np, _ = syscall.UTF16PtrFromString(name)
	}
	b := make([]uint16, 1024)
	n := uint32(len(b) * 2)
	if syscall.RegQueryValueEx(h, np, nil, nil, (*byte)(unsafe.Pointer(&b[0])), &n) != nil {
		return ""
	}
	return syscall.UTF16ToString(b)
}

// Varsayılan tarayıcıyı uygulama penceresi olarak açar. Aynı tarayıcı profili kullanıldığı için
// eski başlatıcıdaki karakterler yerinde kalır.
func browse(u string) {
	id := strings.ToLower(reg(syscall.HKEY_CURRENT_USER, `Software\Microsoft\Windows\Shell\Associations\UrlAssociations\http\UserChoice`, "ProgId"))
	exe := ""
	switch {
	case strings.HasPrefix(id, "chrome"):
		exe = "chrome.exe"
	case strings.HasPrefix(id, "msedge"):
		exe = "msedge.exe"
	case strings.HasPrefix(id, "brave"):
		exe = "brave.exe"
	}
	if exe != "" {
		p := ""
		for _, r := range []syscall.Handle{syscall.HKEY_CURRENT_USER, syscall.HKEY_LOCAL_MACHINE} {
			if v := reg(r, `Software\Microsoft\Windows\CurrentVersion\App Paths\`+exe, ""); v != "" {
				p = strings.Trim(v, `"`)
				break
			}
		}
		if p != "" && strings.EqualFold(filepath.Base(p), exe) {
			if _, e := os.Stat(p); e == nil {
				if exec.Command(p, "--app="+u, "--start-maximized").Start() == nil {
					return
				}
			}
		}
	}
	shell32.NewProc("ShellExecuteW").Call(0, w16("open"), w16(u), 0, 0, 1)
}
