// Kor Diyar başlatıcısı: oyunu GitHub ana sürümünden indirir, doğrular, günceller ve açar.
// Tek exe, kurulum ya da Python gerekmez. Yalnız Go standart kütüphanesi kullanılır.
package main

import (
	"crypto/sha1"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

const (
	repo    = "berkayyerli58/Kor-Diyar"
	updater = "6.0"
	addr    = "127.0.0.1:8000"
	home    = "http://localhost:8000/"
	maxSize = int64(2) << 30
)

// Derleme sırasında -ldflags ile verilir; depoya yazılmaz.
var roomKey = ""

// Yalnız yönetici sürümünde dolu gelir.
var adminKey = ""

var (
	hexRe   = regexp.MustCompile(`^[0-9a-f]{40}$`)
	verRe   = regexp.MustCompile(`^[0-9]+(\.[0-9]+)+$`)
	badName = regexp.MustCompile(`(?i)^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)`)
	client  = &http.Client{Timeout: 10 * time.Minute, Transport: &http.Transport{Proxy: http.ProxyFromEnvironment, MaxIdleConnsPerHost: 12, ResponseHeaderTimeout: 40 * time.Second, TLSHandshakeTimeout: 20 * time.Second}}
)

type entry struct {
	Name string `json:"name"`
	Size int64  `json:"size"`
	Sha  string `json:"sha"`
}
type state struct {
	sync.RWMutex
	Phase, Detail, Version, Commit, Err string
	Ready                               bool
	dir                                 string
}

var (
	st            state
	done, total   atomic.Int64
	doneN, totalN atomic.Int64
	curFile       atomic.Value
	lastPing      atomic.Int64
	checking      sync.Mutex
	lastCheck     atomic.Int64
	base          string
	seenSha       string       // en son incelenen işlem
	waitTill      atomic.Int64 // hata sonrası bekleme
	checked       atomic.Bool  // açılıştaki ilk kontrol bitti
	logMu         sync.Mutex
	pageSeen      atomic.Bool // kendi sayfamız çalıştı
	saveMu        sync.Mutex
)

func logf(f string, a ...any) {
	logMu.Lock()
	defer logMu.Unlock()
	p := filepath.Join(base, "gunluk.txt")
	if i, e := os.Stat(p); e == nil && i.Size() > 400000 {
		os.Rename(p, p+".eski")
	}
	if w, e := os.OpenFile(p, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o644); e == nil {
		fmt.Fprintf(w, "[%s] %s\n", time.Now().Format("2006-01-02 15:04:05"), fmt.Sprintf(f, a...))
		w.Close()
	}
}
func set(phase, detail string) { st.Lock(); st.Phase, st.Detail = phase, detail; st.Unlock() }

func get(u string) (*http.Response, error) {
	r, _ := http.NewRequest("GET", u, nil)
	r.Header.Set("User-Agent", "KorDiyar/"+updater)
	r.Header.Set("Cache-Control", "no-cache")
	res, e := client.Do(r)
	if e != nil {
		return nil, e
	}
	if res.StatusCode != 200 {
		res.Body.Close()
		return nil, fmt.Errorf("sunucu yanıtı %d", res.StatusCode)
	}
	return res, nil
}

// Git'in kendi adresinden ana dalın son işlemini okur; API kotası harcamaz.
func latest() (string, error) {
	res, e := get("https://github.com/" + repo + ".git/info/refs?service=git-upload-pack")
	if e == nil {
		defer res.Body.Close()
		b, e2 := io.ReadAll(io.LimitReader(res.Body, 1<<20))
		if e2 == nil {
			for _, l := range strings.Split(string(b), "\n") {
				if i := strings.Index(l, " refs/heads/main"); i >= 40 && strings.TrimRight(l[i:], "\x00 \r") == " refs/heads/main" && hexRe.MatchString(l[i-40:i]) {
					return l[i-40 : i], nil
				}
			}
			e = errors.New("ana dal bulunamadı")
		} else {
			e = e2
		}
	}
	return "", e
}
func safe(n string) bool {
	if n == "" || path.Clean(n) != n || strings.HasPrefix(n, "/") || strings.ContainsAny(n, "<>:\"\\|?*") {
		return false
	}
	for _, p := range strings.Split(n, "/") {
		if p == "" || p == "." || p == ".." || strings.HasSuffix(p, ".") || strings.HasSuffix(p, " ") || badName.MatchString(p) {
			return false
		}
		for _, c := range p {
			if c < 32 {
				return false
			}
		}
	}
	return true
}
func tree(sha string) ([]entry, error) {
	res, e := get("https://api.github.com/repos/" + repo + "/git/trees/" + sha + "?recursive=1")
	if e != nil {
		return nil, e
	}
	defer res.Body.Close()
	var t struct {
		Truncated bool `json:"truncated"`
		Tree      []struct {
			Path, Mode, Type, Sha string
			Size                  int64
		} `json:"tree"`
	}
	if e = json.NewDecoder(io.LimitReader(res.Body, 32<<20)).Decode(&t); e != nil {
		return nil, e
	}
	if t.Truncated {
		return nil, errors.New("dosya listesi eksik")
	}
	var out []entry
	seen := map[string]bool{}
	var sum int64
	for _, i := range t.Tree {
		if i.Type != "blob" || !strings.HasPrefix(i.Path, "oyun/") {
			continue
		}
		n := i.Path[5:]
		k := strings.ToLower(n)
		sum += i.Size
		if !safe(n) || seen[k] || (i.Mode != "100644" && i.Mode != "100755") || !hexRe.MatchString(i.Sha) || i.Size < 0 || sum > maxSize {
			return nil, errors.New("geçersiz oyun dosyası: " + n)
		}
		seen[k] = true
		out = append(out, entry{n, i.Size, i.Sha})
	}
	if !seen["index.html"] || !seen["version.json"] || !seen["ui.css"] {
		return nil, errors.New("ana sürüm eksik")
	}
	return out, nil
}
func digest(p string, size int64) (string, error) {
	f, e := os.Open(p)
	if e != nil {
		return "", e
	}
	defer f.Close()
	h := sha1.New()
	fmt.Fprintf(h, "blob %d\x00", size)
	n, e := io.Copy(h, f)
	if e != nil || n != size {
		return "", errors.New("boyut")
	}
	return hex.EncodeToString(h.Sum(nil)), nil
}

// İçerik deposu: her dosya bir kez iner, kimliğiyle doğrulanır. Sürümler yalnız bir listedir;
// bu yüzden oyun açıkken güncelleme dosya kilidine takılmaz.
func blob(sha string) string { return filepath.Join(base, "depo", sha[:2], sha[2:]) }
func fetch(commit string, f entry) error {
	p := blob(f.Sha)
	if i, e := os.Stat(p); e == nil && i.Size() == f.Size {
		return nil
	}
	var err error
	for try := 0; try < 4; try++ {
		if try > 0 {
			time.Sleep(time.Duration(try*try) * time.Second)
		}
		if err = pull(commit, f, p); err == nil {
			return nil
		}
	}
	return fmt.Errorf("%s: %w", f.Name, err)
}
func pull(commit string, f entry, p string) error {
	parts := strings.Split(f.Name, "/")
	for i := range parts {
		parts[i] = url.PathEscape(parts[i])
	}
	res, e := get("https://raw.githubusercontent.com/" + repo + "/" + commit + "/oyun/" + strings.Join(parts, "/"))
	if e != nil {
		return e
	}
	defer res.Body.Close()
	if e = os.MkdirAll(filepath.Dir(p), 0o755); e != nil {
		return e
	}
	curFile.Store(f.Name)
	w, e := os.CreateTemp(filepath.Dir(p), "in-*")
	if e != nil {
		return e
	}
	tmp := w.Name()
	h := sha1.New()
	fmt.Fprintf(h, "blob %d\x00", f.Size)
	var live counter
	n, e := io.Copy(io.MultiWriter(w, h, &live), io.LimitReader(res.Body, f.Size+1))
	if c := w.Close(); e == nil {
		e = c
	}
	if e == nil && (n != f.Size || hex.EncodeToString(h.Sum(nil)) != f.Sha) {
		e = errors.New("dosya doğrulanamadı")
	}
	if e == nil {
		e = os.Rename(tmp, p)
	}
	if e != nil {
		os.Remove(tmp)
		done.Add(-int64(live))
		return e
	}
	doneN.Add(1)
	return nil
}

// İnen baytı anında sayar; yarım kalan dosya geri düşülür.
type counter int64

func (c *counter) Write(b []byte) (int, error) {
	*c += counter(len(b))
	done.Add(int64(len(b)))
	return len(b), nil
}

type release struct {
	Commit, Version string
	Files           []entry
	index           map[string]entry
}

var current atomic.Pointer[release]

func (r *release) open(n string) (*os.File, entry, error) {
	e, ok := r.index[n]
	if !ok {
		return nil, e, os.ErrNotExist
	}
	f, err := os.Open(blob(e.Sha))
	return f, e, err
}
func (r *release) check() error {
	r.index = map[string]entry{}
	for _, f := range r.Files {
		if !safe(f.Name) || !hexRe.MatchString(f.Sha) {
			return errors.New("geçersiz liste")
		}
		r.index[f.Name] = f
		if i, e := os.Stat(blob(f.Sha)); e != nil || i.Size() != f.Size {
			return errors.New("eksik dosya: " + f.Name)
		}
	}
	read := func(n string) ([]byte, error) {
		f, e, err := r.open(n)
		if err != nil {
			return nil, err
		}
		defer f.Close()
		b, err := io.ReadAll(f)
		if d, x := digest(blob(e.Sha), e.Size); x != nil || d != e.Sha {
			os.Remove(blob(e.Sha))
			return nil, errors.New("bozuk dosya: " + n)
		}
		return b, err
	}
	v, e := read("version.json")
	if e != nil {
		return e
	}
	var j struct{ Version string }
	if json.Unmarshal(v, &j) != nil || !verRe.MatchString(j.Version) {
		return errors.New("geçersiz sürüm")
	}
	h, e := read("index.html")
	if e != nil {
		return e
	}
	if !strings.Contains(string(h), j.Version) {
		return errors.New("sürüm ve oyun dosyası uyumsuz")
	}
	r.Version = j.Version
	return nil
}
func use(r *release) {
	current.Store(r)
	st.Lock()
	st.Version, st.Commit, st.Ready, st.Err = r.Version, r.Commit, true, ""
	st.Phase, st.Detail = "hazir", ""
	st.Unlock()
}
func load() *release {
	b, e := os.ReadFile(filepath.Join(base, "surum.json"))
	if e != nil {
		return nil
	}
	r := &release{}
	if json.Unmarshal(b, r) != nil || r.check() != nil {
		return nil
	}
	return r
}

// Güncel değilse yeni sürümü arkada indirir; tamamlanınca tek adımda geçer.
func update() error {
	checking.Lock()
	defer checking.Unlock()
	lastCheck.Store(time.Now().UnixMilli())
	sha, e := latest()
	if e != nil {
		return e
	}
	cur := current.Load()
	if cur != nil && (cur.Commit == sha || seenSha == sha) {
		return nil
	}
	files, e := tree(sha)
	if e != nil {
		return e
	}
	if cur != nil && sameFiles(cur.Files, files) {
		cur2 := *cur
		cur2.Commit = sha
		save(&cur2)
		seenSha = sha
		return nil // yalnız oyun dışı dosyalar değişmiş; oyunu yenileme
	}
	var need []entry
	var sum int64
	for _, f := range files {
		if i, e := os.Stat(blob(f.Sha)); e != nil || i.Size() != f.Size {
			need = append(need, f)
			sum += f.Size
		}
	}
	sort.Slice(need, func(a, b int) bool { return need[a].Size > need[b].Size })
	done.Store(0)
	total.Store(sum)
	doneN.Store(0)
	totalN.Store(int64(len(need)))
	logf("Yeni sürüm %s: %d dosya, %.1f MB", sha[:10], len(need), float64(sum)/1e6)
	if cur == nil {
		set("indiriliyor", fmt.Sprintf("%d dosya", len(need)))
	} else {
		set("guncelleniyor", "")
	}
	ch := make(chan entry)
	var wg sync.WaitGroup
	var bad atomic.Pointer[error]
	for i := 0; i < 8; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for f := range ch {
				if bad.Load() != nil {
					continue
				}
				if e := fetch(sha, f); e != nil {
					bad.CompareAndSwap(nil, &e)
				}
			}
		}()
	}
	for _, f := range need {
		ch <- f
	}
	close(ch)
	wg.Wait()
	if b := bad.Load(); b != nil {
		return *b
	}
	r := &release{Commit: sha, Files: files}
	if e = r.check(); e != nil {
		return e
	}
	if e = save(r); e != nil {
		return e
	}
	old := cur
	use(r)
	logf("Oyun %s hazır (%s)", r.Version, sha[:10])
	seenSha = sha
	go sweep(r, old)
	return nil
}
func sameFiles(a, b []entry) bool {
	if len(a) != len(b) {
		return false
	}
	m := map[string]string{}
	for _, f := range a {
		m[f.Name] = f.Sha
	}
	for _, f := range b {
		if m[f.Name] != f.Sha {
			return false
		}
	}
	return true
}
func save(r *release) error {
	b, _ := json.Marshal(r)
	p := filepath.Join(base, "surum.json")
	if e := os.WriteFile(p+".yeni", b, 0o644); e != nil {
		return e
	}
	os.Remove(p + ".eski")
	return os.Rename(p+".yeni", p)
}

// Son iki sürümün kullanmadığı içerikleri siler.
func sweep(keep ...*release) {
	time.Sleep(90 * time.Second)
	if c := current.Load(); c != keep[0] {
		return
	}
	in := map[string]bool{}
	for _, r := range keep {
		if r != nil {
			for _, f := range r.Files {
				in[f.Sha] = true
			}
		}
	}
	root := filepath.Join(base, "depo")
	filepath.Walk(root, func(p string, i os.FileInfo, e error) error {
		if e == nil && !i.IsDir() {
			n := filepath.Base(filepath.Dir(p)) + filepath.Base(p)
			if !in[n] && time.Since(i.ModTime()) > time.Hour {
				os.Remove(p)
			}
		}
		return nil
	})
}

var mimes = map[string]string{".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".glb": "model/gltf-binary", ".wasm": "application/wasm", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".m4a": "audio/mp4", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8"}

func reply(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	json.NewEncoder(w).Encode(v)
}
func status() map[string]any {
	file, _ := curFile.Load().(string)
	st.RLock()
	defer st.RUnlock()
	return map[string]any{"updater": updater, "version": st.Version, "commit": st.Commit, "ready": st.Ready, "phase": st.Phase, "detail": st.Detail, "error": st.Err, "checked": checked.Load(), "done": done.Load(), "total": total.Load(), "files": doneN.Load(), "fileCount": totalN.Load(), "file": file, "admin": adminKey != ""}
}
func serve(w http.ResponseWriter, r *http.Request) {
	host, _, e := net.SplitHostPort(r.Host)
	if e != nil {
		host = r.Host
	}
	// Başka bir site bu adrese alan adı üzerinden ulaşamasın.
	if host != "localhost" && host != "127.0.0.1" {
		http.Error(w, "", 403)
		return
	}
	if r.Method == "POST" && r.URL.Path == "/__kor_kayit__" {
		saveBackup(w, r)
		return
	}
	if r.Method != "GET" && r.Method != "HEAD" {
		http.Error(w, "", 405)
		return
	}
	w.Header().Set("Cross-Origin-Resource-Policy", "same-origin")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	lastPing.Store(time.Now().UnixMilli())
	switch p := r.URL.Path; p {
	case "/__kor_status__":
		if r.Header.Get("Sec-Fetch-Site") == "same-origin" {
			pageSeen.Store(true)
		}
		reply(w, status())
		return
	case "/__kor_kontrol__":
		if time.Now().UnixMilli()-lastCheck.Load() > 5000 {
			go tick()
		}
		reply(w, status())
		return
	case "/__kor_oda__":
		if s := r.Header.Get("Sec-Fetch-Site"); roomKey == "" || (s != "" && s != "same-origin") {
			http.NotFound(w, r)
			return
		}
		m := map[string]any{"key": roomKey}
		if adminKey != "" {
			m["admin"] = adminKey
		}
		reply(w, m)
		return
	case "/__kor_kayit__":
		b, e := os.ReadFile(filepath.Join(base, "kayit.json"))
		if e != nil || r.Header.Get("Sec-Fetch-Site") != "same-origin" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		w.Write(b)
		return
	case "/__kor_one__":
		if r.Header.Get("X-Kor") == "devral" {
			focusWindow()
		}
		reply(w, map[string]any{"ok": true})
		return
	case "/__kor_kapat__":
		// Tarayıcıdaki sayfalar değil, yalnız yeni açılan başlatıcı çağırabilir.
		if r.Header.Get("Sec-Fetch-Site") != "" || r.Header.Get("X-Kor") != "devral" {
			http.NotFound(w, r)
			return
		}
		reply(w, map[string]any{"ok": true})
		go func() { time.Sleep(200 * time.Millisecond); os.Exit(0) }()
		return
	case "/__kor_ac__":
		http.Redirect(w, r, "/baslatici.html", http.StatusFound)
		return
	}
	rel := current.Load()
	n := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
	if n == "" || n == "." {
		n = "index.html"
	}
	if rel != nil {
		if _, ok := rel.index[n]; !ok {
			if _, e := arayuz.ReadFile("arayuz/" + n); e == nil {
				rel = nil // eski oyun sürümünde olmayan başlatıcı dosyası gömülüden gelir
			}
		}
	}
	if rel == nil {
		b, e := arayuz.ReadFile("arayuz/" + n)
		if e != nil {
			if n == "index.html" {
				http.Redirect(w, r, "/baslatici.html", http.StatusFound)
				return
			}
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", mimes[strings.ToLower(path.Ext(n))])
		w.Header().Set("Cache-Control", "no-store")
		w.Write(b)
		return
	}
	f, en, e := rel.open(n)
	if e != nil {
		http.NotFound(w, r)
		return
	}
	defer f.Close()
	ct := mimes[strings.ToLower(path.Ext(n))]
	if ct == "" {
		ct = "application/octet-stream"
	}
	w.Header().Set("Content-Type", ct)
	w.Header().Set("ETag", `"`+en.Sha+`"`)
	w.Header().Set("Cache-Control", "no-cache")
	http.ServeContent(w, r, "", time.Time{}, f)
}

// Kayıtların yedeği: yalnız kendi sayfamız yazabilir.
func saveBackup(w http.ResponseWriter, r *http.Request) {
	if r.Header.Get("Sec-Fetch-Site") != "same-origin" {
		http.Error(w, "", 403)
		return
	}
	b, e := io.ReadAll(io.LimitReader(r.Body, 24<<20))
	m := map[string]string{}
	if e != nil || json.Unmarshal(b, &m) != nil {
		http.Error(w, "", 400)
		return
	}
	saveMu.Lock()
	defer saveMu.Unlock()
	p := filepath.Join(base, "kayit.json")
	if m["kut_accounts"] == "" { // boş kayıt eskisinin üstüne yazılmaz
		if _, e := os.Stat(p); e == nil {
			reply(w, map[string]any{"ok": false})
			return
		}
	}
	e = os.WriteFile(p+".yeni", b, 0o600)
	if e == nil {
		os.Remove(p + ".eski")
		os.Rename(p, p+".eski")
		e = os.Rename(p+".yeni", p)
	}
	reply(w, map[string]any{"ok": e == nil})
}

func tick() { // hata olursa yeniden denenir
	e := update()
	if st.RLock(); st.Ready && st.Phase == "guncelleniyor" {
		st.RUnlock()
		set("hazir", "")
	} else {
		st.RUnlock()
	}
	checked.Store(true)
	if e != nil {
		waitTill.Store(time.Now().Add(75 * time.Second).UnixMilli())
		logf("Güncelleme: %v", e)
		st.Lock()
		st.Err = e.Error()
		if !st.Ready {
			st.Phase = "hata"
		}
		st.Unlock()
	}
}

func run(open bool) int {
	ln, e := net.Listen("tcp", addr)
	if e != nil {
		c := &http.Client{Timeout: 3 * time.Second}
		if res, x := c.Get(home + "__kor_status__"); x == nil {
			var s struct {
				Updater string
				Admin   bool
			}
			json.NewDecoder(res.Body).Decode(&s)
			res.Body.Close()
			if s.Updater == updater && s.Admin == (adminKey != "") {
				q, _ := http.NewRequest("GET", home+"__kor_one__", nil) // zaten açık: öne getir
				q.Header.Set("X-Kor", "devral")
				if r2, y := c.Do(q); y == nil {
					r2.Body.Close()
				}
				return 0
			}
			if s.Updater != "" { // eski ya da farklı başlatıcı: yerini devral
				q, _ := http.NewRequest("GET", home+"__kor_kapat__", nil)
				q.Header.Set("X-Kor", "devral")
				if r2, y := c.Do(q); y == nil {
					r2.Body.Close()
				}
				if strings.HasPrefix(s.Updater, "4") {
					closeOld()
				}
				for i := 0; i < 20 && e != nil; i++ {
					time.Sleep(300 * time.Millisecond)
					ln, e = net.Listen("tcp", addr)
				}
			}
		}
		if e != nil {
			message("Kor Diyar başka bir pencerede açık ya da başka bir program 8000 numaralı bağlantı noktasını kullanıyor.\n\nAçık oyun pencerelerini kapatıp yeniden dene. Olmazsa bilgisayarı yeniden başlat.")
			return 1
		}
	}
	set("kontrol", "")
	if r := load(); r != nil {
		use(r)
	}
	lastPing.Store(time.Now().UnixMilli())
	go http.Serve(ln, http.HandlerFunc(serve))
	if open {
		go loop(true)
		if ownWindow() {
			return 0
		}
		browse(home + "baslatici.html")
		select {}
	}
	loop(false)
	return 0
}
func loop(open bool) {
	tick()
	for i := 0; ; i++ {
		time.Sleep(time.Second)
		now := time.Now().UnixMilli()
		if now-lastCheck.Load() > 20000 && now > waitTill.Load() {
			tick()
		}
		// Oyun sekmesi kapandıktan sonra arkada kalmaz.
		if open && time.Now().UnixMilli()-lastPing.Load() > 10*60*1000 {
			os.Exit(0)
		}
	}
}

func main() {
	d, e := os.UserCacheDir()
	if e != nil {
		d = "."
	}
	if v := os.Getenv("KOR_DIYAR_KLASOR"); v != "" {
		d = v
	}
	base = filepath.Join(d, "KorDiyar")
	os.MkdirAll(base, 0o755)
	open := true
	for _, a := range os.Args[1:] {
		if a == "--acma" {
			open = false
		}
	}
	os.Exit(run(open))
}
