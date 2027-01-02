// The delivery CLI supplies a single reviewed build under public.
package main

import (
	"embed"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"sync"
	"time"
)

//go:embed all:public
var game embed.FS
var title string
var port string

func main() {
	started := time.Now()
	trace := len(os.Args) == 1 && os.Getenv("MAVERICK_DESKTOP_TRACE") == "1"
	var first sync.Once
	var events sync.Mutex
	// Emit only fixed event names and elapsed monotonic time. Serialise the
	// first request with Start so a fast browser cannot appear to predate it.
	record := func(event string) {
		fmt.Fprintf(os.Stderr, "maverick-desktop %s elapsed_us=%d\n", event, time.Since(started).Microseconds())
	}
	root, err := fs.Sub(game, "public")
	if err != nil {
		log.Fatal(err)
	}
	probe := len(os.Args) == 2 && os.Args[1] == "--probe"
	if probe {
		port = "0"
	}
	listener, err := net.Listen("tcp4", "127.0.0.1:"+port)
	if err != nil {
		log.Fatal(err)
	}
	address := listener.Addr().String()
	origin := "http://" + address
	files := http.FileServer(http.FS(root))
	server := &http.Server{ReadHeaderTimeout: 5 * time.Second, Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != address || (r.Method != "GET" && r.Method != "HEAD") {
			http.Error(w, "Forbidden", 403)
			return
		}
		if trace && r.Method == "GET" && r.URL.Path == "/" {
			first.Do(func() {
				events.Lock()
				defer events.Unlock()
				record("first_game_get")
			})
		}
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Cache-Control", "no-store")
		if ext := filepath.Ext(r.URL.Path); ext == ".js" || ext == ".mjs" {
			w.Header().Set("Content-Type", "text/javascript")
		}
		files.ServeHTTP(w, r)
	})}
	if len(os.Args) == 2 && os.Args[1] == "--serve" {
		fmt.Println(origin)
		log.Fatal(server.Serve(listener))
	}
	go server.Serve(listener)
	defer server.Close()
	if probe {
		client := http.Client{Timeout: 10 * time.Second}
		err := fs.WalkDir(root, ".", func(name string, d fs.DirEntry, e error) error {
			if e != nil || d.IsDir() {
				return e
			}
			route := name
			if name == "index.html" {
				route = ""
			}
			res, e := client.Get(origin + "/" + route)
			if e != nil {
				return e
			}
			defer res.Body.Close()
			n, e := io.Copy(io.Discard, res.Body)
			if e != nil {
				return e
			}
			info, e := d.Info()
			if e != nil {
				return e
			}
			if res.StatusCode != 200 || n != info.Size() {
				return fmt.Errorf("invalid response for %s", name)
			}
			return nil
		})
		if err != nil {
			log.Fatal(err)
		}
		fmt.Println(title, "embedded files passed")
		return
	}
	profile, err := os.UserConfigDir()
	if err != nil {
		log.Fatal(err)
	}
	launch := func(binary string) {
		cmd := exec.Command(binary, "--user-data-dir="+filepath.Join(profile, "Maverick", title), "--no-first-run", "--disable-background-mode", "--disable-background-networking", "--app="+origin+"/")
		if !trace {
			if err := cmd.Run(); err != nil {
				log.Fatal(err)
			}
			return
		}
		events.Lock()
		if err := cmd.Start(); err != nil {
			record("browser_start_failed")
			os.Exit(1)
		}
		record("browser_started")
		events.Unlock()
		err := cmd.Wait()
		events.Lock()
		record("browser_exit")
		events.Unlock()
		if err != nil {
			os.Exit(1)
		}
	}
	if runtime.GOOS == "linux" {
		for _, browser := range []string{"chromium", "chromium-browser", "google-chrome", "microsoft-edge"} {
			if binary, err := exec.LookPath(browser); err == nil {
				launch(binary)
				return
			}
		}
		log.Fatal("Install Chromium, Chrome or Edge with WebGL2 support")
	}
	for _, app := range []string{
		filepath.Join("Chromium", "Application", "chrome.exe"),
		filepath.Join("Microsoft", "Edge", "Application", "msedge.exe"),
	} {
		for _, key := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
			dir := os.Getenv(key)
			if !filepath.IsAbs(dir) {
				continue
			}
			binary := filepath.Join(dir, app)
			if info, err := os.Stat(binary); err == nil && !info.IsDir() {
				launch(binary)
				return
			}
		}
	}
	log.Fatal("Install Chromium or Edge with WebGL2 support")
}
